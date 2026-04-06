import React from 'react';
import styles from './Input.module.css';

export default function Input({
  label,
  error,
  icon: Icon,
  type = 'text',
  className = '',
  fullWidth = true,
  ...props
}) {
  const wrapperClasses = [
    styles.wrapper,
    fullWidth ? styles.fullWidth : '',
    className
  ].filter(Boolean).join(' ');

  const inputClasses = [
    styles.input,
    Icon ? styles.hasIcon : '',
    error ? styles.hasError : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      {label && <label className={styles.label}>{label}</label>}
      <div className={styles.inputWrapper}>
        {Icon && <Icon className={styles.icon} size={18} />}
        <input
          type={type}
          className={inputClasses}
          {...props}
        />
      </div>
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}

export function Select({
  label,
  error,
  options = [],
  placeholder = 'Select...',
  className = '',
  fullWidth = true,
  ...props
}) {
  const wrapperClasses = [
    styles.wrapper,
    fullWidth ? styles.fullWidth : '',
    className
  ].filter(Boolean).join(' ');

  const selectClasses = [
    styles.input,
    styles.select,
    error ? styles.hasError : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      {label && <label className={styles.label}>{label}</label>}
      <select className={selectClasses} {...props}>
        <option value="">{placeholder}</option>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}

export function TextArea({
  label,
  error,
  rows = 3,
  className = '',
  fullWidth = true,
  ...props
}) {
  const wrapperClasses = [
    styles.wrapper,
    fullWidth ? styles.fullWidth : '',
    className
  ].filter(Boolean).join(' ');

  const textareaClasses = [
    styles.input,
    styles.textarea,
    error ? styles.hasError : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      {label && <label className={styles.label}>{label}</label>}
      <textarea 
        className={textareaClasses} 
        rows={rows}
        {...props} 
      />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}

export function Checkbox({ label, checked, onChange, className = '', ...props }) {
  return (
    <label className={`${styles.checkbox} ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        {...props}
      />
      <span className={styles.checkmark}></span>
      {label && <span className={styles.checkboxLabel}>{label}</span>}
    </label>
  );
}
