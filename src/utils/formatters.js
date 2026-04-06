export const formatCurrency = (amount, currencySymbol = '₹') => {
  if (amount === null || amount === undefined) return '';
  return `${currencySymbol}${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const formatNumber = (num) => {
  if (num === null || num === undefined) return '';
  return new Intl.NumberFormat('en-US').format(num);
};

export const formatPercent = (value, decimals = 0) => {
  if (value === null || value === undefined) return '';
  return `${value.toFixed(decimals)}%`;
};

export const formatPhoneNumber = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  if (cleaned.length === 11 && cleaned[0] === '1') {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  return phone;
};

export const formatGuestName = (guest) => {
  if (!guest) return '';
  return `${guest.firstName} ${guest.lastName}`;
};

export const formatGuestNameReverse = (guest) => {
  if (!guest) return '';
  return `${guest.lastName}, ${guest.firstName}`;
};

export const formatRoomNumber = (room) => {
  if (!room) return '';
  return `Room ${room.number}`;
};

export const formatRoomType = (type) => {
  const types = {
    standard: 'Standard',
    deluxe: 'Deluxe',
    suite: 'Suite',
    family: 'Family'
  };
  return types[type] || type;
};

export const formatIdType = (type) => {
  const types = {
    'Passport': 'Passport',
    'Driver License': "Driver's License",
    'Corporate ID': 'Corporate ID',
    'National ID': 'National ID'
  };
  return types[type] || type;
};

export const getInitials = (name) => {
  if (!name) return '';
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const getReservationStatusColor = (status) => {
  const colors = {
    confirmed: 'success',
    tentative: 'warning',
    cancelled: 'error',
    checked_in: 'info',
    checked_out: 'default',
    no_show: 'error'
  };
  return colors[status] || 'default';
};

export const getReservationStatusLabel = (status) => {
  const labels = {
    confirmed: 'Confirmed',
    tentative: 'Tentative',
    cancelled: 'Cancelled',
    checked_in: 'Checked In',
    checked_out: 'Checked Out',
    no_show: 'No Show'
  };
  return labels[status] || status;
};

export const getRoomStatusColor = (status) => {
  const colors = {
    available: 'success',
    occupied: 'info',
    dirty: 'warning',
    cleaning: 'warning',
    maintenance: 'error',
    reserved: 'reserved'
  };
  return colors[status] || 'default';
};

export const getRoomStatusLabel = (status) => {
  const labels = {
    available: 'Available',
    occupied: 'Occupied',
    dirty: 'Needs Cleaning',
    cleaning: 'Cleaning',
    maintenance: 'Maintenance',
    reserved: 'Reserved'
  };
  return labels[status] || status;
};

export const truncate = (str, length = 50) => {
  if (!str) return '';
  if (str.length <= length) return str;
  return `${str.slice(0, length)}...`;
};

export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const capitalizeWords = (str) => {
  if (!str) return '';
  return str.split(' ').map(capitalize).join(' ');
};

export const generateId = (prefix = 'id') => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const generateInvoiceNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  return `INV-${year}${month}-${random}`;
};
