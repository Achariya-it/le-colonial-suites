import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { Card, Button, Select, Badge, Modal } from '../components/common';
import { formatTime, getToday } from '../utils/dateUtils';
import { Coffee, Plus, Minus, ShoppingCart, Wine, Cookie } from 'lucide-react';
import styles from './Minibar.module.css';

export default function Minibar() {
  const { rooms, reservations, guests, minibarItems, minibarCharges, addMinibarCharge } = useApp();
  const { formatCurrency } = useSettings();
  const [selectedRoom, setSelectedRoom] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const occupiedRooms = useMemo(() => {
    return rooms.filter(r => r.status === 'occupied');
  }, [rooms]);

  const getRoomCharges = (roomId) => {
    return minibarCharges.filter(c => c.roomId === roomId);
  };

  const getRoomGuest = (roomId) => {
    const res = reservations.find(r => r.roomId === roomId && r.status === 'checked_in');
    if (res) {
      return guests.find(g => g.id === res.guestId);
    }
    return null;
  };

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'all') return minibarItems;
    return minibarItems.filter(item => item.category === selectedCategory);
  }, [minibarItems, selectedCategory]);

  const categoryIcons = {
    beverage: Coffee,
    snack: Cookie,
    alcohol: Wine
  };

  const handleAddCharge = (item) => {
    if (!selectedRoom) return;
    const room = rooms.find(r => r.id === selectedRoom);
    
    addMinibarCharge({
      id: `mc-${Date.now()}`,
      reservationId: reservations.find(r => r.roomId === selectedRoom)?.id,
      roomId: selectedRoom,
      roomNumber: room?.number,
      itemName: item.name,
      quantity: 1,
      unitPrice: item.price,
      amount: item.price,
      chargedAt: new Date().toISOString()
    });
  };

  const currentCharges = selectedRoom ? getRoomCharges(selectedRoom) : [];
  const currentGuest = selectedRoom ? getRoomGuest(selectedRoom) : null;
  const totalCharges = currentCharges.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Minibar</h2>
          <p className={styles.subtitle}>Manage room minibar charges</p>
        </div>
      </div>

      <div className={styles.layout}>
        <Card className={styles.selectionCard}>
          <h3>Select Room</h3>
          <Select
            options={[
              { value: '', label: 'Choose a room...' },
              ...occupiedRooms.map(r => ({ 
                value: r.id, 
                label: `Room ${r.number}` 
              }))
            ]}
            value={selectedRoom}
            onChange={(e) => setSelectedRoom(e.target.value)}
          />

          {selectedRoom && (
            <div className={styles.selectedRoomInfo}>
              <div className={styles.guestInfo}>
                <span className={styles.label}>Guest</span>
                <span className={styles.value}>
                  {currentGuest ? `${currentGuest.firstName} ${currentGuest.lastName}` : 'Unknown'}
                </span>
              </div>
              <div className={styles.chargesSummary}>
                <span className={styles.label}>Total Charges</span>
                <span className={styles.total}>{formatCurrency(totalCharges)}</span>
              </div>
            </div>
          )}
        </Card>

        <Card className={styles.chargesCard}>
          <h3>Current Charges</h3>
          {currentCharges.length > 0 ? (
            <div className={styles.chargesList}>
              {currentCharges.map((charge, index) => (
                <div key={index} className={styles.chargeItem}>
                  <div className={styles.chargeInfo}>
                    <span className={styles.itemName}>{charge.itemName}</span>
                    <span className={styles.chargeTime}>{formatTime(charge.chargedAt)}</span>
                  </div>
                  <span className={styles.chargeAmount}>{formatCurrency(charge.amount)}</span>
                </div>
              ))}
              <div className={styles.chargesTotal}>
                <span>Total</span>
                <span>{formatCurrency(totalCharges)}</span>
              </div>
            </div>
          ) : (
            <div className={styles.noCharges}>
              <ShoppingCart size={32} />
              <p>No charges for this room</p>
            </div>
          )}
        </Card>

        <Card className={styles.itemsCard}>
          <div className={styles.itemsHeader}>
            <h3>Items</h3>
            <div className={styles.categoryTabs}>
              <button 
                className={selectedCategory === 'all' ? styles.active : ''}
                onClick={() => setSelectedCategory('all')}
              >
                All
              </button>
              <button 
                className={selectedCategory === 'beverage' ? styles.active : ''}
                onClick={() => setSelectedCategory('beverage')}
              >
                <Coffee size={16} /> Beverages
              </button>
              <button 
                className={selectedCategory === 'snack' ? styles.active : ''}
                onClick={() => setSelectedCategory('snack')}
              >
                <Cookie size={16} /> Snacks
              </button>
              <button 
                className={selectedCategory === 'alcohol' ? styles.active : ''}
                onClick={() => setSelectedCategory('alcohol')}
              >
                <Wine size={16} /> Alcohol
              </button>
            </div>
          </div>

          <div className={styles.itemsGrid}>
            {filteredItems.map((item) => {
              const Icon = categoryIcons[item.category] || Coffee;
              return (
                <div key={item.id} className={styles.itemCard}>
                  <div className={styles.itemIcon}>
                    <Icon size={20} />
                  </div>
                  <div className={styles.itemInfo}>
                    <span className={styles.itemName}>{item.name}</span>
                    <span className={styles.itemPrice}>{formatCurrency(item.price)}</span>
                  </div>
                  <Button 
                    size="small" 
                    variant="secondary"
                    icon={Plus}
                    disabled={!selectedRoom}
                    onClick={() => handleAddCharge(item)}
                  >
                    Add
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
