import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Calendar, ChevronRight, User, LogOut, Settings } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { getCurrentDateTime } from '../../utils/dateUtils';
import styles from './Header.module.css';

export default function Header({ title, breadcrumbs }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentDateTime, setCurrentDateTime] = useState(getCurrentDateTime());
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef(null);
  const { currentUser, logout } = useSettings();
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDateTime(getCurrentDateTime());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/guests?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userInitials = currentUser?.name ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'HD';
  const userDisplayName = currentUser?.name || 'Hotel Admin';
  const userRole = currentUser?.role || 'Administrator';

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <div className={styles.titleSection}>
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav className={styles.breadcrumbs}>
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={index}>
                  {index > 0 && <ChevronRight size={14} className={styles.breadcrumbSep} />}
                  <span 
                    className={`${styles.breadcrumb} ${index === breadcrumbs.length - 1 ? styles.active : ''}`}
                    onClick={() => crumb.path && navigate(crumb.path)}
                  >
                    {crumb.label}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          )}
          <h1 className={styles.title}>{title}</h1>
        </div>
        <div className={styles.datetime}>
          <Calendar size={16} />
          <span>{currentDateTime}</span>
        </div>
      </div>

      <form className={styles.search} onSubmit={handleSearch}>
        <Search size={18} className={styles.searchIcon} />
        <input
          type="text"
          placeholder="Search guests, rooms..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
      </form>

      <div className={styles.right}>
        <button className={styles.notificationBtn}>
          <Bell size={20} />
          <span className={styles.notificationBadge}>3</span>
        </button>
        <div className={styles.user} ref={menuRef}>
          <div 
            className={styles.userTrigger}
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            <div className={styles.avatar}>
              <span>{userInitials}</span>
            </div>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{userDisplayName}</span>
              <span className={styles.userRole}>{userRole}</span>
            </div>
          </div>
          {showUserMenu && (
            <div className={styles.userMenu}>
              <button 
                className={styles.menuItem}
                onClick={() => { navigate('/settings'); setShowUserMenu(false); }}
              >
                <Settings size={16} />
                <span>Profile & Settings</span>
              </button>
              <button 
                className={styles.menuItem}
                onClick={handleLogout}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
