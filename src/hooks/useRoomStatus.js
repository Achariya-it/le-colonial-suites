import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { roomTypes } from '../data/mockData';
import { isArrivingToday, isDepartingToday, getNights } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';

export function useRoomStatus(roomId) {
  const { rooms, reservations } = useApp();
  
  const room = useMemo(() => 
    rooms.find(r => r.id === roomId),
    [rooms, roomId]
  );
  
  const currentReservation = useMemo(() => 
    reservations.find(r => r.roomId === roomId && r.status === 'checked_in'),
    [reservations, roomId]
  );
  
  const upcomingReservation = useMemo(() => 
    reservations
      .filter(r => r.roomId === roomId && r.status === 'confirmed' && isArrivingToday(r.checkIn))
      .sort((a, b) => new Date(a.checkIn) - new Date(b.checkIn))[0],
    [reservations, roomId]
  );
  
  const checkoutTodayReservation = useMemo(() => 
    reservations
      .filter(r => r.roomId === roomId && r.status === 'checked_in' && isDepartingToday(r.checkOut))
      .sort((a, b) => new Date(a.checkOut) - new Date(b.checkOut))[0],
    [reservations, roomId]
  );
  
  const status = useMemo(() => {
    if (room?.status === 'maintenance') return 'maintenance';
    if (room?.status === 'dirty' || room?.status === 'cleaning') return 'dirty';
    if (checkoutTodayReservation) return 'checkout';
    if (upcomingReservation) return 'reserved';
    if (currentReservation) return 'occupied';
    return 'available';
  }, [room, currentReservation, upcomingReservation, checkoutTodayReservation]);
  
  const statusLabel = useMemo(() => {
    const labels = {
      available: 'Available',
      occupied: 'Occupied',
      dirty: 'Needs Cleaning',
      checkout: 'Check-out Today',
      reserved: 'Arriving Today',
      maintenance: 'Maintenance'
    };
    return labels[status];
  }, [status]);
  
  return {
    room,
    status,
    statusLabel,
    currentReservation,
    upcomingReservation,
    checkoutTodayReservation
  };
}

export function useDashboardStats() {
  const { rooms, reservations, guests } = useApp();
  
  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    
    const totalRooms = rooms.length;
    const availableRooms = rooms.filter(r => r.status === 'available').length;
    const occupiedRooms = reservations.filter(r => r.status === 'checked_in').length;
    const dirtyRooms = rooms.filter(r => r.status === 'dirty').length;
    const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;
    
    const arrivals = reservations.filter(r => 
      (r.status === 'confirmed' || r.status === 'checked_in') && isArrivingToday(r.checkIn)
    ).length;
    
    const departures = reservations.filter(r => 
      r.status === 'checked_in' && isDepartingToday(r.checkOut)
    ).length;
    
    const occupancyRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;
    
    const pendingPayments = reservations
      .filter(r => r.status === 'checked_in' && r.paidAmount < r.totalAmount)
      .reduce((sum, r) => sum + (r.totalAmount - r.paidAmount), 0);
    
    const totalRevenue = reservations
      .filter(r => r.status === 'checked_out')
      .reduce((sum, r) => sum + r.totalAmount, 0);
    
    return {
      totalRooms,
      availableRooms,
      occupiedRooms,
      dirtyRooms,
      maintenanceRooms,
      arrivals,
      departures,
      occupancyRate: Math.round(occupancyRate),
      pendingPayments,
      totalRevenue,
      totalGuests: guests.length
    };
  }, [rooms, reservations, guests]);
  
  return stats;
}

export function useGuestReservations(guestId) {
  const { reservations } = useApp();
  
  return useMemo(() => 
    reservations
      .filter(r => r.guestId === guestId)
      .sort((a, b) => new Date(b.checkIn) - new Date(a.checkIn)),
    [reservations, guestId]
  );
}

export function useRoomCalculation(roomType, nights) {
  return useMemo(() => {
    const typeInfo = roomTypes[roomType];
    if (!typeInfo) return null;
    
    const roomRate = typeInfo.rate;
    const subtotal = roomRate * nights;
    const taxRate = 0.12;
    const tax = subtotal * taxRate;
    const total = subtotal + tax;
    
    return {
      roomRate,
      nights,
      subtotal,
      taxRate,
      tax,
      total
    };
  }, [roomType, nights]);
}

export default useRoomStatus;
