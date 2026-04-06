import React from 'react';
import styles from './Badge.module.css';

export default function Badge({ 
  children, 
  variant = 'default', 
  size = 'medium',
  icon: Icon,
  dot = false,
  className = '' 
}) {
  const classNames = [
    styles.badge,
    styles[variant],
    styles[size],
    dot ? styles.dot : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <span className={classNames}>
      {Icon && <Icon size={size === 'small' ? 12 : 14} />}
      {!dot && children}
    </span>
  );
}

export function StatusBadge({ status, className = '' }) {
  const variants = {
    success: styles.success,
    warning: styles.warning,
    error: styles.error,
    info: styles.info,
    default: styles.default,
    reserved: styles.reserved
  };

  const labels = {
    success: 'Available',
    warning: 'Pending',
    error: 'Alert',
    info: 'Active',
    default: 'Inactive',
    reserved: 'Reserved'
  };

  return (
    <Badge 
      variant={variants[status] || styles.default} 
      dot
      className={className}
    >
      {labels[status] || status}
    </Badge>
  );
}

export function ReservationStatusBadge({ status }) {
  const config = {
    confirmed: { variant: 'success', label: 'Confirmed' },
    tentative: { variant: 'warning', label: 'Tentative' },
    cancelled: { variant: 'error', label: 'Cancelled' },
    checked_in: { variant: 'info', label: 'Checked In' },
    checked_out: { variant: 'default', label: 'Checked Out' },
    no_show: { variant: 'error', label: 'No Show' }
  };

  const { variant, label } = config[status] || { variant: 'default', label: status };

  return <Badge variant={variant}>{label}</Badge>;
}

export function RoomStatusBadge({ status }) {
  const config = {
    available: { variant: 'success', label: 'Available' },
    occupied: { variant: 'info', label: 'Occupied' },
    dirty: { variant: 'warning', label: 'Dirty' },
    cleaning: { variant: 'warning', label: 'Cleaning' },
    maintenance: { variant: 'error', label: 'Maintenance' },
    reserved: { variant: 'reserved', label: 'Reserved' }
  };

  const { variant, label } = config[status] || { variant: 'default', label: status };

  return <Badge variant={variant} dot>{label}</Badge>;
}
