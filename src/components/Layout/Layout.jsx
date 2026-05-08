import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { Menu, X } from 'lucide-react';
import styles from './Layout.module.css';

const Layout = ({ children, theme, toggleTheme }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className={styles.layout}>
      <button 
        className={styles.mobileMenuBtn} 
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        {mobileMenuOpen ? <X /> : <Menu />}
      </button>

      <div className={`${styles.sidebarWrapper} ${mobileMenuOpen ? styles.open : ''}`}>
        <Sidebar theme={theme} toggleTheme={toggleTheme} />
      </div>

      <main className={styles.mainContent}>
        {children}
      </main>
      
      {mobileMenuOpen && (
        <div className={styles.overlay} onClick={() => setMobileMenuOpen(false)}></div>
      )}
    </div>
  );
};

export default Layout;
