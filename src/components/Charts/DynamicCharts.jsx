import React, { useEffect, useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { getItem } from '../../utils/storage';
import { fetchNews } from '../../services/newsService';
import { calculateSpeed } from '../../utils/haversine';
import styles from './DynamicCharts.module.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const DynamicCharts = () => {
  const [newsData, setNewsData] = useState([]);
  const [issHistory, setIssHistory] = useState([]);

  useEffect(() => {
    // Load data from storage/API
    const history = getItem('iss_history', []);
    setIssHistory(history);

    const loadNews = async () => {
      const news = await fetchNews();
      setNewsData(news);
    };
    loadNews();

    // Since we don't have a live socket here, we just use the initial state.
    // In a full live dashboard, we might poll or listen to events.
  }, []);

  // Compute speeds for the chart
  const speedData = useMemo(() => {
    const speeds = [];
    const labels = [];
    
    for (let i = 1; i < issHistory.length; i++) {
      const prev = issHistory[i - 1];
      const curr = issHistory[i];
      // Time difference is approx 15 seconds based on our interval
      const speed = calculateSpeed(prev.latitude, prev.longitude, curr.latitude, curr.longitude, 15);
      speeds.push(speed > 0 && speed < 50000 ? speed : 27600); // Sanity fallback
      
      const timeStr = new Date(curr.timestamp * 1000).toLocaleTimeString();
      labels.push(timeStr);
    }
    
    return { speeds, labels };
  }, [issHistory]);

  const lineChartData = {
    labels: speedData.labels,
    datasets: [
      {
        label: 'ISS Speed (km/h)',
        data: speedData.speeds,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: 'var(--text-color)' }
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        ticks: { color: 'var(--text-color)' },
        grid: { color: 'var(--border-color)' }
      },
      x: {
        ticks: { color: 'var(--text-color)', maxTicksLimit: 10 },
        grid: { color: 'var(--border-color)' }
      }
    }
  };

  // Compute News Distribution
  const sourceDistribution = useMemo(() => {
    const counts = {};
    newsData.forEach(article => {
      const source = article.source?.name || 'Unknown';
      counts[source] = (counts[source] || 0) + 1;
    });

    const backgroundColors = [
      '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
      '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16'
    ];

    return {
      labels: Object.keys(counts),
      datasets: [
        {
          label: 'Number of Articles',
          data: Object.values(counts),
          backgroundColor: backgroundColors.slice(0, Object.keys(counts).length),
          borderWidth: 1,
          borderColor: 'var(--card-bg)'
        },
      ],
    };
  }, [newsData]);

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: { color: 'var(--text-color)' }
      },
    },
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Data Analytics</h1>
        <p className={styles.subtitle}>Visualizing ISS speed trends and news distribution</p>
      </header>

      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <h2>ISS Speed Trend (Last 30 points)</h2>
          <div className={styles.chartContainer}>
            {issHistory.length > 1 ? (
              <Line data={lineChartData} options={lineChartOptions} />
            ) : (
              <div className={styles.emptyState}>
                <p>Not enough ISS data points yet. Keep the tracker running.</p>
              </div>
            )}
          </div>
        </div>

        <div className={styles.chartCard}>
          <h2>News Source Distribution</h2>
          <div className={styles.chartContainer}>
            {newsData.length > 0 ? (
              <Doughnut data={sourceDistribution} options={doughnutOptions} />
            ) : (
              <div className={styles.emptyState}>
                <p>No news data available.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicCharts;
