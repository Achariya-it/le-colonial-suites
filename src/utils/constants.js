export const HOTEL_INFO = {
  name: 'Le Colonial Suites Grand Hotel',
  tagline: 'Where comfort meets elegance',
  address: '123 Hospitality Boulevard',
  city: 'San Francisco, CA 94102',
  phone: '+1 (555) 123-4567',
  email: 'info@lecolonialsuites.com',
  website: 'www.lecolonialsuites.com'
};

export const TAX_RATE = 0.12;

export const ROOM_STATUSES = {
  available: { label: 'Available', color: 'success', icon: 'check' },
  occupied: { label: 'Occupied', color: 'info', icon: 'user' },
  dirty: { label: 'Needs Cleaning', color: 'warning', icon: 'alert' },
  cleaning: { label: 'Cleaning', color: 'warning', icon: 'refresh' },
  maintenance: { label: 'Maintenance', color: 'error', icon: 'tool' },
  reserved: { label: 'Reserved', color: 'reserved', icon: 'calendar' }
};

export const RESERVATION_STATUSES = {
  confirmed: { label: 'Confirmed', color: 'success' },
  tentative: { label: 'Tentative', color: 'warning' },
  cancelled: { label: 'Cancelled', color: 'error' },
  checked_in: { label: 'Checked In', color: 'info' },
  checked_out: { label: 'Checked Out', color: 'default' },
  no_show: { label: 'No Show', color: 'error' }
};

export const PAYMENT_STATUSES = {
  pending: { label: 'Pending', color: 'warning' },
  partial: { label: 'Partial', color: 'info' },
  paid: { label: 'Paid', color: 'success' },
  overdue: { label: 'Overdue', color: 'error' }
};

export const INVOICE_CATEGORIES = {
  room: { label: 'Room', icon: 'bed' },
  extra: { label: 'Extra Service', icon: 'plus' },
  minibar: { label: 'Minibar', icon: 'coffee' },
  other: { label: 'Other', icon: 'file' }
};

export const GUEST_TYPES = {
  regular: { label: 'Regular', color: 'default' },
  vip: { label: 'VIP', color: 'warning' },
  corporate: { label: 'Corporate', color: 'info' },
  blacklisted: { label: 'Blacklisted', color: 'error' }
};

export const PAGE_TITLES = {
  '/': 'Dashboard',
  '/reservations': 'Reservations',
  '/checkin': 'Check-In',
  '/checkout': 'Check-Out',
  '/guests': 'Guest Management',
  '/rooms': 'Room Management',
  '/minibar': 'Minibar',
  '/extras': 'Extra Services',
  '/invoices': 'Invoices',
  '/reports': 'Reports'
};

export const SORT_OPTIONS = {
  name_asc: { label: 'Name (A-Z)', field: 'lastName', direction: 'asc' },
  name_desc: { label: 'Name (Z-A)', field: 'lastName', direction: 'desc' },
  date_asc: { label: 'Date (Earliest)', field: 'createdAt', direction: 'asc' },
  date_desc: { label: 'Date (Latest)', field: 'createdAt', direction: 'desc' },
  room_asc: { label: 'Room (Low-High)', field: 'number', direction: 'asc' },
  room_desc: { label: 'Room (High-Low)', field: 'number', direction: 'desc' }
};

export const REPORT_TYPES = {
  checkin: { label: 'Check-In Report', description: 'Guest check-ins for a date range' },
  arrival: { label: 'Arrival Report', description: 'Expected arrivals and deposits' },
  occupancy: { label: 'Occupancy Report', description: 'Room occupancy statistics' },
  revenue: { label: 'Revenue Report', description: 'Income breakdown by category' },
  guest: { label: 'Guest History', description: 'Guest stay history and preferences' }
};

export const MINIBAR_CATEGORIES = {
  beverage: { label: 'Beverages', icon: 'coffee' },
  snack: { label: 'Snacks', icon: 'cookie' },
  alcohol: { label: 'Alcohol', icon: 'wine' }
};

export const EXTRA_SERVICE_CATEGORIES = {
  accommodation: { label: 'Accommodation', icon: 'bed' },
  transport: { label: 'Transport', icon: 'car' },
  dining: { label: 'Dining', icon: 'utensils' },
  wellness: { label: 'Wellness', icon: 'heart' },
  laundry: { label: 'Laundry', icon: 'shirt' }
};

export const FILTER_OPTIONS = {
  roomType: [
    { value: 'all', label: 'All Room Types' },
    { value: 'standard', label: 'Standard' },
    { value: 'deluxe', label: 'Deluxe' },
    { value: 'suite', label: 'Suite' },
    { value: 'family', label: 'Family' }
  ],
  roomStatus: [
    { value: 'all', label: 'All Statuses' },
    { value: 'available', label: 'Available' },
    { value: 'occupied', label: 'Occupied' },
    { value: 'dirty', label: 'Needs Cleaning' },
    { value: 'maintenance', label: 'Maintenance' }
  ],
  guestType: [
    { value: 'all', label: 'All Guests' },
    { value: 'vip', label: 'VIP Guests' },
    { value: 'regular', label: 'Regular Guests' },
    { value: 'blacklisted', label: 'Blacklisted' }
  ],
  reservationStatus: [
    { value: 'all', label: 'All Reservations' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'tentative', label: 'Tentative' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'checked_in', label: 'Checked In' }
  ],
  dateRange: [
    { value: 'today', label: 'Today' },
    { value: 'tomorrow', label: 'Tomorrow' },
    { value: 'this_week', label: 'This Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'custom', label: 'Custom Range' }
  ]
};
