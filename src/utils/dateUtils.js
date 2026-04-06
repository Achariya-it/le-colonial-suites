import { format, parseISO, differenceInDays, addDays, isToday, isTomorrow, isPast, isFuture, startOfDay, endOfDay, getDaysInMonth as getDaysInMonthFns, getDay } from 'date-fns';

export const getDaysInMonth = (year, month) => {
  return getDaysInMonthFns(new Date(year, month, 1));
};

export const getFirstDayOfMonth = (year, month) => {
  return getDay(new Date(year, month, 1));
};

export const formatDate = (date, formatStr = 'MMM d, yyyy') => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, formatStr);
};

export const formatDateTime = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM d, yyyy h:mm a');
};

export const formatTime = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'h:mm a');
};

export const getNights = (checkIn, checkOut) => {
  return differenceInDays(parseISO(checkOut), parseISO(checkIn));
};

export const addDaysToDate = (date, days) => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return addDays(d, days).toISOString().split('T')[0];
};

export const isArrivingToday = (date) => {
  if (!date) return false;
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isToday(d);
};

export const isDepartingToday = (date) => {
  if (!date) return false;
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isToday(d);
};

export const isArrivingTomorrow = (date) => {
  if (!date) return false;
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isTomorrow(d);
};

export const getDayOfWeek = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'EEEE');
};

export const formatDateRange = (checkIn, checkOut) => {
  return `${formatDate(checkIn)} - ${formatDate(checkOut)}`;
};

export const isDateInPast = (date) => {
  if (!date) return false;
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isPast(startOfDay(d));
};

export const isDateInFuture = (date) => {
  if (!date) return false;
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isFuture(d);
};

export const getStartOfDay = (date) => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return startOfDay(d);
};

export const getEndOfDay = (date) => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return endOfDay(d);
};

export const toInputDateFormat = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM-dd');
};

export const getToday = () => {
  return format(new Date(), 'yyyy-MM-dd');
};

export const getCurrentDateTime = () => {
  return format(new Date(), 'EEEE, MMMM d, yyyy h:mm a');
};

export const getCurrentTime = () => {
  return format(new Date(), 'h:mm a');
};

export const getCurrentDate = () => {
  return format(new Date(), 'yyyy-MM-dd');
};
