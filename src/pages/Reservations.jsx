import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { Card, Button, Input, Select, Table, Modal, Badge } from '../components/common';
import { formatDateRange, getToday, getNights, addDaysToDate, formatDate } from '../utils/dateUtils';
import { formatGuestName, formatRoomType, formatCurrency } from '../utils/formatters';
import { Plus, Search, Calendar, Users, FileText, CreditCard, UserCheck, ChevronRight, Check, Edit2, Trash2, X, Save, User, MapPin, Phone, Mail, Building, Bed, DollarSign, Utensils, UsersRound, Wallet } from 'lucide-react';
import { roomTypes } from '../data/mockData';
import { generateId } from '../utils/formatters';
import styles from './Reservations.module.css';

export default function Reservations() {
  const { reservations, guests, rooms, addReservation, updateReservation, cancelReservation, checkIn, addGuest } = useApp();
  const { settings, formatCurrency } = useSettings();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [viewMode, setViewMode] = useState('list');

  const filteredReservations = useMemo(() => {
    return reservations
      .filter(r => {
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (sourceFilter !== 'all' && r.bookingSource !== sourceFilter) return false;
        if (searchQuery) {
          const guest = guests.find(g => g.id === r.guestId);
          const guestName = guest ? `${guest.firstName} ${guest.lastName}`.toLowerCase() : '';
          const room = rooms.find(room => room.id === r.roomId);
          const roomNum = room?.number || '';
          return guestName.includes(searchQuery.toLowerCase()) || 
                 roomNum.includes(searchQuery.toLowerCase());
        }
        return true;
      })
      .sort((a, b) => new Date(b.checkIn) - new Date(a.checkIn));
  }, [reservations, guests, rooms, searchQuery, statusFilter, sourceFilter]);

  const columns = [
    {
      key: 'reservation',
      title: 'Reservation',
      render: (_, row) => {
        const guest = guests.find(g => g.id === row.guestId);
        return (
          <div className={styles.reservationCell}>
            <span className={styles.guestName}>
              {guest ? formatGuestName(guest) : 'Unknown Guest'}
            </span>
            <span className={styles.roomInfo}>
              Room {rooms.find(r => r.id === row.roomId)?.number || 'N/A'}
            </span>
          </div>
        );
      }
    },
    {
      key: 'dates',
      title: 'Dates',
      render: (_, row) => (
        <div className={styles.datesCell}>
          <span>{formatDateRange(row.checkIn, row.checkOut)}</span>
          <span className={styles.nights}>{getNights(row.checkIn, row.checkOut)} nights</span>
        </div>
      )
    },
    {
      key: 'guests',
      title: 'Pax',
      render: (_, row) => (
        <span>{row.adults}A{row.children > 0 ? ` + ${row.children}C` : ''}</span>
      )
    },
    {
      key: 'plan',
      title: 'Plan',
      render: (_, row) => (
        <span className={styles.planBadge}>{row.plan || 'EP'}</span>
      )
    },
    {
      key: 'source',
      title: 'Source',
      render: (_, row) => (
        <span className={styles.sourceBadge}>{getBookingSourceLabel(row.bookingSource)}</span>
      )
    },
    {
      key: 'amount',
      title: 'Amount',
      align: 'right',
      render: (_, row) => (
        <div className={styles.amountCell}>
          <span className={styles.total}>{formatCurrency(row.totalAmount)}</span>
          <span className={styles.paid}>
            Paid: {formatCurrency(row.paidAmount)}
          </span>
        </div>
      )
    },
    {
      key: 'status',
      title: 'Status',
      render: (_, row) => <StatusBadge status={row.status} />
    },
    {
      key: 'actions',
      title: '',
      align: 'right',
      width: '160px',
      render: (_, row) => (
        <div className={styles.actions}>
          <Button size="small" variant="ghost" onClick={() => { setSelectedReservation(row); setViewMode('detail'); }}>
            <Edit2 size={14} />
          </Button>
          {row.status === 'confirmed' && (
            <Button size="small" variant="primary" onClick={() => { setSelectedReservation(row); setViewMode('checkin'); }}>
              Check In
            </Button>
          )}
          {row.status === 'confirmed' && row.paidAmount < row.totalAmount && (
            <Button size="small" variant="warning" onClick={() => { setSelectedReservation(row); setViewMode('advance'); }}>
              <Wallet size={14} />
            </Button>
          )}
          {row.status === 'checked_in' && (
            <Button size="small" variant="secondary" onClick={() => navigate('/checkout')}>
              Check Out
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Reservations</h2>
          <p className={styles.subtitle}>{filteredReservations.length} reservations</p>
        </div>
        <Button icon={Plus} onClick={() => setShowNewModal(true)}>
          New Reservation
        </Button>
      </div>

      <Card>
        <div className={styles.filters}>
          <div className={styles.searchWrapper}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by guest name or room..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <Select
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'confirmed', label: 'Confirmed' },
              { value: 'tentative', label: 'Tentative' },
              { value: 'checked_in', label: 'Checked In' },
              { value: 'checked_out', label: 'Checked Out' },
              { value: 'cancelled', label: 'Cancelled' }
            ]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          />
          <Select
            options={[
              { value: 'all', label: 'All Sources' },
              { value: 'direct', label: 'Direct' },
              { value: 'booking.com', label: 'Booking.com' },
              { value: 'makemytrip', label: 'MakeMyTrip' },
              { value: 'goibibo', label: 'Goibibo' },
              { value: 'expedia', label: 'Expedia' },
              { value: 'hotels.com', label: 'Hotels.com' },
              { value: 'agoda', label: 'Agoda' },
              { value: 'airbnb', label: 'Airbnb' },
              { value: 'phone', label: 'Phone' },
              { value: 'walkin', label: 'Walk-in' }
            ]}
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
          />
        </div>

        <Table 
          columns={columns} 
          data={filteredReservations} 
          emptyMessage="No reservations found"
        />
      </Card>

      <Modal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="New Reservation"
        size="large"
      >
        <ReservationForm 
          onClose={() => setShowNewModal(false)}
          onSave={(reservation) => {
            setShowNewModal(false);
            setSelectedReservation(reservation);
            setViewMode('detail');
          }}
        />
      </Modal>

      <Modal
        isOpen={!!selectedReservation && viewMode === 'detail'}
        onClose={() => { setSelectedReservation(null); setViewMode('list'); }}
        title="Reservation Details"
        size="large"
      >
        {selectedReservation && (
          <ReservationDetail 
            reservation={selectedReservation}
            onClose={() => { setSelectedReservation(null); setViewMode('list'); }}
            onCheckIn={() => setViewMode('checkin')}
          />
        )}
      </Modal>

      <Modal
        isOpen={!!selectedReservation && viewMode === 'checkin'}
        onClose={() => { setSelectedReservation(null); setViewMode('list'); }}
        title="Guest Check-In"
        size="large"
      >
        {selectedReservation && (
          <CheckInTabs 
            reservation={selectedReservation}
            onClose={() => { setSelectedReservation(null); setViewMode('list'); }}
            onComplete={() => {
              setSelectedReservation(null);
              setViewMode('list');
            }}
          />
        )}
      </Modal>

      <Modal
        isOpen={!!selectedReservation && viewMode === 'advance'}
        onClose={() => { setSelectedReservation(null); setViewMode('list'); }}
        title="Post Advance Payment"
        size="medium"
      >
        {selectedReservation && (
          <AdvancePaymentForm 
            reservation={selectedReservation}
            onClose={() => { setSelectedReservation(null); setViewMode('list'); }}
            onComplete={() => {
              setSelectedReservation(null);
              setViewMode('list');
            }}
          />
        )}
      </Modal>
    </div>
  );
}

function StatusBadge({ status }) {
  const statusConfig = {
    confirmed: { label: 'Confirmed', variant: 'success' },
    tentative: { label: 'Tentative', variant: 'warning' },
    checked_in: { label: 'Checked In', variant: 'primary' },
    checked_out: { label: 'Checked Out', variant: 'default' },
    cancelled: { label: 'Cancelled', variant: 'danger' }
  };
  const config = statusConfig[status] || { label: status, variant: 'default' };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

function AdvancePaymentForm({ reservation, onClose, onComplete }) {
  const { guests, rooms, updateReservation, addPayment } = useApp();
  const { settings, formatCurrency } = useSettings();
  
  const guest = guests.find(g => g.id === reservation.guestId);
  const room = rooms.find(r => r.id === reservation.roomId);
  
  const tariffs = settings.tariffs || [];
  const tariff = tariffs.find(t => t.name.toLowerCase().includes(room?.type)) || { rackRate: room?.rate || 2500, discountedRate: room?.rate || 2500 };
  
  const nights = getNights(reservation.checkIn, reservation.checkOut);
  const roomRate = reservation.customRate > 0 ? reservation.customRate : tariff.discountedRate;
  const baseAmount = roomRate * nights;
  const discountAmount = baseAmount * ((reservation.discountPercent || 0) / 100);
  const taxableAmount = baseAmount - discountAmount;
  const tax = taxableAmount * (settings.taxRate / 100);
  const totalAmount = taxableAmount + tax;
  
  const balance = totalAmount - reservation.paidAmount;
  
  const [advanceAmount, setAdvanceAmount] = useState(Math.min(1000, balance));
  const [paymentMode, setPaymentMode] = useState('cash');
  const [paymentNote, setPaymentNote] = useState('');
  
  const handleSubmit = () => {
    const newPaidAmount = reservation.paidAmount + advanceAmount;
    updateReservation({
      ...reservation,
      paidAmount: newPaidAmount
    });
    addPayment(reservation.id, advanceAmount, formatCurrency(advanceAmount));
    onComplete();
  };
  
  return (
    <div className={styles.advanceForm}>
      <div className={styles.guestSummary}>
        <div className={styles.avatar}>
          {guest ? `${guest.firstName[0]}${guest.lastName[0]}` : 'G'}
        </div>
        <div>
          <h4>{guest ? `${guest.firstName} ${guest.lastName}` : 'Guest'}</h4>
          <p>Room {room?.number || 'N/A'} • {nights} nights</p>
        </div>
      </div>
      
      <div className={styles.paymentSummary}>
        <div className={styles.summaryRow}>
          <span>Total Amount</span>
          <span>{formatCurrency(totalAmount)}</span>
        </div>
        <div className={styles.summaryRow}>
          <span>Already Paid</span>
          <span className={styles.paidAmount}>{formatCurrency(reservation.paidAmount)}</span>
        </div>
        <div className={styles.summaryRow}>
          <span>Balance</span>
          <span className={styles.balanceAmount}>{formatCurrency(balance)}</span>
        </div>
      </div>
      
      <div className={styles.advanceInput}>
        <Input
          label="Advance Amount (₹)"
          type="number"
          min="0"
          max={balance}
          value={advanceAmount}
          onChange={(e) => setAdvanceAmount(Math.min(balance, parseInt(e.target.value) || 0))}
        />
        <div className={styles.quickAmounts}>
          {[500, 1000, 2000, balance].map(amt => (
            <button
              key={amt}
              className={`${styles.quickBtn} ${advanceAmount === amt ? styles.active : ''}`}
              onClick={() => setAdvanceAmount(amt)}
            >
              {amt === balance ? 'Full' : formatCurrency(amt)}
            </button>
          ))}
        </div>
      </div>
      
      <div className={styles.paymentModeSelect}>
        <label className={styles.inputLabel}>Payment Mode</label>
        <div className={styles.modeButtons}>
          {['cash', 'card', 'upi', 'bank_transfer'].map(mode => (
            <button
              key={mode}
              className={`${styles.modeBtn} ${paymentMode === mode ? styles.active : ''}`}
              onClick={() => setPaymentMode(mode)}
            >
              {mode === 'cash' ? 'Cash' : mode === 'card' ? 'Card' : mode === 'upi' ? 'UPI' : 'Bank'}
            </button>
          ))}
        </div>
      </div>
      
      <Input
        label="Note (Optional)"
        value={paymentNote}
        onChange={(e) => setPaymentNote(e.target.value)}
        placeholder="Advance payment note..."
      />
      
      <div className={styles.advanceActions}>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" icon={Wallet} onClick={handleSubmit}>
          Post {formatCurrency(advanceAmount)}
        </Button>
      </div>
    </div>
  );
}

function getBookingSourceLabel(source) {
  const labels = {
    direct: 'Direct Booking',
    'booking.com': 'Booking.com',
    makemytrip: 'MakeMyTrip',
    goibibo: 'Goibibo',
    expedia: 'Expedia',
    'hotels.com': 'Hotels.com',
    agoda: 'Agoda',
    airbnb: 'Airbnb',
    phone: 'Phone Booking',
    walkin: 'Walk-in'
  };
  return labels[source] || source || 'Direct Booking';
}

function ReservationForm({ onClose, onSave }) {
  const { guests, rooms, addReservation, addGuest } = useApp();
  const { settings, formatCurrency } = useSettings();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    idType: 'Passport',
    idNumber: '',
    roomId: '',
    roomType: 'deluxe',
    checkIn: getToday(),
    checkOut: addDaysToDate(new Date(), 1),
    adults: 1,
    children: 0,
    plan: 'EP',
    bookingSource: 'direct',
    specialRequests: '',
    discountPercent: 0,
    customRate: 0
  });
  
  const [isNewGuest, setIsNewGuest] = useState(false);
  const [selectedGuestId, setSelectedGuestId] = useState('');

  const availableRooms = useMemo(() => {
    return rooms.filter(r => r.type === formData.roomType && r.status === 'available');
  }, [rooms, formData.roomType]);

  const tariffs = settings.tariffs || [];
  const selectedTariff = tariffs.find(t => t.name.toLowerCase().includes(formData.roomType)) || { rackRate: 2500, discountedRate: 2500 };
  
  const nights = getNights(formData.checkIn, formData.checkOut);
  const roomRate = formData.customRate > 0 ? formData.customRate : selectedTariff.discountedRate;
  const subtotal = roomRate * nights;
  const discountAmount = subtotal * (formData.discountPercent / 100);
  const taxableAmount = subtotal - discountAmount;
  const tax = taxableAmount * (settings.taxRate / 100);
  const totalAmount = taxableAmount + tax;

  const handleSubmit = (e) => {
    e.preventDefault();
    
    let guestId = selectedGuestId;
    
    if (isNewGuest || !selectedGuestId) {
      const newGuest = {
        id: generateId('guest'),
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        idType: formData.idType,
        idNumber: formData.idNumber,
        createdAt: getToday(),
        isVIP: false,
        isBlacklisted: false
      };
      addGuest(newGuest);
      guestId = newGuest.id;
    }

    const newReservation = {
      id: generateId('res'),
      guestId,
      roomId: formData.roomId,
      checkIn: formData.checkIn,
      checkOut: formData.checkOut,
      adults: formData.adults,
      children: formData.children,
      plan: formData.plan,
      bookingSource: formData.bookingSource,
      specialRequests: formData.specialRequests,
      discountPercent: formData.discountPercent,
      customRate: formData.customRate,
      totalAmount,
      paidAmount: 0,
      status: 'confirmed',
      createdAt: getToday()
    };

    addReservation(newReservation);
    onSave(newReservation);
  };

  const guestOptions = [
    { value: '', label: '-- Select Existing Guest --' },
    ...guests.map(g => ({ value: g.id, label: `${g.firstName} ${g.lastName}` }))
  ];

  return (
    <form onSubmit={handleSubmit} className={styles.reservationForm}>
      <div className={styles.formTabs}>
        <button type="button" className={`${styles.formTab} ${!isNewGuest ? styles.active : ''}`} onClick={() => setIsNewGuest(false)}>
          <User size={16} /> Existing Guest
        </button>
        <button type="button" className={`${styles.formTab} ${isNewGuest ? styles.active : ''}`} onClick={() => setIsNewGuest(true)}>
          <User size={16} /> New Guest
        </button>
      </div>

      {isNewGuest ? (
        <div className={styles.formSection}>
          <h4 className={styles.sectionTitle}><User size={16} /> Guest Details</h4>
          <div className={styles.formGrid}>
            <Input
              label="First Name"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              required
            />
            <Input
              label="Last Name"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              required
            />
            <Input
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="Phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
            <Input
              label="Address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className={styles.fullWidth}
            />
            <Select
              label="ID Type"
              options={[
                { value: 'Passport', label: 'Passport' },
                { value: 'Driver License', label: "Driver's License" },
                { value: 'National ID', label: 'National ID' }
              ]}
              value={formData.idType}
              onChange={(e) => setFormData({ ...formData, idType: e.target.value })}
            />
            <Input
              label="ID Number"
              value={formData.idNumber}
              onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
            />
          </div>
        </div>
      ) : (
        <div className={styles.formSection}>
          <h4 className={styles.sectionTitle}><User size={16} /> Select Guest</h4>
          <Select
            label="Guest"
            options={guestOptions}
            value={selectedGuestId}
            onChange={(e) => setSelectedGuestId(e.target.value)}
          />
        </div>
      )}

      <div className={styles.formSection}>
        <h4 className={styles.sectionTitle}><Bed size={16} /> Room Details</h4>
        <div className={styles.formGrid}>
          <Select
            label="Room Type"
            options={Object.entries(roomTypes).map(([key, val]) => ({ value: key, label: val.name }))}
            value={formData.roomType}
            onChange={(e) => setFormData({ ...formData, roomType: e.target.value, roomId: '' })}
          />
          <Select
            label="Room Number"
            options={availableRooms.map(r => ({ value: r.id, label: `Room ${r.number} - ${r.name}` }))}
            value={formData.roomId}
            onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
            required
          />
          <Input
            label="Check-in Date"
            type="date"
            value={formData.checkIn}
            onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
            required
          />
          <Input
            label="Check-out Date"
            type="date"
            value={formData.checkOut}
            onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
            required
          />
        </div>
      </div>

      <div className={styles.formSection}>
        <h4 className={styles.sectionTitle}><UsersRound size={16} /> Pax & Plan</h4>
        <div className={styles.formGrid}>
          <Input
            label="Adults"
            type="number"
            min="1"
            max="6"
            value={formData.adults}
            onChange={(e) => setFormData({ ...formData, adults: parseInt(e.target.value) })}
          />
          <Input
            label="Children"
            type="number"
            min="0"
            max="4"
            value={formData.children}
            onChange={(e) => setFormData({ ...formData, children: parseInt(e.target.value) })}
          />
          <Select
            label="Meal Plan"
            options={[
              { value: 'EP', label: 'EP - Room Only' },
              { value: 'CP', label: 'CP - Continental Plan (Breakfast)' },
              { value: 'MAP', label: 'MAP - Modified American Plan (Breakfast + Dinner)' },
              { value: 'AP', label: 'AP - American Plan (All Meals)' }
            ]}
            value={formData.plan}
            onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
          />
        </div>
      </div>

      <div className={styles.formSection}>
        <h4 className={styles.sectionTitle}><Building size={16} /> Booking Source</h4>
        <div className={styles.formGrid}>
          <Select
            label="Source"
            options={[
              { value: 'direct', label: 'Direct Booking' },
              { value: 'booking.com', label: 'Booking.com' },
              { value: 'makemytrip', label: 'MakeMyTrip' },
              { value: 'goibibo', label: 'Goibibo' },
              { value: 'expedia', label: 'Expedia' },
              { value: 'hotels.com', label: 'Hotels.com' },
              { value: 'agoda', label: 'Agoda' },
              { value: 'airbnb', label: 'Airbnb' },
              { value: 'phone', label: 'Phone Booking' },
              { value: 'walkin', label: 'Walk-in' }
            ]}
            value={formData.bookingSource}
            onChange={(e) => setFormData({ ...formData, bookingSource: e.target.value })}
          />
        </div>
      </div>

      <div className={styles.formSection}>
        <h4 className={styles.sectionTitle}><DollarSign size={16} /> Tariff & Discount</h4>
        <div className={styles.tariffDisplay}>
          <div className={styles.tariffInfo}>
            <span>Rack Rate:</span>
            <span>{formatCurrency(selectedTariff.rackRate)}/night</span>
          </div>
          <div className={styles.tariffInfo}>
            <span>Discounted Rate:</span>
            <span>{formatCurrency(selectedTariff.discountedRate)}/night</span>
          </div>
        </div>
        <div className={styles.formGrid}>
          <Input
            label="Custom Rate (₹/night)"
            type="number"
            min="0"
            value={formData.customRate || ''}
            onChange={(e) => setFormData({ ...formData, customRate: parseInt(e.target.value) || 0 })}
            placeholder={`Leave blank to use ${formatCurrency(selectedTariff.discountedRate)}`}
          />
          <Input
            label="Discount %"
            type="number"
            min="0"
            max="50"
            value={formData.discountPercent}
            onChange={(e) => setFormData({ ...formData, discountPercent: parseInt(e.target.value) || 0 })}
          />
          <div className={styles.totalPreview}>
            <span>Total Amount:</span>
            <span className={styles.totalAmount}>{formatCurrency(totalAmount)}</span>
          </div>
        </div>
      </div>

      <div className={styles.formSection}>
        <Input
          label="Special Requests"
          value={formData.specialRequests}
          onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
          placeholder="Early check-in, extra pillows, etc."
        />
      </div>

      <div className={styles.formActions}>
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary" icon={Save}>Save Reservation</Button>
      </div>
    </form>
  );
}

function ReservationDetail({ reservation, onClose, onCheckIn }) {
  const { guests, rooms, updateReservation } = useApp();
  const { settings, formatCurrency } = useSettings();
  
  const guest = guests.find(g => g.id === reservation.guestId);
  const room = rooms.find(r => r.id === reservation.roomId);
  const tariffs = settings.tariffs || [];
  const tariff = tariffs.find(t => t.name.toLowerCase().includes(room?.type)) || { rackRate: 2500, discountedRate: 2500 };
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    roomId: reservation.roomId,
    checkIn: reservation.checkIn,
    checkOut: reservation.checkOut,
    adults: reservation.adults,
    children: reservation.children,
    plan: reservation.plan || 'EP',
    bookingSource: reservation.bookingSource || 'direct',
    discountPercent: reservation.discountPercent || 0,
    customRate: reservation.customRate || 0,
    specialRequests: reservation.specialRequests || ''
  });

  const nights = getNights(formData.checkIn, formData.checkOut);
  const roomRate = formData.customRate > 0 ? formData.customRate : tariff.discountedRate;
  const subtotal = roomRate * nights;
  const discountAmount = subtotal * (formData.discountPercent / 100);
  const taxableAmount = subtotal - discountAmount;
  const tax = taxableAmount * (settings.taxRate / 100);
  const totalAmount = taxableAmount + tax;

  const handleSave = () => {
    updateReservation({
      ...reservation,
      ...formData,
      totalAmount
    });
    setIsEditing(false);
  };

  return (
    <div className={styles.detailContainer}>
      <div className={styles.detailHeader}>
        <div className={styles.guestHeader}>
          <div className={styles.avatar}>
            {guest ? `${guest.firstName[0]}${guest.lastName[0]}` : 'G'}
          </div>
          <div>
            <h3>{guest ? formatGuestName(guest) : 'Guest'}</h3>
            <p>{guest?.phone || 'No phone'}</p>
          </div>
        </div>
        <StatusBadge status={reservation.status} />
      </div>

      <div className={styles.detailTabs}>
        <button className={`${styles.detailTab} ${styles.active}`}><User size={14} /> Guest</button>
        <button className={styles.detailTab}><Bed size={14} /> Room</button>
        <button className={styles.detailTab}><DollarSign size={14} /> Tariff</button>
        <button className={styles.detailTab}><Calendar size={14} /> Stay</button>
      </div>

      <div className={styles.detailContent}>
        <div className={styles.detailSection}>
          <h4><User size={14} /> Guest Information</h4>
          <div className={styles.detailGrid}>
            <div className={styles.detailItem}>
              <span className={styles.label}>Name</span>
              <span className={styles.value}>{guest ? `${guest.firstName} ${guest.lastName}` : 'N/A'}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.label}>Email</span>
              <span className={styles.value}>{guest?.email || 'N/A'}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.label}>Phone</span>
              <span className={styles.value}>{guest?.phone || 'N/A'}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.label}>Address</span>
              <span className={styles.value}>{guest?.address || 'N/A'}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.label}>ID Type</span>
              <span className={styles.value}>{guest?.idType || 'N/A'}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.label}>ID Number</span>
              <span className={styles.value}>{guest?.idNumber || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className={styles.detailSection}>
          <h4><Bed size={14} /> Room Details</h4>
          {isEditing ? (
            <Select
              label="Room"
              options={rooms.filter(r => r.status === 'available' || r.id === formData.roomId).map(r => ({ value: r.id, label: `Room ${r.number}` }))}
              value={formData.roomId}
              onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
            />
          ) : (
            <div className={styles.detailGrid}>
              <div className={styles.detailItem}>
                <span className={styles.label}>Room</span>
                <span className={styles.value}>{room?.number || 'N/A'} - {formatRoomType(room?.type)}</span>
              </div>
            </div>
          )}
        </div>

        <div className={styles.detailSection}>
          <h4><Building size={14} /> Booking Source</h4>
          {isEditing ? (
            <Select
              label="Source"
              options={[
                { value: 'direct', label: 'Direct Booking' },
                { value: 'booking.com', label: 'Booking.com' },
                { value: 'makemytrip', label: 'MakeMyTrip' },
                { value: 'goibibo', label: 'Goibibo' },
                { value: 'expedia', label: 'Expedia' },
                { value: 'hotels.com', label: 'Hotels.com' },
                { value: 'agoda', label: 'Agoda' },
                { value: 'airbnb', label: 'Airbnb' },
                { value: 'phone', label: 'Phone Booking' },
                { value: 'walkin', label: 'Walk-in' }
              ]}
              value={formData.bookingSource}
              onChange={(e) => setFormData({ ...formData, bookingSource: e.target.value })}
            />
          ) : (
            <div className={styles.detailGrid}>
              <div className={styles.detailItem}>
                <span className={styles.label}>Source</span>
                <span className={styles.value}>{getBookingSourceLabel(reservation.bookingSource)}</span>
              </div>
            </div>
          )}
        </div>

        <div className={styles.detailSection}>
          <h4><Calendar size={14} /> Stay Details</h4>
          <div className={styles.detailGrid}>
            {isEditing ? (
              <>
                <Input
                  label="Check-in"
                  type="date"
                  value={formData.checkIn}
                  onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                />
                <Input
                  label="Check-out"
                  type="date"
                  value={formData.checkOut}
                  onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                />
                <Input
                  label="Adults"
                  type="number"
                  value={formData.adults}
                  onChange={(e) => setFormData({ ...formData, adults: parseInt(e.target.value) })}
                />
                <Input
                  label="Children"
                  type="number"
                  value={formData.children}
                  onChange={(e) => setFormData({ ...formData, children: parseInt(e.target.value) })}
                />
                <Select
                  label="Plan"
                  options={[
                    { value: 'EP', label: 'EP - Room Only' },
                    { value: 'CP', label: 'CP - Breakfast' },
                    { value: 'MAP', label: 'MAP - Breakfast + Dinner' },
                    { value: 'AP', label: 'AP - All Meals' }
                  ]}
                  value={formData.plan}
                  onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
                />
              </>
            ) : (
              <>
                <div className={styles.detailItem}>
                  <span className={styles.label}>Check-in</span>
                  <span className={styles.value}>{formatDate(reservation.checkIn)}</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.label}>Check-out</span>
                  <span className={styles.value}>{formatDate(reservation.checkOut)}</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.label}>Nights</span>
                  <span className={styles.value}>{nights}</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.label}>Guests</span>
                  <span className={styles.value}>{formData.adults}A{formData.children > 0 ? ` + ${formData.children}C` : ''}</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.label}>Plan</span>
                  <span className={styles.value}>{formData.plan}</span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className={styles.detailSection}>
          <h4><DollarSign size={14} /> Tariff</h4>
          {isEditing ? (
            <div className={styles.formGrid}>
              <Input
                label="Custom Rate (₹/night)"
                type="number"
                min="0"
                value={formData.customRate || ''}
                onChange={(e) => setFormData({ ...formData, customRate: parseInt(e.target.value) || 0 })}
                placeholder={`Default: ${formatCurrency(tariff.discountedRate)}`}
              />
              <Input
                label="Discount %"
                type="number"
                min="0"
                max="50"
                value={formData.discountPercent}
                onChange={(e) => setFormData({ ...formData, discountPercent: parseInt(e.target.value) || 0 })}
              />
            </div>
          ) : (
            <div className={styles.tariffSummary}>
              <div className={styles.tariffRow}>
                <span>Room Rate</span>
                <span>{formatCurrency(roomRate)}/night {formData.customRate > 0 && '(Custom)'}</span>
              </div>
              <div className={styles.tariffRow}>
                <span>{nights} nights</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {formData.discountPercent > 0 && (
                <div className={`${styles.tariffRow} ${styles.discountRow}`}>
                  <span>Discount ({formData.discountPercent}%)</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className={styles.tariffRow}>
                <span>Tax ({settings.taxRate}%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className={`${styles.tariffRow} ${styles.grandTotal}`}>
                <span>Total</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={styles.detailActions}>
        {isEditing ? (
          <>
            <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button variant="primary" icon={Check} onClick={handleSave}>Save Changes</Button>
          </>
        ) : (
          <>
            <Button variant="ghost" icon={X} onClick={onClose}>Close</Button>
            {reservation.status !== 'checked_in' && reservation.status !== 'checked_out' && (
              <>
                <Button variant="secondary" icon={Edit2} onClick={() => setIsEditing(true)}>Edit</Button>
                <Button variant="danger" icon={Trash2} onClick={() => { cancelReservation(reservation.id); onClose(); }}>Cancel</Button>
                <Button variant="primary" icon={ChevronRight} iconPosition="right" onClick={onCheckIn}>Check In</Button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function CheckInTabs({ reservation, onClose, onComplete }) {
  const { guests, rooms, checkIn } = useApp();
  const { settings, formatCurrency } = useSettings();
  
  const guest = guests.find(g => g.id === reservation.guestId);
  const room = rooms.find(r => r.id === reservation.roomId);
  
  const [activeTab, setActiveTab] = useState('details');
  const [idType, setIdType] = useState(guest?.idType || 'Passport');
  const [idNumber, setIdNumber] = useState(guest?.idNumber || '');
  const [discountPercent, setDiscountPercent] = useState(reservation.discountPercent || 0);
  const [customRate, setCustomRate] = useState(reservation.customRate || 0);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [showSuccess, setShowSuccess] = useState(false);

  const tariffs = settings.tariffs || [];
  const tariff = tariffs.find(t => t.name.toLowerCase().includes(room?.type)) || { rackRate: room?.rate || 2500, discountedRate: room?.rate || 2500 };
  
  const nights = getNights(reservation.checkIn, reservation.checkOut);
  const roomRate = customRate > 0 ? customRate : tariff.discountedRate;
  const baseAmount = roomRate * nights;
  const discountAmount = baseAmount * (discountPercent / 100);
  const taxableAmount = baseAmount - discountAmount;
  const tax = taxableAmount * (settings.taxRate / 100);
  const finalAmount = taxableAmount + tax;
  const balance = finalAmount - reservation.paidAmount;

  const tabs = [
    { id: 'details', label: 'Guest Details', icon: User },
    { id: 'id', label: 'ID Verification', icon: FileText },
    { id: 'discount', label: 'Discount', icon: DollarSign },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'confirm', label: 'Confirm', icon: Check }
  ];

  const handleCheckIn = () => {
    checkIn(
      reservation.id,
      reservation.roomId,
      guest ? formatGuestName(guest) : 'Guest',
      room?.number || '',
      { discountPercent, discountAmount, finalAmount, customRate }
    );
    setShowSuccess(true);
  };

  if (showSuccess) {
    return (
      <div className={styles.checkInSuccess}>
        <div className={styles.successIcon}>
          <Check size={32} />
        </div>
        <h3>Check-In Complete!</h3>
        <p>Guest has been successfully checked in to Room {room?.number}</p>
        <Button variant="primary" onClick={onComplete}>Done</Button>
      </div>
    );
  }

  return (
    <div className={styles.checkInContainer}>
      <div className={styles.checkInHeader}>
        <div className={styles.avatar}>
          {guest ? `${guest.firstName?.[0] || ''}${guest.lastName?.[0] || ''}` : 'G'}
        </div>
        <div className={styles.headerInfo}>
          <h3>{guest ? formatGuestName(guest) : 'Guest'}</h3>
          <p>Room {room?.number} - {formatRoomType(room?.type)}</p>
        </div>
      </div>

      <div className={styles.checkInTabs}>
        {tabs.map(tab => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          const isPast = tabs.findIndex(t => t.id === tab.id) < tabs.findIndex(t => t.id === activeTab);
          return (
            <button
              key={tab.id}
              className={`${styles.checkInTab} ${isActive ? styles.active : ''} ${isPast ? styles.past : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <div className={styles.tabIcon}>
                {isPast ? <Check size={14} /> : <TabIcon size={14} />}
              </div>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.checkInContent}>
        {activeTab === 'details' && (
          <div className={styles.tabContent}>
            <div className={styles.guestCard}>
              <div className={styles.cardRow}>
                <span className={styles.label}>Name</span>
                <span className={styles.value}>{guest?.firstName || ''} {guest?.lastName || ''}</span>
              </div>
              <div className={styles.cardRow}>
                <span className={styles.label}>Email</span>
                <span className={styles.value}>{guest?.email || 'N/A'}</span>
              </div>
              <div className={styles.cardRow}>
                <span className={styles.label}>Phone</span>
                <span className={styles.value}>{guest?.phone || 'N/A'}</span>
              </div>
              <div className={styles.cardRow}>
                <span className={styles.label}>Address</span>
                <span className={styles.value}>{guest?.address || 'N/A'}</span>
              </div>
            </div>
            <div className={styles.staySummary}>
              <h4>Stay Summary</h4>
              <div className={styles.summaryGrid}>
                <div><span>Check-in:</span> {formatDate(reservation.checkIn)}</div>
                <div><span>Check-out:</span> {formatDate(reservation.checkOut)}</div>
                <div><span>Nights:</span> {nights}</div>
                <div><span>Pax:</span> {reservation.adults}A{reservation.children > 0 ? ` + ${reservation.children}C` : ''}</div>
                <div><span>Plan:</span> {reservation.plan || 'EP'}</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'id' && (
          <div className={styles.tabContent}>
            <h4>ID Verification</h4>
            <p className={styles.tabDesc}>Verify guest identity with an official document</p>
            <div className={styles.guestCard}>
              <div className={styles.cardRow}>
                <span className={styles.label}>ID Type</span>
                <select 
                  value={idType} 
                  onChange={(e) => setIdType(e.target.value)}
                  style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd', minWidth: '150px' }}
                >
                  <option value="Passport">Passport</option>
                  <option value="Driver License">Driver's License</option>
                  <option value="National ID">National ID</option>
                </select>
              </div>
              <div className={styles.cardRow}>
                <span className={styles.label}>ID Number</span>
                <input
                  type="text"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="Enter ID number"
                  style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd', width: '200px' }}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'discount' && (
          <div className={styles.tabContent}>
            <h4>Tariff & Discount</h4>
            <div className={styles.tariffDisplay}>
              <div className={styles.tariffInfo}>
                <span>Rack Rate:</span>
                <span>{formatCurrency(tariff.rackRate)}/night</span>
              </div>
              <div className={styles.tariffInfo}>
                <span>Base Rate:</span>
                <span>{formatCurrency(tariff.discountedRate)}/night</span>
              </div>
            </div>
            <div className={styles.formGrid}>
              <div className={styles.customDiscount}>
                <label>Custom Rate (₹/night)</label>
                <input
                  type="number"
                  min="0"
                  value={customRate || ''}
                  onChange={(e) => setCustomRate(parseInt(e.target.value) || 0)}
                  placeholder={tariff.discountedRate.toString()}
                />
              </div>
            </div>
            <div className={styles.discountButtons}>
              {[0, 5, 10, 15, 20, 25, 30].map(pct => (
                <button
                  key={pct}
                  className={`${styles.discountBtn} ${discountPercent === pct ? styles.active : ''}`}
                  onClick={() => setDiscountPercent(pct)}
                >
                  {pct === 0 ? 'No Discount' : `${pct}% OFF`}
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
              />
            </div>
            <div className={styles.rateCalc}>
              <div className={styles.calcRow}>
                <span>Room ({roomRate} x {nights} nights)</span>
                <span>{formatCurrency(baseAmount)}</span>
              </div>
              {discountPercent > 0 && (
                <div className={`${styles.calcRow} ${styles.discountRow}`}>
                  <span>Discount ({discountPercent}%)</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className={styles.calcRow}>
                <span>Tax ({settings.taxRate}%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className={`${styles.calcRow} ${styles.totalRow}`}>
                <span>Final Amount</span>
                <span>{formatCurrency(finalAmount)}</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'payment' && (
          <div className={styles.tabContent}>
            <h4>Payment Details</h4>
            <div className={styles.paymentSummary}>
              <div className={styles.summaryRow}>
                <span>Total Amount</span>
                <span className={styles.amount}>{formatCurrency(finalAmount)}</span>
              </div>
              {discountPercent > 0 && (
                <div className={`${styles.summaryRow} ${styles.discountRow}`}>
                  <span>Discount ({discountPercent}%)</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className={styles.summaryRow}>
                <span>Already Paid</span>
                <span className={styles.paidAmount}>{formatCurrency(reservation.paidAmount)}</span>
              </div>
              <div className={`${styles.summaryRow} ${styles.balanceRow}`}>
                <span>Balance Due</span>
                <span className={styles.balance}>{formatCurrency(balance)}</span>
              </div>
            </div>
            <div className={styles.guestCard}>
              <div className={styles.cardRow}>
                <span className={styles.label}>Payment Method</span>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd', minWidth: '180px' }}
                >
                  <option value="card">Credit/Debit Card</option>
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="corporate">Corporate Account</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'confirm' && (
          <div className={styles.tabContent}>
            <div className={styles.confirmCard}>
              <h4>Ready to Check In</h4>
              <div className={styles.confirmList}>
                <div className={styles.confirmItem}>
                  <span>Guest</span>
                  <span>{guest ? formatGuestName(guest) : 'Unknown'}</span>
                </div>
                <div className={styles.confirmItem}>
                  <span>Room</span>
                  <span>{room?.number}</span>
                </div>
                <div className={styles.confirmItem}>
                  <span>Stay</span>
                  <span>{formatDate(reservation.checkIn)} - {formatDate(reservation.checkOut)}</span>
                </div>
                <div className={styles.confirmItem}>
                  <span>Rate</span>
                  <span>{formatCurrency(roomRate)}/night {customRate > 0 ? '(Custom)' : ''}</span>
                </div>
                {discountPercent > 0 && (
                  <div className={styles.confirmItem}>
                    <span>Discount</span>
                    <span className={styles.discountText}>{discountPercent}% OFF</span>
                  </div>
                )}
                <div className={styles.confirmItem}>
                  <span>Total</span>
                  <span className={styles.totalText}>{formatCurrency(finalAmount)}</span>
                </div>
                <div className={styles.confirmItem}>
                  <span>ID Verified</span>
                  <span className={styles.checkText}><Check size={14} /></span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className={styles.checkInActions}>
        {activeTab !== 'details' && (
          <Button variant="ghost" onClick={() => {
            const currentIndex = tabs.findIndex(t => t.id === activeTab);
            setActiveTab(tabs[currentIndex - 1].id);
          }}>
            Back
          </Button>
        )}
        {activeTab !== 'confirm' ? (
          <Button variant="primary" icon={ChevronRight} iconPosition="right" onClick={() => {
            const currentIndex = tabs.findIndex(t => t.id === activeTab);
            setActiveTab(tabs[currentIndex + 1].id);
          }}>
            Continue
          </Button>
        ) : (
          <Button variant="success" icon={UserCheck} onClick={handleCheckIn}>
            Complete Check-In
          </Button>
        )}
      </div>
    </div>
  );
}
