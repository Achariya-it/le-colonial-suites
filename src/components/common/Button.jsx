import React from 'react';
import styles from './Button.module.css';
import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  variant = 'primary',
  size = 'medium',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  ...props
}) {
  const classNames = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth ? styles.fullWidth : '',
    loading ? styles.loading : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      className={classNames}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className={styles.spinner} size={16} />}
      {!loading && Icon && iconPosition === 'left' && <Icon className={styles.icon} size={16} />}
      {children && <span>{children}</span>}
      {!loading && Icon && iconPosition === 'right' && <Icon className={styles.icon} size={16} />}
    </button>
  );
}
