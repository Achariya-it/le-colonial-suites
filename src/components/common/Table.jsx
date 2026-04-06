import React from 'react';
import styles from './Table.module.css';

export default function Table({ 
  columns = [], 
  data = [], 
  onRowClick,
  emptyMessage = 'No data available',
  className = ''
}) {
  if (!data || data.length === 0) {
    return (
      <div className={styles.empty}>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`${styles.tableWrapper} ${className}`}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th 
                key={col.key} 
                className={`${styles.th} ${col.align ? styles[`align-${col.align}`] : ''}`}
                style={{ width: col.width }}
              >
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr 
              key={row?.id || index}
              className={onRowClick ? styles.clickable : ''}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((col) => (
                <td 
                  key={col.key} 
                  className={`${styles.td} ${col.align ? styles[`align-${col.align}`] : ''}`}
                >
                  {col.render ? col.render(row?.[col.key], row) : row?.[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TableActions({ actions }) {
  return (
    <div className={styles.actions}>
      {actions.map((action, index) => (
        <button
          key={index}
          className={`${styles.actionButton} ${action.variant ? styles[action.variant] : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            action.onClick();
          }}
          title={action.label}
        >
          <action.icon size={16} />
        </button>
      ))}
    </div>
  );
}
