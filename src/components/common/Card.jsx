import React from 'react';
import styles from './Card.module.css';

export default function Card({ 
  children, 
  title, 
  subtitle, 
  action,
  padding = 'normal',
  className = '',
  onClick,
  hoverable = false,
  ...props 
}) {
  const classNames = [
    styles.card,
    styles[`padding-${padding}`],
    hoverable || onClick ? styles.hoverable : '',
    onClick ? styles.clickable : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={classNames} onClick={onClick} {...props}>
      {(title || action) && (
        <div className={styles.header}>
          <div className={styles.headerText}>
            {title && <h3 className={styles.title}>{title}</h3>}
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          {action && <div className={styles.action}>{action}</div>}
        </div>
      )}
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}

export function CardGrid({ children, columns = 4, gap = 'md', className = '' }) {
  const classNames = [
    styles.grid,
    styles[`columns-${columns}`],
    styles[`gap-${gap}`],
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={classNames}>
      {children}
    </div>
  );
}
