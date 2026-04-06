import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { Card, Button, Select, Badge, Modal, Input } from '../components/common';
import { Plus, Bed, Car, Utensils, Heart, Shirt, ArrowRight, X } from 'lucide-react';
import styles from './Extras.module.css';

export default function Extras() {
  const { rooms, reservations, guests, extraServices, addExtraCharge } = useApp();
  const { formatCurrency } = useSettings();
  const [selectedRoom, setSelectedRoom] = useState('');
  const [selectedExtra, setSelectedExtra] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customService, setCustomService] = useState({ name: '', price: '', description: '', perNight: false });

  const occupiedRooms = useMemo(() => {
    return rooms.filter(r => r.status === 'occupied');
  }, [rooms]);

  const getRoomGuest = (roomId) => {
    const res = reservations.find(r => r.roomId === roomId && r.status === 'checked_in');
    if (res) {
      return guests.find(g => g.id === res.guestId);
    }
    return null;
  };

  const categoryIcons = {
    accommodation: Bed,
    transport: Car,
    dining: Utensils,
    wellness: Heart,
    laundry: Shirt
  };

  const handleAddExtra = () => {
    if (!selectedRoom || !selectedExtra) return;
    const room = rooms.find(r => r.id === selectedRoom);
    
    addExtraCharge({
      id: `ec-${Date.now()}`,
      reservationId: reservations.find(r => r.roomId === selectedRoom)?.id,
      roomId: selectedRoom,
      roomNumber: room?.number,
      name: selectedExtra.name,
      quantity: quantity,
      unitPrice: selectedExtra.price,
      amount: selectedExtra.price * quantity,
      date: new Date().toISOString()
    });
    
    setSelectedExtra(null);
    setQuantity(1);
  };

  const handleAddCustomService = () => {
    if (!customService.name.trim()) return;
    
    const newService = {
      id: `custom-${Date.now()}`,
      name: customService.name.trim(),
      price: parseFloat(customService.price) || 0,
      description: customService.description.trim() || 'Custom service',
      perNight: customService.perNight,
      category: 'custom'
    };
    
    extraServices.push(newService);
    setShowCustomModal(false);
    setCustomService({ name: '', price: '', description: '', perNight: false });
    setSelectedExtra(newService);
  };

  const currentGuest = selectedRoom ? getRoomGuest(selectedRoom) : null;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Extra Services</h2>
          <p className={styles.subtitle}>Add additional services to guest folios</p>
        </div>
        <Button variant="secondary" icon={Plus} onClick={() => setShowCustomModal(true)}>
          Custom Service
        </Button>
      </div>

      <div className={styles.layout}>
        <Card className={styles.formCard}>
          <h3>Add Service</h3>
          
          <Select
            label="Room"
            options={[
              { value: '', label: 'Select room...' },
              ...occupiedRooms.map(r => ({ 
                value: r.id, 
                label: `Room ${r.number}` 
              }))
            ]}
            value={selectedRoom}
            onChange={(e) => setSelectedRoom(e.target.value)}
          />

          {selectedRoom && currentGuest && (
            <div className={styles.guestNotice}>
              <span>Adding for: </span>
              <strong>{currentGuest.firstName} {currentGuest.lastName}</strong>
            </div>
          )}

          <div className={styles.servicesGrid}>
            {extraServices.map((service) => {
              const Icon = categoryIcons[service.category] || Plus;
              const isSelected = selectedExtra?.id === service.id;
              
              return (
                <div 
                  key={service.id} 
                  className={`${styles.serviceCard} ${isSelected ? styles.selected : ''} ${service.category === 'custom' ? styles.customService : ''}`}
                  onClick={() => setSelectedExtra(service)}
                >
                  <div className={styles.serviceIcon}>
                    <Icon size={20} />
                  </div>
                  <div className={styles.serviceInfo}>
                    <span className={styles.serviceName}>
                      {service.name}
                      {service.category === 'custom' && <span className={styles.customBadge}>Custom</span>}
                    </span>
                    <span className={styles.servicePrice}>
                      {service.price > 0 ? formatCurrency(service.price) : 'Free'}
                      {service.perNight && ' /night'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedExtra && (
            <div className={styles.addSection}>
              <div className={styles.quantitySection}>
                <label>Quantity</label>
                <div className={styles.quantityControls}>
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)}>+</button>
                </div>
              </div>
              <div className={styles.totalSection}>
                <span>Total</span>
                <span className={styles.totalAmount}>
                  {formatCurrency(selectedExtra.price * quantity)}
                </span>
              </div>
              <Button 
                variant="primary" 
                icon={ArrowRight}
                iconPosition="right"
                fullWidth
                disabled={!selectedRoom}
                onClick={handleAddExtra}
              >
                Add to Folio
              </Button>
            </div>
          )}
        </Card>

        <Card className={styles.infoCard}>
          <h3>Service Information</h3>
          <div className={styles.infoList}>
            {extraServices.map((service) => (
              <div key={service.id} className={`${styles.infoItem} ${service.category === 'custom' ? styles.customInfoItem : ''}`}>
                <div>
                  <span className={styles.infoName}>
                    {service.name}
                    {service.category === 'custom' && <span className={styles.customBadge}>Custom</span>}
                  </span>
                  <span className={styles.infoDesc}>{service.description}</span>
                </div>
                <span className={styles.infoPrice}>
                  {service.price > 0 ? formatCurrency(service.price) : 'Complimentary'}
                  {service.perNight && ' /night'}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal
        isOpen={showCustomModal}
        onClose={() => setShowCustomModal(false)}
        title="Create Custom Service"
        size="medium"
      >
        <div className={styles.customForm}>
          <Input
            label="Service Name *"
            value={customService.name}
            onChange={(e) => setCustomService({ ...customService, name: e.target.value })}
            placeholder="e.g., Extra Towels, Late Checkout"
          />
          
          <Input
            label="Price (₹)"
            type="number"
            min="0"
            value={customService.price}
            onChange={(e) => setCustomService({ ...customService, price: e.target.value })}
            placeholder="Enter amount"
          />
          
          <Input
            label="Description"
            value={customService.description}
            onChange={(e) => setCustomService({ ...customService, description: e.target.value })}
            placeholder="Brief description of the service"
          />
          
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={customService.perNight}
              onChange={(e) => setCustomService({ ...customService, perNight: e.target.checked })}
            />
            <span>Charge per night</span>
          </label>

          <div className={styles.customFormActions}>
            <Button variant="ghost" onClick={() => setShowCustomModal(false)}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              icon={Plus}
              onClick={handleAddCustomService}
              disabled={!customService.name.trim()}
            >
              Add Service
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
