import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';
import { 
  LayoutDashboard, 
  Calendar, 
  UserCheck, 
  UserMinus,
  Users, 
  Bed, 
  Coffee, 
  Plus,
  FileText, 
  BarChart3, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Building2
} from 'lucide-react';
import styles from './Sidebar.module.css';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/reservations', icon: Calendar, label: 'Reservations' },
  { path: '/checkin', icon: UserCheck, label: 'Check-In' },
  { path: '/checkout', icon: UserMinus, label: 'Check-Out' },
  { path: '/guests', icon: Users, label: 'Guests' },
  { path: '/rooms', icon: Bed, label: 'Rooms' },
  { path: '/minibar', icon: Coffee, label: 'Minibar' },
  { path: '/extras', icon: Plus, label: 'Extras' },
  { path: '/invoices', icon: FileText, label: 'Invoices' },
  { path: '/reports', icon: BarChart3, label: 'Reports' }
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { settings } = useSettings();

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.header}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            {settings.logo ? (
              <img src={settings.logo} alt="Logo" className={styles.logoImage} />
            ) : (
              <Building2 size={24} />
            )}
          </div>
          {!collapsed && (
            <div className={styles.logoText}>
              <span className={styles.logoTitle}>{settings.hotelName}</span>
              <span className={styles.logoSubtitle}>Hotel Manager</span>
            </div>
          )}
        </div>
        <button 
          className={styles.toggle}
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`${styles.navItem} ${isActive ? styles.active : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={20} className={styles.navIcon} />
              {!collapsed && <span className={styles.navLabel}>{item.label}</span>}
              {isActive && <div className={styles.activeIndicator} />}
            </NavLink>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <NavLink
          to="/settings"
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
          title={collapsed ? 'Settings' : undefined}
        >
          <Settings size={20} className={styles.navIcon} />
          {!collapsed && <span className={styles.navLabel}>Settings</span>}
        </NavLink>
      </div>
    </aside>
  );
}
