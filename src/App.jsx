import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout/Layout';
import ISSTracker from './components/ISS/ISSTracker';
import NewsDashboard from './components/News/NewsDashboard';
import DynamicCharts from './components/Charts/DynamicCharts';
import AIChatbot from './components/Chatbot/AIChatbot';
import { getItem, setItem } from './utils/storage';

function App() {
  const [theme, setTheme] = useState(getItem('theme', 'light'));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <Router>
      <Layout theme={theme} toggleTheme={toggleTheme}>
        <Routes>
          <Route path="/iss" element={<ISSTracker />} />
          <Route path="/news" element={<NewsDashboard />} />
          <Route path="/charts" element={<DynamicCharts />} />
          <Route path="/" element={<Navigate to="/iss" replace />} />
        </Routes>
      </Layout>
      <AIChatbot />
      <Toaster position="top-right" />
    </Router>
  );
}

export default App;
