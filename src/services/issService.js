export const fetchISSPosition = async () => {
  try {
    const response = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
    if (!response.ok) throw new Error('Failed to fetch ISS position');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching ISS position:', error);
    return null;
  }
};

export const fetchAstronauts = async () => {
  try {
    // Attempting to fetch directly. Might need a CORS proxy if it fails in browser.
    const response = await fetch('http://api.open-notify.org/astros.json');
    if (!response.ok) throw new Error('Failed to fetch astronauts');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching astronauts:', error);
    // If it fails, fallback to a CORS proxy
    try {
      const proxyResponse = await fetch('https://api.allorigins.win/get?url=' + encodeURIComponent('http://api.open-notify.org/astros.json'));
      if (!proxyResponse.ok) throw new Error('Failed to fetch astronauts via proxy');
      const proxyData = await proxyResponse.json();
      return JSON.parse(proxyData.contents);
    } catch (proxyError) {
      console.error('Error fetching astronauts via proxy:', proxyError);
      return null;
    }
  }
};
