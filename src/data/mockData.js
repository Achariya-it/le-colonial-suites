export const roomTypes = {
  standard: { name: 'Standard Room', rate: 2500, capacity: 2 },
  deluxe: { name: 'Deluxe Room', rate: 4500, capacity: 2 },
  suite: { name: 'Executive Suite', rate: 7500, capacity: 3 },
  family: { name: 'Family Room', rate: 5500, capacity: 4 }
};

export const defaultRooms = [
  { id: 'room-101', number: '101', name: 'Room 101', type: 'standard', floor: 1, status: 'available', rate: 2500, capacity: 2, amenities: ['WiFi', 'Air Conditioning', 'TV', 'Safe', 'Mini Fridge'] },
  { id: 'room-102', number: '102', name: 'Room 102', type: 'deluxe', floor: 1, status: 'available', rate: 4500, capacity: 2, amenities: ['WiFi', 'Air Conditioning', 'TV', 'Safe', 'Mini Fridge', 'Coffee Maker', 'Balcony'] },
  { id: 'room-103', number: '103', name: 'Room 103', type: 'suite', floor: 1, status: 'available', rate: 7500, capacity: 3, amenities: ['WiFi', 'Air Conditioning', 'TV', 'Safe', 'Mini Fridge', 'Coffee Maker', 'Balcony', 'Living Area', 'Bathtub'] },
  { id: 'room-104', number: '104', name: 'Room 104', type: 'standard', floor: 1, status: 'available', rate: 2500, capacity: 2, amenities: ['WiFi', 'Air Conditioning', 'TV', 'Safe', 'Mini Fridge'] },
  { id: 'room-105', number: '105', name: 'Room 105', type: 'deluxe', floor: 1, status: 'available', rate: 4500, capacity: 2, amenities: ['WiFi', 'Air Conditioning', 'TV', 'Safe', 'Mini Fridge', 'Coffee Maker', 'Balcony'] }
];

export const generateRooms = (customRooms) => {
  return customRooms && customRooms.length > 0 ? customRooms : defaultRooms;
};

export const generateGuests = () => [
  { id: 'guest-1', firstName: 'Michael', lastName: 'Anderson', email: 'm.anderson@email.com', phone: '+1-555-0101', address: '123 Oak Street, Portland, OR 97201', idType: 'Passport', idNumber: 'US123456789', notes: 'Prefers high floor, allergic to feather pillows', isVIP: true, isBlacklisted: false, createdAt: '2024-01-15' },
  { id: 'guest-2', firstName: 'Sarah', lastName: 'Mitchell', email: 'sarah.mitchell@gmail.com', phone: '+1-555-0102', address: '456 Maple Ave, Seattle, WA 98101', idType: 'Driver License', idNumber: 'WA987654321', notes: 'Corporate booking - TechCorp Inc', isVIP: true, isBlacklisted: false, createdAt: '2024-02-20' },
  { id: 'guest-3', firstName: 'James', lastName: 'Wilson', email: 'j.wilson@business.net', phone: '+1-555-0103', address: '789 Pine Road, San Francisco, CA 94102', idType: 'Passport', idNumber: 'US456789123', notes: '', isVIP: false, isBlacklisted: false, createdAt: '2024-03-10' },
  { id: 'guest-4', firstName: 'Emily', lastName: 'Chen', email: 'emily.chen@outlook.com', phone: '+1-555-0104', address: '321 Cedar Lane, Austin, TX 78701', idType: 'Passport', idNumber: 'CN789123456', notes: 'Honeymoon trip - arrange champagne', isVIP: false, isBlacklisted: false, createdAt: '2024-04-05' },
  { id: 'guest-5', firstName: 'David', lastName: 'Brown', email: 'david.brown@yahoo.com', phone: '+1-555-0105', address: '654 Birch Blvd, Denver, CO 80202', idType: 'Driver License', idNumber: 'CO654321987', notes: 'Frequent guest - 15+ stays', isVIP: true, isBlacklisted: false, createdAt: '2023-06-12' }
];

export const generateReservations = (guests, rooms) => {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  
  return [
    { id: 'res-1', guestId: 'guest-1', roomId: 'room-101', checkIn: todayStr, checkOut: addDays(today, 3), adults: 2, children: 0, status: 'checked_in', totalAmount: 267, paidAmount: 267, createdAt: addDays(today, -5) },
    { id: 'res-2', guestId: 'guest-2', roomId: 'room-102', checkIn: todayStr, checkOut: addDays(today, 2), adults: 1, children: 0, status: 'checked_in', totalAmount: 258, paidAmount: 258, createdAt: addDays(today, -7) },
    { id: 'res-3', guestId: 'guest-3', roomId: 'room-103', checkIn: addDays(today, 1), checkOut: addDays(today, 3), adults: 2, children: 1, status: 'confirmed', totalAmount: 378, paidAmount: 100, createdAt: addDays(today, -3) },
    { id: 'res-4', guestId: 'guest-4', roomId: 'room-104', checkIn: addDays(today, 2), checkOut: addDays(today, 5), adults: 2, children: 0, status: 'confirmed', totalAmount: 267, paidAmount: 0, createdAt: addDays(today, -10) },
    { id: 'res-5', guestId: 'guest-5', roomId: 'room-105', checkIn: addDays(today, 1), checkOut: addDays(today, 4), adults: 1, children: 0, status: 'confirmed', totalAmount: 387, paidAmount: 200, createdAt: addDays(today, -2) }
  ];
};

