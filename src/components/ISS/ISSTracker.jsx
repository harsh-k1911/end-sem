import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Tooltip, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { fetchISSPosition, fetchAstronauts } from '../../services/issService';
import { calculateSpeed } from '../../utils/haversine';
import { setItem, getItem } from '../../utils/storage';
import { Users, Activity, Navigation, RefreshCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import styles from './ISSTracker.module.css';

// Custom ISS Icon
const issIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 50],
  iconAnchor: [25, 25],
  popupAnchor: [0, -25]
});

const ISSTracker = () => {
  const [position, setPosition] = useState(null);
  const [history, setHistory] = useState(getItem('iss_history', []));
  const [speed, setSpeed] = useState(null);
  const [astronauts, setAstronauts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const lastFetchTime = useRef(Date.now());

  const loadData = async () => {
    try {
      const posData = await fetchISSPosition();
      if (!posData) throw new Error('Failed to load ISS position');
      
      const currentTime = Date.now();
      const timeDiffSeconds = (currentTime - lastFetchTime.current) / 1000;
      
      setPosition(posData);
      
      // Update history
      setHistory(prev => {
        const newHistory = [...prev, posData].slice(-30);
        setItem('iss_history', newHistory);
        return newHistory;
      });

      // Calculate speed if we have history
      if (history.length > 0 && timeDiffSeconds > 0) {
        const lastPos = history[history.length - 1];
        const calculatedSpeed = calculateSpeed(
          lastPos.latitude, lastPos.longitude,
          posData.latitude, posData.longitude,
          timeDiffSeconds
        );
        // ISS roughly travels at 28000 km/h, sanity check on calculation
        if (calculatedSpeed > 0 && calculatedSpeed < 50000) {
           setSpeed(calculatedSpeed);
        }
      }

      lastFetchTime.current = currentTime;
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Unable to fetch ISS location.');
      toast.error('Failed to update ISS position');
    }
  };

  const loadAstronauts = async () => {
    try {
      const astrosData = await fetchAstronauts();
      if (astrosData && astrosData.people) {
        // Filter for only ISS crew if possible, open-notify lists all in space (including Tiangong)
        const issCrew = astrosData.people.filter(p => p.craft === 'ISS');
        setAstronauts(issCrew);
      }
    } catch (err) {
      console.error("Astro Error", err);
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([loadData(), loadAstronauts()]).finally(() => setLoading(false));

    const interval = setInterval(loadData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    loadData().finally(() => setLoading(false));
  };

  // Get last 15 points for polyline
  const polylinePositions = history.slice(-15).map(p => [p.latitude, p.longitude]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1>ISS Live Tracker</h1>
          <p className={styles.subtitle}>Real-time monitoring of the International Space Station</p>
        </div>
        <button className={styles.refreshBtn} onClick={handleRetry} disabled={loading}>
          <RefreshCcw className={loading ? styles.spinning : ''} />
          <span>Refresh</span>
        </button>
      </header>

      {error ? (
        <div className={styles.errorCard}>
          <p>{error}</p>
          <button onClick={handleRetry}>Retry Connection</button>
        </div>
      ) : (
        <div className={styles.dashboard}>
          <div className={styles.mapCard}>
            {loading && !position ? (
              <div className={`${styles.skeletonMap} skeleton`}></div>
            ) : (
              <MapContainer 
                center={position ? [position.latitude, position.longitude] : [0, 0]} 
                zoom={3} 
                scrollWheelZoom={true}
                className={styles.map}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {position && (
                  <Marker position={[position.latitude, position.longitude]} icon={issIcon}>
                    <Tooltip permanent direction="top" className={styles.tooltip}>
                      ISS Current Location
                    </Tooltip>
                  </Marker>
                )}
                {polylinePositions.length > 1 && (
                  <Polyline positions={polylinePositions} color="var(--accent-color)" weight={3} opacity={0.7} />
                )}
              </MapContainer>
            )}
          </div>

          <div className={styles.statsSidebar}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}><Activity /></div>
              <div className={styles.statInfo}>
                <h3>Current Speed</h3>
                <p>
                  {!speed && history.length < 2 
                    ? "Calculating..." 
                    : `${speed ? speed.toFixed(2) : "0"} km/h`}
                </p>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={styles.statIcon}><Navigation /></div>
              <div className={styles.statInfo}>
                <h3>Coordinates</h3>
                {loading && !position ? (
                  <div className={`skeleton ${styles.skeletonText}`}></div>
                ) : (
                  <p>
                    {position?.latitude.toFixed(4)}° N <br/>
                    {position?.longitude.toFixed(4)}° E
                  </p>
                )}
              </div>
            </div>

            <div className={styles.astrosCard}>
              <div className={styles.astrosHeader}>
                <Users />
                <h3>Crew Aboard ({astronauts?.length || 0})</h3>
              </div>
              <div className={styles.astrosList}>
                {loading && !astronauts ? (
                  <>
                    <div className={`skeleton ${styles.skeletonAstro}`}></div>
                    <div className={`skeleton ${styles.skeletonAstro}`}></div>
                  </>
                ) : (
                  astronauts?.map((astro, i) => (
                    <div key={i} className={styles.astroItem}>
                      <div className={styles.astroAvatar}>
                        {astro.name.charAt(0)}
                      </div>
                      <span>{astro.name}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ISSTracker;
