import React from 'react';
import { 
  UserCheck, 
  UserMinus, 
  CreditCard, 
  Calendar, 
  Coffee, 
  Wrench,
  XCircle
} from 'lucide-react';
import { formatTime } from '../../utils/dateUtils';
import styles from './ActivityFeed.module.css';

const typeIcons = {
  check_in: UserCheck,
  checkout: UserMinus,
  payment: CreditCard,
  reservation: Calendar,
  minibar: Coffee,
  maintenance: Wrench,
  cancel: XCircle
};

const typeColors = {
  check_in: 'success',
  checkout: 'warning',
  payment: 'info',
  reservation: 'primary',
  minibar: 'secondary',
  maintenance: 'danger',
  cancel: 'error'
};

export default function ActivityFeed({ activities }) {
  return (
    <div className={styles.feed}>
      <h3 className={styles.title}>Recent Activity</h3>
      <div className={styles.list}>
        {activities.map((activity) => {
          const Icon = typeIcons[activity.type] || Calendar;
          const colorClass = typeColors[activity.type] || 'default';
          
          return (
            <div key={activity.id} className={styles.item}>
              <div className={`${styles.iconWrapper} ${styles[colorClass]}`}>
                <Icon size={16} />
              </div>
              <div className={styles.content}>
                <span className={styles.message}>{activity.message}</span>
                <span className={styles.time}>{formatTime(activity.time)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