export const minibarItems = [
  { id: 'mi-1', name: 'Soft Drink', category: 'beverage', price: 50 },
  { id: 'mi-2', name: 'Bottled Water', category: 'beverage', price: 30 },
  { id: 'mi-3', name: 'Orange Juice', category: 'beverage', price: 80 },
  { id: 'mi-4', name: 'Coffee Pod', category: 'beverage', price: 50 },
  { id: 'mi-5', name: 'Tea Bags', category: 'beverage', price: 30 },
  { id: 'mi-6', name: 'Chocolate Bar', category: 'snack', price: 80 },
  { id: 'mi-7', name: 'Chips', category: 'snack', price: 60 },
  { id: 'mi-8', name: 'Cookies', category: 'snack', price: 70 },
  { id: 'mi-9', name: 'Beer', category: 'alcohol', price: 150 },
  { id: 'mi-10', name: 'Wine (Small)', category: 'alcohol', price: 350 },
  { id: 'mi-11', name: 'Whiskey (Shot)', category: 'alcohol', price: 250 }
];

export const extraServices = [
  { id: 'ex-1', name: 'Extra Bed', price: 500, perNight: true, description: 'Rollaway bed for additional guest' },
  { id: 'ex-2', name: 'Extra Pillow', price: 0, perNight: false, description: 'Additional pillow' },
  { id: 'ex-3', name: 'Late Check-out', price: 500, perNight: false, description: 'Check-out until 3:00 PM' },
  { id: 'ex-4', name: 'Early Check-in', price: 500, perNight: false, description: 'Check-in from 10:00 AM' },
  { id: 'ex-5', name: 'Airport Transfer', price: 1500, perNight: false, description: 'One-way transfer to/from airport' },
  { id: 'ex-6', name: 'Laundry Service', price: 100, perNight: false, description: 'Per item laundry' },
  { id: 'ex-7', name: 'Restaurant Credit', price: 0, perNight: false, description: 'Credit for hotel restaurant' },
  { id: 'ex-8', name: 'Spa Treatment', price: 2500, perNight: false, description: '30-minute massage' }
];

export const generateMinibarCharges = (reservations) => {
  const charges = [];
  const activeReservations = reservations.filter(r => r.status === 'checked_in');
  
  activeReservations.forEach((res) => {
    const items = minibarItems.slice(0, 2);
    items.forEach(item => {
      charges.push({
        id: `mc-${res.id}-${item.id}`,
        reservationId: res.id,
        roomId: res.roomId,
        itemName: item.name,
        quantity: 1,
        unitPrice: item.price,
        amount: item.price,
        chargedAt: new Date(Date.now() - Math.random() * 86400000).toISOString()
      });
    });
  });
  
  return charges;
};

export const generateInvoiceItems = (reservation, room) => {
  const nights = Math.ceil((new Date(reservation.checkOut) - new Date(reservation.checkIn)) / (1000 * 60 * 60 * 24));
  const items = [
    { description: `Room ${room.number} - ${roomTypes[room.type]?.name || 'Room'}`, quantity: nights, unitPrice: room.rate, amount: room.rate * nights, category: 'room' }
  ];
  
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const tax = subtotal * 0.12;
  
  return { items, subtotal, tax, total: subtotal + tax };
};

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.toISOString().split('T')[0];
}

export const generateActivityLog = () => [
  { id: 'act-1', type: 'check_in', message: 'Michael Anderson checked into Room 101', time: new Date(Date.now() - 3600000).toISOString() },
  { id: 'act-2', type: 'payment', message: 'Payment of $267 received from Sarah Mitchell', time: new Date(Date.now() - 7200000).toISOString() },
  { id: 'act-3', type: 'reservation', message: 'New reservation created for Emily Chen', time: new Date(Date.now() - 10800000).toISOString() },
  { id: 'act-4', type: 'checkout', message: 'David Brown checked out from Room 105', time: new Date(Date.now() - 14400000).toISOString() },
  { id: 'act-5', type: 'minibar', message: 'Minibar charge added to Room 101', time: new Date(Date.now() - 18000000).toISOString() }
];

export const generateRevenueData = () => {
  const data = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      revenue: Math.floor(Math.random() * 1500) + 500,
      rooms: Math.floor(Math.random() * 5) + 1
    });
  }
  
  return data;
};

export const defaultSettings = {
  hotelName: 'Le Colonial Suites',
  hotelTagline: 'Where comfort meets elegance',
  address: '123 Main Street',
  city: 'Downtown, CA 94102',
  phone: '+1 (555) 123-4567',
  email: 'info@lecolonialsuites.com',
  website: 'www.lecolonialsuites.com',
  currency: 'INR',
  currencySymbol: '₹',
  taxRate: 18,
  logo: null,
  tariffs: [
    { id: 'tariff-1', name: 'Standard Room', rackRate: 2500, discountedRate: 2200 },
    { id: 'tariff-2', name: 'Deluxe Room', rackRate: 4500, discountedRate: 4000 },
    { id: 'tariff-3', name: 'Executive Suite', rackRate: 7500, discountedRate: 6500 },
    { id: 'tariff-4', name: 'Family Room', rackRate: 5500, discountedRate: 4800 }
  ]
};

export const defaultUsers = [
  { id: 'user-1', name: 'Admin User', email: 'admin@lecolonialsuites.com', role: 'admin', password: 'admin123' },
  { id: 'user-2', name: 'Receptionist', email: 'reception@lecolonialsuites.com', role: 'receptionist', password: 'reception123' }
];
