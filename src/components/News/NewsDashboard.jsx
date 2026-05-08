import React, { useState, useEffect } from 'react';
import { fetchNews } from '../../services/newsService';
import { Search, Calendar, User, RefreshCcw, ExternalLink, AlertCircle, Newspaper } from 'lucide-react';
import toast from 'react-hot-toast';
import styles from './NewsDashboard.module.css';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600&auto=format&fit=crop';

const SkeletonCard = () => (
  <div className={styles.articleCard}>
    <div className={`${styles.skeletonImg} skeleton`}></div>
    <div className={styles.cardContent}>
      <div className={`${styles.skeletonBadge} skeleton`}></div>
      <div className={`${styles.skeletonTitle} skeleton`}></div>
      <div className={`${styles.skeletonTitle} skeleton`} style={{ width: '75%' }}></div>
      <div className={`${styles.skeletonText} skeleton`}></div>
      <div className={`${styles.skeletonText} skeleton`}></div>
      <div className={`${styles.skeletonText} skeleton`} style={{ width: '60%' }}></div>
      <div className={styles.skeletonMeta}>
        <div className={`${styles.skeletonChip} skeleton`}></div>
        <div className={`${styles.skeletonChip} skeleton`}></div>
      </div>
    </div>
  </div>
);

const NewsDashboard = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date-desc'); // 'date-desc' | 'date-asc' | 'source-asc'

  const loadNews = async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNews(force);
      if (!data || data.length === 0) {
        setError('No articles were returned. Check your VITE_GNEWS_API_KEY in .env');
        setArticles([]);
      } else {
        setArticles(data);
        if (force) toast.success('News refreshed!');
      }
    } catch (err) {
      setError('Failed to load news. Please try again.');
      toast.error('Failed to load news');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  const filteredAndSorted = articles
    .filter(article => {
      const q = searchQuery.toLowerCase();
      return (
        article.title?.toLowerCase().includes(q) ||
        article.description?.toLowerCase().includes(q) ||
        article.source?.name?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.publishedAt) - new Date(a.publishedAt);
      if (sortBy === 'date-asc')  return new Date(a.publishedAt) - new Date(b.publishedAt);
      if (sortBy === 'source-asc') return (a.source?.name || '').localeCompare(b.source?.name || '');
      return 0;
    });

  return (
    <div className={styles.container}>
      {/* ── Header ── */}
      <header className={styles.header}>
        <div className={styles.titleGroup}>
          <div className={styles.titleIcon}><Newspaper size={24} /></div>
          <div>
            <h1>News Dashboard</h1>
            <p className={styles.subtitle}>
              {!loading && !error && `${articles.length} articles · auto-cached for 15 min`}
              {loading && 'Fetching latest headlines…'}
              {error && 'Unable to load articles'}
            </p>
          </div>
        </div>

        <div className={styles.controls}>
          <div className={styles.searchBox}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search title, source…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              disabled={loading}
            />
            {searchQuery && (
              <button className={styles.clearSearch} onClick={() => setSearchQuery('')}>×</button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className={styles.sortSelect}
            disabled={loading}
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="source-asc">Sort by Source</option>
          </select>

          <button className={styles.refreshBtn} onClick={() => loadNews(true)} disabled={loading}>
            <RefreshCcw size={16} className={loading ? styles.spinning : ''} />
            <span className={styles.btnText}>Refresh</span>
          </button>
        </div>
      </header>

      {/* ── Error State ── */}
      {error && !loading && (
        <div className={styles.errorBanner}>
          <AlertCircle size={20} />
          <p>{error}</p>
          <button onClick={() => loadNews(true)} className={styles.retryBtn}>
            <RefreshCcw size={14} /> Retry
          </button>
        </div>
      )}

      {/* ── Grid ── */}
      <div className={styles.newsGrid}>
        {loading
          ? Array.from({ length: 10 }).map((_, i) => <SkeletonCard key={i} />)
          : filteredAndSorted.length > 0
            ? filteredAndSorted.map((article, index) => (
                <article key={`${article.url}-${index}`} className={styles.articleCard}>
                  {/* Image */}
                  <div className={styles.imgWrapper}>
                    <img
                      src={article.image || FALLBACK_IMAGE}
                      alt={article.title}
                      loading="lazy"
                      onError={e => { e.target.src = FALLBACK_IMAGE; }}
                    />
                    <span className={styles.sourceTag}>
                      {article.source?.name || 'Unknown Source'}
                    </span>
                  </div>

                  {/* Content */}
                  <div className={styles.cardContent}>
                    <h2 className={styles.title}>{article.title}</h2>

                    <p className={styles.description}>
                      {article.description || 'No description available.'}
                    </p>

                    <div className={styles.metaInfo}>
                      {article.author && (
                        <span className={styles.metaItem}>
                          <User size={13} />
                          <span className={styles.metaText}>{article.author}</span>
                        </span>
                      )}
                      <span className={styles.metaItem}>
                        <Calendar size={13} />
                        <span className={styles.metaText}>
                          {article.publishedAt
                            ? new Date(article.publishedAt).toLocaleDateString('en-US', {
                                month: 'short', day: 'numeric', year: 'numeric'
                              })
                            : 'Unknown date'}
                        </span>
                      </span>
                    </div>

                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.readMore}
                    >
                      Read More <ExternalLink size={13} />
                    </a>
                  </div>
                </article>
              ))
            : !error && (
                <div className={styles.noResults}>
                  <Search size={32} />
                  <p>No articles match <strong>"{searchQuery}"</strong></p>
                  <button onClick={() => setSearchQuery('')}>Clear Search</button>
                </div>
              )
        }
      </div>
    </div>
  );
};

export default NewsDashboard;
