import { getItem, setItem } from '../utils/storage';

const CACHE_KEY = 'news_cache';
const CACHE_EXPIRATION = 15 * 60 * 1000; // 15 minutes

export const fetchNews = async (forceRefresh = false) => {
  const cachedData = getItem(CACHE_KEY);
  const now = Date.now();

  if (!forceRefresh && cachedData && cachedData.timestamp && (now - cachedData.timestamp) < CACHE_EXPIRATION) {
    return cachedData.articles;
  }

  try {
    const apiKey = import.meta.env.VITE_GNEWS_API_KEY;
    if (!apiKey) {
      console.warn("VITE_GNEWS_API_KEY is not defined. Please set it in .env");
      return [];
    }

    const response = await fetch(`https://gnews.io/api/v4/top-headlines?category=general&lang=en&max=10&apikey=${apiKey}`);
    
    if (!response.ok) {
      throw new Error(`News API error: ${response.status}`);
    }
    
    const data = await response.json();
    const articles = data.articles || [];
    
    setItem(CACHE_KEY, {
      timestamp: now,
      articles: articles
    });
    
    return articles;
  } catch (error) {
    console.error('Error fetching news:', error);
    return [];
  }
};
