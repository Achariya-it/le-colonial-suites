import React, { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { Card, Button, Modal, Badge, Table, Select } from '../components/common';
import { formatGuestName } from '../utils/formatters';
import { formatDate, getNights, isDepartingToday } from '../utils/dateUtils';
import { roomTypes } from '../data/mockData';
import { Search, UserMinus, Coffee, Plus, CreditCard, Check, Printer, Download, Receipt, Building2, Calendar, User, Phone, Mail, MapPin, Wallet } from 'lucide-react';
import styles from './CheckOut.module.css';

export default function CheckOut() {
  const { reservations, guests, rooms, checkOut, minibarCharges, extraCharges } = useApp();
  const { formatCurrency } = useSettings();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const currentGuests = useMemo(() => {
    return reservations.filter(r => r.status === 'checked_in');
  }, [reservations]);

  const departingToday = useMemo(() => {
    return currentGuests.filter(r => isDepartingToday(r.checkOut));
  }, [currentGuests]);

  const filteredGuests = useMemo(() => {
    if (!searchQuery) return departingToday;
    return departingToday.filter(r => {
      const guest = guests.find(g => g.id === r.guestId);
      if (!guest) return false;
      const name = `${guest.firstName} ${guest.lastName}`.toLowerCase();
      return name.includes(searchQuery.toLowerCase());
    });
  }, [departingToday, guests, searchQuery]);

  const getRoomCharges = (reservationId) => {
    const charges = minibarCharges.filter(c => c.reservationId === reservationId);
    const extras = extraCharges.filter(e => e.reservationId === reservationId);
    return { minibar: charges, extras };
  };

  const calculateTotalCharges = (reservation) => {
    const { minibar, extras } = getRoomCharges(reservation.id);
    const minibarTotal = minibar.reduce((sum, c) => sum + c.amount, 0);
    const extrasTotal = extras.reduce((sum, e) => sum + e.amount, 0);
    return {
      room: reservation.totalAmount,
      minibar: minibarTotal,
      extras: extrasTotal,
      subtotal: reservation.totalAmount + minibarTotal + extrasTotal,
      paid: reservation.paidAmount,
      balance: reservation.totalAmount + minibarTotal + extrasTotal - reservation.paidAmount
    };
  };

  const handleCheckOut = () => {
    if (!selectedReservation) return;
    
    const guest = guests.find(g => g.id === selectedReservation.guestId);
    const room = rooms.find(r => r.id === selectedReservation.roomId);
    
    checkOut(
      selectedReservation.id,
      selectedReservation.roomId,
      guest ? formatGuestName(guest) : 'Guest',
      room?.number || ''
    );
    
    setShowCheckoutModal(false);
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
      key: 'checkout',
      title: 'Check-out',
      render: (_, row) => (
        <Badge variant={isDepartingToday(row.checkOut) ? 'warning' : 'default'}>
          {formatDate(row.checkOut)}
        </Badge>
      )
    },
    {
      key: 'nights',
      title: 'Nights',
      render: (_, row) => getNights(row.checkIn, row.checkOut)
    },
    {
      key: 'balance',
      title: 'Balance',
      align: 'right',
      render: (_, row) => {
        const totals = calculateTotalCharges(row);
        return (
          <span className={totals.balance > 0 ? styles.pending : styles.paid}>
            {formatCurrency(totals.balance)}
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
          icon={Receipt}
          onClick={() => { setSelectedReservation(row); setShowCheckoutModal(true); }}
        >
          Invoice
        </Button>
      )
    }
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Check-Out</h2>
          <p className={styles.subtitle}>{departingToday.length} guests checking out today</p>
        </div>
      </div>

      <Card>
        <div className={styles.cardHeader}>
          <h3>Departures Today</h3>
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
          data={filteredGuests} 
          emptyMessage="No departures today"
        />
      </Card>

      <Modal
        isOpen={showCheckoutModal}
        onClose={() => setShowCheckoutModal(false)}
        title="Checkout Invoice"
        size="large"
      >
        {selectedReservation && (
          <CheckoutInvoice 
            reservation={selectedReservation}
            guest={guests.find(g => g.id === selectedReservation.guestId)}
            room={rooms.find(r => r.id === selectedReservation.roomId)}
            charges={calculateTotalCharges(selectedReservation)}
            onCheckout={handleCheckOut}
            onClose={() => setShowCheckoutModal(false)}
          />
        )}
      </Modal>

      <Modal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        title="Check-Out Complete"
        size="small"
      >
        <div className={styles.success}>
          <div className={styles.successIcon}>
            <Check size={32} />
          </div>
          <h3>Guest Checked Out</h3>
          <p>Room has been marked for cleaning.</p>
          <div className={styles.successActions}>
            <Button variant="primary" onClick={() => setShowSuccess(false)}>
              Done
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function CheckoutInvoice({ reservation, guest, room, charges, onCheckout, onClose }) {
  const { settings, formatCurrency } = useSettings();
  const { minibarCharges, extraCharges } = useApp();
  const [showPayment, setShowPayment] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [settlementMode, setSettlementMode] = useState('full');
  const printRef = useRef(null);

  const minibar = minibarCharges.filter(c => c.reservationId === reservation.id);
  const extras = extraCharges.filter(e => e.reservationId === reservation.id);

  const discountPercent = reservation.discountPercent || 0;
  const discountAmount = reservation.discountAmount || 0;
  const finalBalance = charges.balance - discountAmount;

  const nights = getNights(reservation.checkIn, reservation.checkOut);
  const roomRate = reservation.customRate || (room?.rate || 2500);
  const invoiceNumber = `INV-${reservation.id.slice(-6).toUpperCase()}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={styles.invoiceContainer}>
      <div className={styles.invoiceContent} ref={printRef}>
        <div className={styles.invoiceHeader}>
          <div className={styles.hotelBrand}>
            <div className={styles.hotelLogo}>
              {settings.hotelName?.charAt(0) || 'H'}
            </div>
            <div>
              <h1 className={styles.hotelName}>{settings.hotelName || 'Le Colonial Suites Hotel'}</h1>
              <p className={styles.hotelTagline}>{settings.hotelTagline || 'Where comfort meets elegance'}</p>
              <p className={styles.hotelContact}>{settings.address}, {settings.city} | {settings.phone}</p>
            </div>
          </div>
          <div className={styles.invoiceMeta}>
            <h2 className={styles.invoiceTitle}>INVOICE</h2>
            <p className={styles.invoiceNumber}>{invoiceNumber}</p>
            <p className={styles.invoiceDate}>{formatDate(new Date())}</p>
          </div>
        </div>

        <div className={styles.invoiceBody}>
          <div className={styles.infoCard}>
            <h3>Guest Information</h3>
            <div className={styles.infoRow}>
              <span className={styles.label}>Name</span>
              <span className={styles.value}>{guest ? formatGuestName(guest) : 'Guest'}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Phone</span>
              <span className={styles.value}>{guest?.phone || 'N/A'}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Email</span>
              <span className={styles.value}>{guest?.email || 'N/A'}</span>
            </div>
          </div>

          <div className={styles.infoCard}>
            <h3>Booking Details</h3>
            <div className={styles.infoRow}>
              <span className={styles.label}>Room</span>
              <span className={styles.value}>{room?.number || 'N/A'} - {roomTypes[room?.type]?.name}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Check-in</span>
              <span className={styles.value}>{formatDate(reservation.checkIn)}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Check-out</span>
              <span className={styles.value}>{formatDate(reservation.checkOut)}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Nights</span>
              <span className={styles.value}>{nights} | {reservation.adults}A{reservation.children > 0 ? ` + ${reservation.children}C` : ''} | {reservation.plan || 'EP'}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Booking Source</span>
              <span className={styles.value}>{reservation.source || 'Direct'}</span>
            </div>
          </div>

          <div className={styles.infoCard}>
            <h3>Payment Details</h3>
            <div className={styles.infoRow}>
              <span className={styles.label}>Settlement</span>
              <span className={styles.value}>{settlementMode === 'full' ? 'Full Settlement' : 'Partial Payment'}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Payment Mode</span>
              <span className={styles.value}>{paymentMode.toUpperCase()}</span>
            </div>
          </div>
        </div>

        <div className={styles.chargesSection}>
          <table className={styles.chargesTable}>
            <thead>
              <tr>
                <th>Description</th>
                <th align="right">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={styles.desc}>
                  Room Charges ({nights} nights x {formatCurrency(roomRate)})
                  {reservation.customRate > 0 && <span className={styles.customBadge}>Custom</span>}
                </td>
                <td className={styles.amount}>{formatCurrency(charges.room)}</td>
              </tr>
              {minibar.length > 0 && (
                <tr>
                  <td className={styles.desc}>
                    Minibar Charges
                    {minibar.map((item, i) => (
                      <div key={i} className={styles.subDesc}>{item.itemName} x{item.quantity}</div>
                    ))}
                  </td>
                  <td className={styles.amount}>{formatCurrency(charges.minibar)}</td>
                </tr>
              )}
              {extras.length > 0 && (
                <tr>
                  <td className={styles.desc}>
                    Extra Services
                    {extras.map((item, i) => (
                      <div key={i} className={styles.subDesc}>{item.name}</div>
                    ))}
                  </td>
                  <td className={styles.amount}>{formatCurrency(charges.extras)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.totalsSection}>
          <div className={styles.totalRow}>
            <span>Subtotal</span>
            <span>{formatCurrency(charges.subtotal)}</span>
          </div>
          {discountPercent > 0 && (
            <div className={`${styles.totalRow} ${styles.discountRow}`}>
              <span>Discount ({discountPercent}%)</span>
              <span>-{formatCurrency(discountAmount)}</span>
            </div>
          )}
          <div className={styles.totalRow}>
            <span>Tax ({settings.taxRate}%)</span>
            <span>{formatCurrency(charges.subtotal * (settings.taxRate / 100))}</span>
          </div>
          <div className={styles.totalRow}>
            <span>Payments Received</span>
            <span className={styles.paidRow}>-{formatCurrency(charges.paid)}</span>
          </div>
          <div className={`${styles.totalRow} ${styles.grandTotal}`}>
            <span>Balance Due</span>
            <span>{formatCurrency(finalBalance > 0 ? finalBalance : 0)}</span>
          </div>
        </div>

        <div className={styles.paymentSection}>
          <h4>Settlement</h4>
          <div className={styles.selectedModes}>
            {settlementMode === 'full' ? 'Full Settlement' : 'Partial Payment'} via {paymentMode.toUpperCase()}
          </div>
        </div>

        <div className={styles.invoiceFooter}>
          <p>Thank you for choosing {settings.hotelName || 'Le Colonial Suites Hotel'}!</p>
        </div>
      </div>

      <div className={styles.selectorSection}>
        <h4>Select Settlement Options</h4>
        <div className={styles.selectorGrid}>
          <div className={styles.selectorGroup}>
            <label>Settlement Type</label>
            <div className={styles.modeBadges}>
              <button 
                className={`${styles.modeBadge} ${settlementMode === 'full' ? styles.active : ''}`}
                onClick={() => setSettlementMode('full')}
              >
                Full Settlement
              </button>
              <button 
                className={`${styles.modeBadge} ${settlementMode === 'partial' ? styles.active : ''}`}
                onClick={() => setSettlementMode('partial')}
              >
                Partial Payment
              </button>
            </div>
          </div>
          <div className={styles.selectorGroup}>
            <label>Payment Mode</label>
            <div className={styles.modeBadges}>
              <button 
                className={`${styles.modeBadge} ${paymentMode === 'cash' ? styles.active : ''}`}
                onClick={() => setPaymentMode('cash')}
              >
                Cash
              </button>
              <button 
                className={`${styles.modeBadge} ${paymentMode === 'card' ? styles.active : ''}`}
                onClick={() => setPaymentMode('card')}
              >
                Card
              </button>
              <button 
                className={`${styles.modeBadge} ${paymentMode === 'upi' ? styles.active : ''}`}
                onClick={() => setPaymentMode('upi')}
              >
                UPI
              </button>
              <button 
                className={`${styles.modeBadge} ${paymentMode === 'corporate' ? styles.active : ''}`}
                onClick={() => setPaymentMode('corporate')}
              >
                Corporate
              </button>
            </div>
          </div>
          {settlementMode === 'partial' && (
            <div className={styles.selectorGroup}>
              <label>Amount Received</label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="Enter amount"
                className={styles.amountInput}
              />
            </div>
          )}
        </div>
      </div>

      <div className={styles.invoiceActions}>
        <Button variant="secondary" icon={Printer} onClick={handlePrint}>
          Print Invoice
        </Button>
        <Button variant="primary" icon={UserMinus} onClick={onCheckout}>
          Complete Check-Out
        </Button>
      </div>
    </div>
  );
}
