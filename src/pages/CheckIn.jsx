import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { Card, Button, Input, Select, Modal, Badge, Table } from '../components/common';
import { formatGuestName } from '../utils/formatters';
import { formatDate, getNights, getToday } from '../utils/dateUtils';
import { roomTypes } from '../data/mockData';
import { Search, UserCheck, CreditCard, FileText, Coffee, Bed, ChevronRight, Check, DollarSign } from 'lucide-react';
import styles from './CheckIn.module.css';

export default function CheckIn() {
  const { reservations, guests, rooms, checkIn, minibarItems } = useApp();
  const { formatCurrency } = useSettings();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);

  const pendingArrivals = useMemo(() => {
    const today = getToday();
    return reservations.filter(r => 
      (r.status === 'confirmed' || r.status === 'tentative') && 
      (r.checkIn === today || new Date(r.checkIn) <= new Date(today))
    );
  }, [reservations]);

  const filteredArrivals = useMemo(() => {
    if (!searchQuery) return pendingArrivals;
    return pendingArrivals.filter(r => {
      const guest = guests.find(g => g.id === r.guestId);
      if (!guest) return false;
      const name = `${guest.firstName} ${guest.lastName}`.toLowerCase();
      return name.includes(searchQuery.toLowerCase());
    });
  }, [pendingArrivals, guests, searchQuery]);

  const handleSelectReservation = (reservation) => {
    setSelectedReservation(reservation);
    setCurrentStep(1);
  };

  const handleCheckIn = (discountInfo = {}) => {
    if (!selectedReservation) return;
    
    const guest = guests.find(g => g.id === selectedReservation.guestId);
    const room = rooms.find(r => r.id === selectedReservation.roomId);
    
    checkIn(
      selectedReservation.id,
      selectedReservation.roomId,
      guest ? formatGuestName(guest) : 'Guest',
      room?.number || '',
      discountInfo
    );
    
    setShowSuccess(true);
  };

  const columns = [
    {
      key: 'guest',
      title: 'Guest',
      render: (_, row) => {
        const guest = guests.find(g => g.id === row.guestId);
        const room = rooms.find(r => r.id === row.roomId);
        return (
          <div className={styles.guestCell}>
            <span className={styles.guestName}>
              {guest ? formatGuestName(guest) : 'Unknown'}
            </span>
            <span className={styles.roomInfo}>
              Room {room?.number || 'N/A'} • {roomTypes[room?.type]?.name}
            </span>
          </div>
        );
      }
    },
    {
      key: 'dates',
      title: 'Stay',
      render: (_, row) => (
        <div className={styles.datesCell}>
          <span>{formatDate(row.checkIn)} - {formatDate(row.checkOut)}</span>
          <span className={styles.nights}>{getNights(row.checkIn, row.checkOut)} nights</span>
        </div>
      )
    },
    {
      key: 'balance',
      title: 'Balance',
      align: 'right',
      render: (_, row) => {
        const balance = row.totalAmount - row.paidAmount;
        return (
          <span className={balance > 0 ? styles.pending : styles.paid}>
            {formatCurrency(balance)}
          </span>
        );
      }
    },
    {
      key: 'actions',
      title: '',
      align: 'right',
      render: (_, row) => (
        <Button 
          size="small" 
          variant="primary" 
          icon={ChevronRight}
          iconPosition="right"
          onClick={() => handleSelectReservation(row)}
        >
          Check In
        </Button>
      )
    }
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Check-In</h2>
          <p className={styles.subtitle}>{pendingArrivals.length} guests expected to arrive</p>
        </div>
      </div>

      <div className={styles.content}>
        <Card className={styles.arrivalsCard}>
          <div className={styles.cardHeader}>
            <h3>Pending Arrivals</h3>
            <div className={styles.searchWrapper}>
              <Search size={18} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search guest..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </div>
          <Table 
            columns={columns} 
            data={filteredArrivals} 
            emptyMessage="No pending arrivals"
          />
        </Card>
      </div>

      <Modal
        isOpen={!!selectedReservation && !showSuccess}
        onClose={() => { setSelectedReservation(null); setCurrentStep(1); }}
        title="Guest Check-In"
        subtitle={selectedReservation && guests.find(g => g.id === selectedReservation.guestId) ? 
          formatGuestName(guests.find(g => g.id === selectedReservation.guestId)) : ''}
        size="large"
      >
        {selectedReservation && (
          <CheckInFlow 
            reservation={selectedReservation}
            guest={guests.find(g => g.id === selectedReservation.guestId)}
            room={rooms.find(r => r.id === selectedReservation.roomId)}
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
            onComplete={handleCheckIn}
            minibarItems={minibarItems}
          />
        )}
      </Modal>

      <Modal
        isOpen={showSuccess}
        onClose={() => { setShowSuccess(false); setSelectedReservation(null); }}
        title="Check-In Complete"
        size="small"
      >
        <div className={styles.success}>
          <div className={styles.successIcon}>
            <Check size={32} />
          </div>
          <h3>Welcome!</h3>
          <p>Guest has been successfully checked in.</p>
          <div className={styles.successActions}>
            <Button variant="primary" onClick={() => { setShowSuccess(false); setSelectedReservation(null); }}>
              Done
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function CheckInFlow({ reservation, guest, room, currentStep, setCurrentStep, onComplete, minibarItems }) {
  const { settings, formatCurrency } = useSettings();
  const [idType, setIdType] = useState(guest?.idType || 'Passport');
  const [idNumber, setIdNumber] = useState(guest?.idNumber || '');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [discountPercent, setDiscountPercent] = useState(0);

  const steps = [
    { id: 1, title: 'Review Details', icon: UserCheck },
    { id: 2, title: 'ID Verification', icon: FileText },
    { id: 3, title: 'Discount', icon: DollarSign },
    { id: 4, title: 'Payment', icon: CreditCard },
    { id: 5, title: 'Confirm', icon: Check }
  ];

  const nights = getNights(reservation.checkIn, reservation.checkOut);
  const tariff = (settings?.tariffs || []).find(t => t.name.toLowerCase().includes(room?.type)) || { rackRate: room?.rate || 2500, discountedRate: room?.rate || 2500 };
  const baseAmount = (tariff.discountedRate * nights) * 1.12;
  const discountAmount = baseAmount * (discountPercent / 100);
  const finalAmount = baseAmount - discountAmount;
  const balance = finalAmount - reservation.paidAmount;

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className={styles.stepContent}>
            <div className={styles.guestDetails}>
              <div className={styles.detailRow}>
                <span className={styles.label}>Room</span>
                <span className={styles.value}>
                  {room?.number} - {roomTypes[room?.type]?.name}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Check-in</span>
                <span className={styles.value}>{formatDate(reservation.checkIn)}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Check-out</span>
                <span className={styles.value}>{formatDate(reservation.checkOut)}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Guests</span>
                <span className={styles.value}>
                  {reservation.adults} Adults{reservation.children > 0 ? `, ${reservation.children} Children` : ''}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Nights</span>
                <span className={styles.value}>{getNights(reservation.checkIn, reservation.checkOut)}</span>
              </div>
            </div>
            <div className={styles.stepActions}>
              <Button variant="primary" icon={ChevronRight} iconPosition="right" onClick={() => setCurrentStep(2)}>
                Continue to ID Verification
              </Button>
            </div>
          </div>
        );
      case 2:
        return (
          <div className={styles.stepContent}>
            <div className={styles.formGrid}>
              <Select
                label="ID Type"
                options={[
                  { value: 'Passport', label: 'Passport' },
                  { value: 'Driver License', label: "Driver's License" },
                  { value: 'National ID', label: 'National ID' }
                ]}
                value={idType}
                onChange={(e) => setIdType(e.target.value)}
              />
              <Input
                label="ID Number"
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
              />
            </div>
            <div className={styles.stepActions}>
              <Button variant="ghost" onClick={() => setCurrentStep(1)}>Back</Button>
              <Button variant="primary" icon={ChevronRight} iconPosition="right" onClick={() => setCurrentStep(3)}>
                Continue to Discount
              </Button>
            </div>
          </div>
        );
      case 3:
        return (
          <div className={styles.stepContent}>
            <div className={styles.discountSection}>
              <div className={styles.tariffInfo}>
                <h4>Tariff Details</h4>
                <div className={styles.tariffRow}>
                  <span>Room Type</span>
                  <span>{roomTypes[room?.type]?.name}</span>
                </div>
                <div className={styles.tariffRow}>
                  <span>Nights</span>
                  <span>{nights}</span>
                </div>
                <div className={styles.tariffRow}>
                  <span>Rack Rate</span>
                  <span>{formatCurrency(tariff.rackRate)}/night</span>
                </div>
                <div className={styles.tariffRow}>
                  <span>Discounted Rate</span>
                  <span>{formatCurrency(tariff.discountedRate)}/night</span>
                </div>
              </div>
              
              <div className={styles.discountOptions}>
                <h4>Apply Discount</h4>
                <div className={styles.discountButtons}>
                  {[0, 5, 10, 15, 20, 25, 30].map((percent) => (
                    <button
                      key={percent}
                      className={`${styles.discountBtn} ${discountPercent === percent ? styles.active : ''}`}
                      onClick={() => setDiscountPercent(percent)}
                    >
                      {percent === 0 ? 'No Discount' : `${percent}% OFF`}
                    </button>
                  ))}
                </div>
                <div className={styles.customDiscount}>
                  <label>Custom Discount %</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(Math.min(50, parseInt(e.target.value) || 0))}
                    className={styles.discountInput}
                  />
                </div>
              </div>
              
              <div className={styles.rateCalculation}>
                <div className={styles.calcRow}>
                  <span>Base Amount ({tariff.discountedRate} x {nights} nights)</span>
                  <span>{formatCurrency(tariff.discountedRate * nights)}</span>
                </div>
                <div className={styles.calcRow}>
                  <span>Tax (12%)</span>
                  <span>{formatCurrency(baseAmount - (tariff.discountedRate * nights))}</span>
                </div>
                {discountPercent > 0 && (
                  <div className={`${styles.calcRow} ${styles.discountRow}`}>
                    <span>Discount ({discountPercent}%)</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className={`${styles.calcRow} ${styles.totalRow}`}>
                  <span>Final Amount</span>
                  <span>{formatCurrency(finalAmount)}</span>
                </div>
              </div>
            </div>
            <div className={styles.stepActions}>
              <Button variant="ghost" onClick={() => setCurrentStep(2)}>Back</Button>
              <Button variant="primary" icon={ChevronRight} iconPosition="right" onClick={() => setCurrentStep(4)}>
                Continue to Payment
              </Button>
            </div>
          </div>
        );
      case 4:
        return (
          <div className={styles.stepContent}>
            <div className={styles.paymentSection}>
              <div className={styles.balanceInfo}>
                <span>Total Amount</span>
                <span className={styles.balanceAmount}>{formatCurrency(finalAmount)}</span>
              </div>
              {discountPercent > 0 && (
                <div className={styles.discountApplied}>
                  <span>Discount Applied: {discountPercent}%</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className={styles.balanceInfo}>
                <span>Balance Due</span>
                <span className={styles.balanceAmount}>{formatCurrency(balance)}</span>
              </div>
              <Select
                label="Payment Method"
                options={[
                  { value: 'card', label: 'Credit/Debit Card' },
                  { value: 'cash', label: 'Cash' },
                  { value: 'corporate', label: 'Corporate Account' }
                ]}
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              {balance > 0 && (
                <div className={styles.chargeSection}>
                  <h4>Charge Remaining Balance</h4>
                  <p>Click to process payment for {formatCurrency(balance)}</p>
                </div>
              )}
            </div>
            <div className={styles.stepActions}>
              <Button variant="ghost" onClick={() => setCurrentStep(3)}>Back</Button>
              <Button variant="primary" icon={ChevronRight} iconPosition="right" onClick={() => setCurrentStep(5)}>
                Continue to Confirm
              </Button>
            </div>
          </div>
        );
      case 5:
        return (
          <div className={styles.stepContent}>
            <div className={styles.confirmSection}>
              <h4>Ready to Check In</h4>
              <div className={styles.confirmDetails}>
                <div className={styles.confirmItem}>
                  <span>Guest</span>
                  <span>{guest ? formatGuestName(guest) : 'Unknown'}</span>
                </div>
                <div className={styles.confirmItem}>
                  <span>Room</span>
                  <span>{room?.number}</span>
                </div>
                {discountPercent > 0 && (
                  <div className={styles.confirmItem}>
                    <span>Discount</span>
                    <span className={styles.discountConfirm}>{discountPercent}% OFF</span>
                  </div>
                )}
                <div className={styles.confirmItem}>
                  <span>Total Amount</span>
                  <span>{formatCurrency(finalAmount)}</span>
                </div>
                <div className={styles.confirmItem}>
                  <span>ID Verified</span>
                  <span className={styles.checkmark}><Check size={14} /></span>
                </div>
                <div className={styles.confirmItem}>
                  <span>Payment</span>
                  <span className={balance > 0 ? styles.pending : styles.paid}>
                    {balance > 0 ? `${formatCurrency(balance)} pending` : 'Paid'}
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.stepActions}>
              <Button variant="ghost" onClick={() => setCurrentStep(4)}>Back</Button>
              <Button variant="success" icon={UserCheck} onClick={() => onComplete({ discountPercent, discountAmount, finalAmount })}>
                Complete Check-In
              </Button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={styles.flow}>
      <div className={styles.steps}>
        {steps.map((step) => {
          const Icon = step.icon;
          const isActive = step.id === currentStep;
          const isCompleted = step.id < currentStep;
          return (
            <div 
              key={step.id} 
              className={`${styles.step} ${isActive ? styles.active : ''} ${isCompleted ? styles.completed : ''}`}
            >
              <div className={styles.stepIcon}>
                {isCompleted ? <Check size={16} /> : <Icon size={16} />}
              </div>
              <span className={styles.stepTitle}>{step.title}</span>
            </div>
          );
        })}
      </div>
      {renderStep()}
    </div>
  );
}
