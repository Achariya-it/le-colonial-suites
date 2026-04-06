import React from 'react';
import { 
  Users, 
  UserMinus, 
  Bed, 
  DollarSign, 
  TrendingUp,
  Calendar,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import styles from './SnapshotCards.module.css';

export default function SnapshotCards({ stats }) {
  const { formatCurrency } = useSettings();
  
  const cards = [
    {
      title: 'Expected Arrivals',
      value: stats.arrivals,
      subtitle: 'Today',
      icon: Users,
      color: 'info',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      shadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
    },
    {
      title: 'Expected Departures',
      value: stats.departures,
      subtitle: 'Today',
      icon: UserMinus,
      color: 'warning',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      shadow: '0 10px 30px rgba(245, 87, 108, 0.3)'
    },
    {
      title: 'Occupancy Rate',
      value: `${stats.occupancyRate}%`,
      subtitle: `${stats.occupiedRooms} of ${stats.totalRooms} rooms`,
      icon: Bed,
      color: 'primary',
      gradient: 'linear-gradient(135deg, #1c4154 0%, #2d7a9c 100%)',
      shadow: '0 10px 30px rgba(28, 65, 84, 0.3)'
    },
    {
      title: 'Pending Payments',
      value: formatCurrency(stats.pendingPayments),
      subtitle: 'Outstanding balance',
      icon: DollarSign,
      color: 'danger',
      gradient: 'linear-gradient(135deg, #f5af19 0%, #f12711 100%)',
      shadow: '0 10px 30px rgba(245, 127, 17, 0.3)'
    }
  ];

  return (
    <div className={styles.grid}>
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div 
            key={index} 
            className={`${styles.card3d}`}
            style={{
              '--gradient': card.gradient,
              '--shadow': card.shadow,
              animationDelay: `${index * 0.1}s`
            }}
          >
            <div className={styles.cardInner}>
              <div className={styles.cardGlow} />
              <div className={styles.iconContainer}>
                <div className={styles.iconBg}>
                  <Icon size={28} strokeWidth={2.5} />
                </div>
                <div className={styles.iconShine} />
              </div>
              <div className={styles.content}>
                <span className={styles.title}>{card.title}</span>
                <span className={styles.value3d}>{card.value}</span>
                <span className={styles.subtitle}>{card.subtitle}</span>
              </div>
              <div className={styles.arrow}>
                <ArrowRight size={18} />
              </div>
            </div>
            <div className={styles.cardBorder} />
          </div>
        );
      })}
    </div>
  );
}

export function QuickStats() {
  const { formatCurrency } = useSettings();
  
  return (
    <div className={styles.quickStats}>
      <div className={styles.statItem}>
        <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' }}>
          <TrendingUp size={16} />
        </div>
        <span>Revenue this week</span>
        <strong>{formatCurrency(18450)}</strong>
      </div>
      <div className={styles.statItem}>
        <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <Calendar size={16} />
        </div>
        <span>Reservations</span>
        <strong>24</strong>
      </div>
    </div>
  );
}
