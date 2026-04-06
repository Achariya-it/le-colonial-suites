import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { Card, Button, Select, Badge, Modal } from '../components/common';
import { RoomStatusBadge } from '../components/common/Badge';
import { formatRoomType } from '../utils/formatters';
import { roomTypes } from '../data/mockData';
import { Bed, Users, DollarSign, Wrench, Check, X, RefreshCw } from 'lucide-react';
import styles from './Rooms.module.css';

export default function Rooms() {
  const { formatCurrency } = useSettings();
  const { rooms, reservations, guests, updateRoomStatus } = useApp();
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRoom, setSelectedRoom] = useState(null);

  const filteredRooms = useMemo(() => {
    return rooms.filter(r => {
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      return true;
    });
  }, [rooms, typeFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: rooms.length,
    available: rooms.filter(r => r.status === 'available').length,
    occupied: rooms.filter(r => r.status === 'occupied').length,
    dirty: rooms.filter(r => r.status === 'dirty').length,
    maintenance: rooms.filter(r => r.status === 'maintenance').length
  }), [rooms]);

  const getRoomGuest = (roomId) => {
    const res = reservations.find(r => r.roomId === roomId && r.status === 'checked_in');
    if (res) {
      return guests.find(g => g.id === res.guestId);
    }
    return null;
  };

  const handleStatusChange = (roomId, newStatus) => {
    updateRoomStatus(roomId, newStatus);
  };

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'available', label: 'Available' },
    { value: 'occupied', label: 'Occupied' },
    { value: 'dirty', label: 'Needs Cleaning' },
    { value: 'cleaning', label: 'Cleaning' },
    { value: 'maintenance', label: 'Maintenance' }
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Room Management</h2>
          <p className={styles.subtitle}>{stats.total} rooms</p>
        </div>
      </div>

      <div className={styles.statsRow}>
        <div className={`${styles.statCard} ${styles.available}`}>
          <Check size={20} />
          <div>
            <span className={styles.statValue}>{stats.available}</span>
            <span className={styles.statLabel}>Available</span>
          </div>
        </div>
        <div className={`${styles.statCard} ${styles.occupied}`}>
          <Users size={20} />
          <div>
            <span className={styles.statValue}>{stats.occupied}</span>
            <span className={styles.statLabel}>Occupied</span>
          </div>
        </div>
        <div className={`${styles.statCard} ${styles.dirty}`}>
          <RefreshCw size={20} />
          <div>
            <span className={styles.statValue}>{stats.dirty}</span>
            <span className={styles.statLabel}>Needs Cleaning</span>
          </div>
        </div>
        <div className={`${styles.statCard} ${styles.maintenance}`}>
          <Wrench size={20} />
          <div>
            <span className={styles.statValue}>{stats.maintenance}</span>
            <span className={styles.statLabel}>Maintenance</span>
          </div>
        </div>
      </div>

      <Card>
        <div className={styles.filters}>
          <Select
            options={[
              { value: 'all', label: 'All Types' },
              ...Object.entries(roomTypes).map(([key, val]) => ({ value: key, label: val.name }))
            ]}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          />
          <Select
            options={statusOptions}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          />
        </div>

        <div className={styles.roomGrid}>
          {filteredRooms.map((room) => {
            const guest = getRoomGuest(room.id);
            const nextStatus = {
              available: 'dirty',
              dirty: 'cleaning',
              cleaning: 'available',
              occupied: 'dirty',
              maintenance: 'available'
            };
            
            return (
              <div 
                key={room.id} 
                className={`${styles.roomCard} ${styles[room.status]}`}
                onClick={() => setSelectedRoom(room)}
              >
                <div className={styles.roomHeader}>
                  <span className={styles.roomNumber}>{room.number}</span>
                  <RoomStatusBadge status={room.status} />
                </div>
                
                <div className={styles.roomType}>
                  <Bed size={14} />
                  <span>{formatRoomType(room.type)}</span>
                </div>

                {guest ? (
                  <div className={styles.guestInfo}>
                    <span>{guest.firstName} {guest.lastName}</span>
                  </div>
                ) : (
                  <div className={styles.noGuest}>Vacant</div>
                )}

                <div className={styles.roomFooter}>
                  <span className={styles.rate}>{formatCurrency(room.rate)}/night</span>
                  <span className={styles.capacity}>{room.capacity} pax</span>
                </div>

                <div className={styles.quickActions}>
                  <button 
                    className={styles.quickBtn}
                    onClick={(e) => { e.stopPropagation(); handleStatusChange(room.id, nextStatus[room.status] || 'available'); }}
                    title={`Mark as ${nextStatus[room.status] || 'available'}`}
                  >
                    {nextStatus[room.status] === 'cleaning' ? <RefreshCw size={14} /> : 
                     nextStatus[room.status] === 'available' ? <Check size={14} /> :
                     <RefreshCw size={14} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Modal
        isOpen={!!selectedRoom}
        onClose={() => setSelectedRoom(null)}
        title={`Room ${selectedRoom?.number}`}
        subtitle={selectedRoom ? formatRoomType(selectedRoom.type) : ''}
        size="medium"
      >
        {selectedRoom && (
          <RoomDetails 
            room={selectedRoom} 
            guest={getRoomGuest(selectedRoom.id)}
            onStatusChange={(status) => {
              handleStatusChange(selectedRoom.id, status);
              setSelectedRoom({ ...selectedRoom, status });
            }}
          />
        )}
      </Modal>
    </div>
  );
}

function RoomDetails({ room, guest, onStatusChange }) {
  const statusActions = {
    available: [
      { status: 'dirty', label: 'Mark Dirty', icon: X },
      { status: 'maintenance', label: 'Maintenance', icon: Wrench }
    ],
    dirty: [
      { status: 'cleaning', label: 'Start Cleaning', icon: RefreshCw },
      { status: 'maintenance', label: 'Maintenance', icon: Wrench }
    ],
    cleaning: [
      { status: 'available', label: 'Mark Clean', icon: Check }
    ],
    occupied: [
      { status: 'dirty', label: 'Mark Dirty', icon: X }
    ],
    maintenance: [
      { status: 'available', label: 'Mark Available', icon: Check }
    ]
  };

  const actions = statusActions[room.status] || [];

  return (
    <div className={styles.details}>
      <div className={styles.detailsStatus}>
        <RoomStatusBadge status={room.status} />
        <span className={styles.detailsRate}>{formatCurrency(room.rate)} / night</span>
      </div>

      <div className={styles.detailsGrid}>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Floor</span>
          <span className={styles.detailValue}>{room.floor}</span>
        </div>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Capacity</span>
          <span className={styles.detailValue}>{room.capacity} guests</span>
        </div>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Type</span>
          <span className={styles.detailValue}>{formatRoomType(room.type)}</span>
        </div>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Current Rate</span>
          <span className={styles.detailValue}>{formatCurrency(room.rate)}</span>
        </div>
      </div>

      <div className={styles.amenities}>
        <h4>Amenities</h4>
        <div className={styles.amenitiesList}>
          {room.amenities?.map((amenity, i) => (
            <Badge key={i} variant="default" size="small">{amenity}</Badge>
          ))}
        </div>
      </div>

      {guest && (
        <div className={styles.guestSection}>
          <h4>Current Guest</h4>
          <div className={styles.guestCard}>
            <div className={styles.guestAvatar}>
              {guest.firstName[0]}{guest.lastName[0]}
            </div>
            <div>
              <span className={styles.guestName}>{guest.firstName} {guest.lastName}</span>
              <span className={styles.guestContact}>{guest.phone}</span>
            </div>
          </div>
        </div>
      )}

      <div className={styles.statusActions}>
        <h4>Change Status</h4>
        <div className={styles.actionButtons}>
          {actions.map((action) => (
            <Button 
              key={action.status}
              variant="secondary" 
              icon={action.icon}
              onClick={() => onStatusChange(action.status)}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
