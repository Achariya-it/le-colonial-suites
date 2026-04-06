import React, { createContext, useContext, useReducer, useEffect, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useSettings } from './SettingsContext';
import { 
  generateGuests, 
  generateReservations, 
  generateMinibarCharges,
  minibarItems,
  extraServices,
  generateActivityLog,
  generateRevenueData
} from '../data/mockData';
import { generateId } from '../utils/formatters';
import { getToday } from '../utils/dateUtils';

const AppContext = createContext(null);

const initialGuests = generateGuests();
const initialMinibarCharges = [];
const initialActivityLog = generateActivityLog();
const initialRevenueData = generateRevenueData();

const initialState = {
  guests: initialGuests,
  reservations: [],
  minibarCharges: initialMinibarCharges,
  extraCharges: [],
  invoices: [],
  activityLog: initialActivityLog,
  revenueData: initialRevenueData,
  minibarItems: minibarItems,
  extraServices: extraServices
};

function appReducer(state, action) {
  switch (action.type) {
    case 'LOAD_STATE':
      return { ...state, ...action.payload };
    
    case 'ADD_GUEST':
      return { ...state, guests: [...state.guests, action.payload] };
    
    case 'UPDATE_GUEST':
      return {
        ...state,
        guests: state.guests.map(g => g.id === action.payload.id ? { ...g, ...action.payload } : g)
      };
    
    case 'ADD_RESERVATION':
      return { ...state, reservations: [...state.reservations, action.payload] };
    
    case 'UPDATE_RESERVATION':
      return {
        ...state,
        reservations: state.reservations.map(r => 
          r.id === action.payload.id ? { ...r, ...action.payload } : r
        )
      };
    
    case 'CHECK_IN':
      const discountInfo = action.payload.discountInfo || {};
      return {
        ...state,
        reservations: state.reservations.map(r => 
          r.id === action.payload.reservationId 
            ? { 
                ...r, 
                status: 'checked_in', 
                roomId: action.payload.roomId,
                discountPercent: discountInfo.discountPercent || 0,
                discountAmount: discountInfo.discountAmount || 0,
                finalAmount: discountInfo.finalAmount || r.totalAmount
              } 
            : r
        ),
        activityLog: [
          {
            id: generateId('act'),
            type: 'check_in',
            message: `${action.payload.guestName} checked into Room ${action.payload.roomNumber}${discountInfo.discountPercent ? ` (${discountInfo.discountPercent}% discount)` : ''}`,
            time: new Date().toISOString()
          },
          ...state.activityLog
        ]
      };
    
    case 'CHECK_OUT':
      return {
        ...state,
        reservations: state.reservations.map(r => 
          r.id === action.payload.reservationId 
            ? { ...r, status: 'checked_out' } 
            : r
        ),
        activityLog: [
          {
            id: generateId('act'),
            type: 'checkout',
            message: `${action.payload.guestName} checked out from Room ${action.payload.roomNumber}`,
            time: new Date().toISOString()
          },
          ...state.activityLog
        ]
      };
    
    case 'ADD_MINIBAR_CHARGE':
      return {
        ...state,
        minibarCharges: [...state.minibarCharges, action.payload],
        activityLog: [
          {
            id: generateId('act'),
            type: 'minibar',
            message: `Minibar charge added to Room ${action.payload.roomNumber}: ${action.payload.itemName}`,
            time: new Date().toISOString()
          },
          ...state.activityLog
        ]
      };
    
    case 'ADD_EXTRA_CHARGE':
      return {
        ...state,
        extraCharges: [...state.extraCharges, action.payload],
        activityLog: [
          {
            id: generateId('act'),
            type: 'extra',
            message: `Extra service added: ${action.payload.name} for Room ${action.payload.roomNumber}`,
            time: new Date().toISOString()
          },
          ...state.activityLog
        ]
      };
    
    case 'ADD_PAYMENT':
      const reservation = state.reservations.find(r => r.id === action.payload.reservationId);
      if (!reservation) return state;
      
      const newPaidAmount = reservation.paidAmount + action.payload.amount;
      
      return {
        ...state,
        reservations: state.reservations.map(r => 
          r.id === action.payload.reservationId 
            ? { ...r, paidAmount: newPaidAmount } 
            : r
        ),
        activityLog: [
          {
            id: generateId('act'),
            type: 'payment',
            message: `Payment of ${action.payload.formattedAmount} received`,
            time: new Date().toISOString()
          },
          ...state.activityLog
        ]
      };
    
    case 'CANCEL_RESERVATION':
      return {
        ...state,
        reservations: state.reservations.map(r => 
          r.id === action.payload.reservationId 
            ? { ...r, status: 'cancelled' } 
            : r
        ),
        activityLog: [
          {
            id: generateId('act'),
            type: 'cancel',
            message: `Reservation cancelled`,
            time: new Date().toISOString()
          },
          ...state.activityLog
        ]
      };
    
    case 'ADD_INVOICE':
      return { ...state, invoices: [...state.invoices, action.payload] };
    
    case 'UPDATE_INVOICE':
      return {
        ...state,
        invoices: state.invoices.map(i => 
          i.id === action.payload.id ? { ...i, ...action.payload } : i
        )
      };
    
    case 'ADD_ACTIVITY':
      return {
        ...state,
        activityLog: [action.payload, ...state.activityLog].slice(0, 50)
      };
    
    case 'SET_RESERVATIONS':
      return { ...state, reservations: action.payload };
    
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const { rooms } = useSettings();
  const [savedState, setSavedState] = useLocalStorage('stayease-state', null);
  
  const initialReservations = useMemo(() => {
    if (savedState?.reservations) return savedState.reservations;
    return generateReservations(initialGuests, rooms);
  }, []);
  
  const [state, dispatch] = useReducer(appReducer, {
    ...initialState,
    reservations: initialReservations
  });

  useEffect(() => {
    setSavedState({
      guests: state.guests,
      reservations: state.reservations,
      minibarCharges: state.minibarCharges,
      extraCharges: state.extraCharges
    });
  }, [state.guests, state.reservations, state.minibarCharges, state.extraCharges]);

  const actions = useMemo(() => ({
    updateRoomStatus: (roomId, status) => {
      // This is handled by SettingsContext
    },
    
    checkIn: (reservationId, roomId, guestName, roomNumber, discountInfo = {}) => {
      dispatch({ 
        type: 'CHECK_IN', 
        payload: { reservationId, roomId, guestName, roomNumber, discountInfo } 
      });
    },
    
    checkOut: (reservationId, roomId, guestName, roomNumber) => {
      dispatch({ 
        type: 'CHECK_OUT', 
        payload: { reservationId, roomId, guestName, roomNumber } 
      });
    },
    
    addMinibarCharge: (charge) => {
      dispatch({ type: 'ADD_MINIBAR_CHARGE', payload: charge });
    },
    
    addExtraCharge: (charge) => {
      dispatch({ type: 'ADD_EXTRA_CHARGE', payload: charge });
    },
    
    addPayment: (reservationId, amount, formattedAmount) => {
      dispatch({ 
        type: 'ADD_PAYMENT', 
        payload: { reservationId, amount, formattedAmount } 
      });
    },
    
    addReservation: (reservation) => {
      const newReservation = {
        ...reservation,
        id: generateId('res'),
        createdAt: getToday(),
        status: 'confirmed',
        paidAmount: 0
      };
      dispatch({ type: 'ADD_RESERVATION', payload: newReservation });
      return newReservation;
    },
    
    updateReservation: (reservation) => {
      dispatch({ type: 'UPDATE_RESERVATION', payload: reservation });
    },
    
    cancelReservation: (reservationId) => {
      dispatch({ type: 'CANCEL_RESERVATION', payload: { reservationId } });
    },
    
    addGuest: (guest) => {
      const newGuest = {
        ...guest,
        id: generateId('guest'),
        createdAt: getToday(),
        isVIP: false,
        isBlacklisted: false
      };
      dispatch({ type: 'ADD_GUEST', payload: newGuest });
      return newGuest;
    },
    
    updateGuest: (guest) => {
      dispatch({ type: 'UPDATE_GUEST', payload: guest });
    },
    
    addInvoice: (invoice) => {
      const newInvoice = {
        ...invoice,
        id: generateId('inv'),
        createdAt: new Date().toISOString(),
        status: 'pending'
      };
      dispatch({ type: 'ADD_INVOICE', payload: newInvoice });
      return newInvoice;
    }
  }), []);

  const value = useMemo(() => ({
    ...state,
    rooms, // Get rooms from SettingsContext
    ...actions
  }), [state, rooms, actions]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;
