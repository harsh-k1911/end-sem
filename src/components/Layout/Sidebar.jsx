import React from 'react';
import { NavLink } from 'react-router-dom';
import { Rocket, Newspaper, PieChart, Sun, Moon } from 'lucide-react';
import styles from './Layout.module.css';

const Sidebar = ({ theme, toggleTheme }) => {
  return (
    <nav className={styles.sidebar}>
      <div className={styles.logo}>
        <Rocket className={styles.logoIcon} />
        <h2>Dashboard</h2>
      </div>

      <div className={styles.navLinks}>
        <NavLink 
          to="/iss" 
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          <Rocket size={20} />
          <span>ISS Tracker</span>
        </NavLink>
        
        <NavLink 
          to="/news" 
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          <Newspaper size={20} />
          <span>Space News</span>
        </NavLink>
        
        <NavLink 
          to="/charts" 
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          <PieChart size={20} />
          <span>Data Charts</span>
        </NavLink>
      </div>

      <div className={styles.themeToggle} onClick={toggleTheme}>
        {theme === 'light' ? (
          <>
            <Moon size={20} />
            <span>Dark Mode</span>
          </>
        ) : (
          <>
            <Sun size={20} />
            <span>Light Mode</span>
          </>
        )}
      </div>
    </nav>
  );
};

export default Sidebar;
