import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { roomTypes } from '../../data/mockData';
import { Badge } from '../common';
import { Bed, Users, Calendar } from 'lucide-react';
import { isArrivingToday } from '../../utils/dateUtils';
import styles from './RoomGrid.module.css';

export default function RoomGrid({ onRoomClick }) {
  const { rooms, reservations, guests } = useApp();
  const navigate = useNavigate();

  const roomData = useMemo(() => {
    return rooms.map(room => {
      const currentReservation = reservations.find(
        r => r.roomId === room.id && r.status === 'checked_in'
      );
      const arrivingReservation = reservations.find(
        r => r.roomId === room.id && (r.status === 'confirmed' || r.status === 'tentative') && isArrivingToday(r.checkIn)
      );
      
      const currentGuest = currentReservation 
        ? guests.find(g => g.id === currentReservation.guestId)
        : null;
      const arrivingGuest = arrivingReservation
        ? guests.find(g => g.id === arrivingReservation.guestId)
        : null;

      return {
        ...room,
        currentGuest,
        arrivingGuest,
        currentReservation,
        arrivingReservation
      };
    });
  }, [rooms, reservations, guests]);

  const getRoomDisplayStatus = (room) => {
    if (room.currentReservation) return 'occupied';
    if (room.arrivingReservation) return 'arriving';
    return room.status;
  };

  const getStatusClass = (room) => {
    const displayStatus = getRoomDisplayStatus(room);
    if (displayStatus === 'maintenance') return styles.maintenance;
    if (displayStatus === 'dirty' || displayStatus === 'cleaning') return styles.dirty;
    if (displayStatus === 'arriving') return styles.arriving;
    if (displayStatus === 'occupied') return styles.occupied;
    return styles.available;
  };

  const getStatusBadge = (status) => {
    const config = {
      available: { label: 'Available', variant: 'success' },
      occupied: { label: 'Occupied', variant: 'info' },
      arriving: { label: 'Arriving', variant: 'warning' },
      dirty: { label: 'Dirty', variant: 'warning' },
      cleaning: { label: 'Cleaning', variant: 'warning' },
      maintenance: { label: 'Maintenance', variant: 'danger' }
    };
    const { label, variant } = config[status] || { label: status, variant: 'default' };
    return <Badge variant={variant}>{label}</Badge>;
  };

  const getTypeLabel = (type) => {
    return roomTypes[type]?.name || type;
  };

  return (
    <div className={styles.grid}>
      {roomData.map((room) => {
        const displayStatus = getRoomDisplayStatus(room);
        const guest = room.currentGuest || room.arrivingGuest;
        
        return (
          <div
            key={room.id}
            className={`${styles.roomCard} ${getStatusClass(room)}`}
            onClick={() => onRoomClick?.(room)}
          >
            <div className={styles.roomHeader}>
              <span className={styles.roomNumber}>{room.number}</span>
              {getStatusBadge(displayStatus)}
            </div>
            
            <div className={styles.roomType}>
              <Bed size={14} />
              <span>{getTypeLabel(room.type)}</span>
            </div>

            {guest ? (
              <div className={styles.guestInfo}>
                <Users size={14} />
                <span>{guest.firstName} {guest.lastName}</span>
              </div>
            ) : (
              <div className={styles.noGuest}>
                <Calendar size={14} />
                <span>{displayStatus === 'arriving' ? 'Guest arriving' : 'No current guest'}</span>
              </div>
            )}

            <div className={styles.roomFooter}>
              <span className={styles.floor}>Floor {room.floor}</span>
              <span className={styles.capacity}>{room.capacity} pax</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
