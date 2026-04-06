import React, { useState } from 'react';
import { useSettings } from '../../context/SettingsContext';
import styles from './RevenueChart.module.css';

export default function RevenueChart({ data }) {
  const { formatCurrency } = useSettings();
  const [hoveredBar, setHoveredBar] = useState(null);
  
  const maxRevenue = Math.max(...data.map(d => d.revenue));
  
  return (
    <div className={styles.chart}>
      <div className={styles.header}>
        <h3 className={styles.title}>Revenue Overview</h3>
        <span className={styles.subtitle}>Last 7 days</span>
      </div>
      <div className={styles.chartContainer}>
        <div className={styles.bars}>
          {data.map((item, index) => {
            const height = maxRevenue > 0 ? (item.revenue / maxRevenue) * 100 : 0;
            const isHovered = hoveredBar === index;
            
            return (
              <div 
                key={index}
                className={styles.barWrapper}
                onMouseEnter={() => setHoveredBar(index)}
                onMouseLeave={() => setHoveredBar(null)}
              >
                <div className={styles.tooltip} style={{ opacity: isHovered ? 1 : 0 }}>
                  <span className={styles.tooltipDate}>{item.date}</span>
                  <span className={styles.tooltipRevenue}>{formatCurrency(item.revenue)}</span>
                  <span className={styles.tooltipRooms}>{item.rooms} rooms</span>
                </div>
                <div className={styles.barBackground}>
                  <div 
                    className={`${styles.bar} ${isHovered ? styles.barHover : ''}`}
                    style={{ 
                      height: `${height}%`,
                      animationDelay: `${index * 0.05}s`
                    }}
                  />
                </div>
                <span className={styles.barLabel}>{item.date}</span>
              </div>
            );
          })}
        </div>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Total</span>
            <span className={styles.statValue}>
              {formatCurrency(data.reduce((sum, d) => sum + d.revenue, 0))}
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Avg/Day</span>
            <span className={styles.statValue}>
              {formatCurrency(Math.round(data.reduce((sum, d) => sum + d.revenue, 0) / data.length))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
