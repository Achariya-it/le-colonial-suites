import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { Card, Button, Input, Select, Table, Modal, Badge } from '../components/common';
import { formatGuestName } from '../utils/formatters';
import { formatDate } from '../utils/dateUtils';
import { Search, Eye, Printer, Download, Building, CreditCard, Calendar, User, Phone, Mail, MapPin, Star, CheckCircle, Clock } from 'lucide-react';
import styles from './Invoices.module.css';

export default function Invoices() {
  const { reservations, guests, rooms, minibarCharges, extraCharges } = useApp();
  const { formatCurrency: formatCurrencyWithSymbol } = useSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const formatCurrency = (amount) => {
    return formatCurrencyWithSymbol ? formatCurrencyWithSymbol(amount) : `$${amount.toFixed(2)}`;
  };

  const invoices = useMemo(() => {
    return reservations
      .filter(r => r.status === 'checked_in' || r.status === 'checked_out')
      .map(r => {
        const guest = guests.find(g => g.id === r.guestId);
        const room = rooms.find(room => room.id === r.roomId);
        const minibar = minibarCharges.filter(c => c.reservationId === r.id);
        const extras = extraCharges.filter(e => e.reservationId === r.id);
        const minibarTotal = minibar.reduce((sum, c) => sum + c.amount, 0);
        const extrasTotal = extras.reduce((sum, e) => sum + e.amount, 0);
        
        return {
          id: r.id,
          invoiceNumber: `INV-${r.id.slice(-6).toUpperCase()}`,
          guest,
          room,
          reservation: r,
          settlementMode: r.settlementMode || 'full',
          paymentMode: r.paymentMode || 'cash',
          bookingSource: r.bookingSource || 'direct',
          items: [
            { description: `Room ${room?.number || 'N/A'} - ${formatDate(r.checkIn)} to ${formatDate(r.checkOut)}`, amount: r.totalAmount * 0.89, category: 'room' },
            ...minibar.map(c => ({ description: `Minibar: ${c.itemName}`, amount: c.amount, category: 'minibar' })),
            ...extras.map(e => ({ description: e.name, amount: e.amount, category: 'extra' }))
          ],
          subtotal: r.totalAmount + minibarTotal + extrasTotal,
          tax: (r.totalAmount + minibarTotal + extrasTotal) * 0.12,
          total: (r.totalAmount + minibarTotal + extrasTotal) * 1.12,
          paidAmount: r.paidAmount,
          balance: (r.totalAmount + minibarTotal + extrasTotal) * 1.12 - r.paidAmount,
          status: r.paidAmount >= (r.totalAmount + minibarTotal + extrasTotal) * 1.12 ? 'paid' : 
                  r.paidAmount > 0 ? 'partial' : 'pending',
          date: r.checkIn
        };
      });
  }, [reservations, guests, rooms, minibarCharges, extraCharges]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
      if (searchQuery) {
        const name = inv.guest ? formatGuestName(inv.guest).toLowerCase() : '';
        const invoiceNum = inv.invoiceNumber.toLowerCase();
        return name.includes(searchQuery.toLowerCase()) || invoiceNum.includes(searchQuery.toLowerCase());
      }
      return true;
    });
  }, [invoices, searchQuery, statusFilter]);

  const columns = [
    {
      key: 'invoice',
      title: 'Invoice',
      render: (_, row) => (
        <div className={styles.invoiceCell}>
          <span className={styles.invoiceNumber}>{row.invoiceNumber}</span>
          <span className={styles.invoiceDate}>{formatDate(row.date)}</span>
        </div>
      )
    },
    {
      key: 'guest',
      title: 'Guest',
      render: (_, row) => (
        <span>{row.guest ? formatGuestName(row.guest) : 'Unknown'}</span>
      )
    },
    {
      key: 'room',
      title: 'Room',
      render: (_, row) => (
        <span>Room {row.room?.number || 'N/A'}</span>
      )
    },
    {
      key: 'total',
      title: 'Total',
      align: 'right',
      render: (_, row) => (
        <span className={styles.totalAmount}>{formatCurrency(row.total)}</span>
      )
    },
    {
      key: 'status',
      title: 'Status',
      render: (_, row) => (
        <Badge variant={row.status === 'paid' ? 'success' : row.status === 'partial' ? 'info' : 'warning'}>
          {row.status.toUpperCase()}
        </Badge>
      )
    },
    {
      key: 'actions',
      title: '',
      align: 'right',
      width: '80px',
      render: (_, row) => (
        <Button size="small" variant="ghost" icon={Eye} onClick={() => { setSelectedInvoice(row); setShowPreview(true); }}>
          View
        </Button>
      )
    }
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Invoices</h2>
          <p className={styles.subtitle}>{filteredInvoices.length} invoices</p>
        </div>
      </div>

      <Card>
        <div className={styles.filters}>
          <div className={styles.searchWrapper}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by guest or invoice number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <Select
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'paid', label: 'Paid' },
              { value: 'partial', label: 'Partial' },
              { value: 'pending', label: 'Pending' }
            ]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          />
        </div>

        <Table 
          columns={columns} 
          data={filteredInvoices} 
          emptyMessage="No invoices found"
        />
      </Card>

      <Modal
        isOpen={showPreview}
        onClose={() => { setShowPreview(false); setSelectedInvoice(null); }}
        title="Invoice Preview"
        size="large"
      >
        {selectedInvoice && (
          <InvoicePreview invoice={selectedInvoice} formatCurrency={formatCurrency} />
        )}
      </Modal>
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
  return labels[source] || source || 'Direct';
}

function InvoicePreview({ invoice, formatCurrency }) {
  const printRef = useRef(null);
  const { settings } = useSettings();

  const handlePrint = () => {
    const printContent = printRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    const printStyles = `
      <style>
        body { font-family: 'Source Sans 3', Arial, sans-serif; padding: 30px; }
        .invoice-container { max-width: 800px; margin: 0 auto; }
        .invoice-header { display: flex; justify-content: space-between; padding-bottom: 20px; border-bottom: 3px solid #1c4154; }
        .invoice-right { text-align: right; }
        .invoice-right h2 { color: #1c4154; margin: 0; }
        .bill-section { background: #f8fafc; padding: 20px; border-radius: 12px; margin: 20px 0; }
        .invoice-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .invoice-table th { background: #1c4154; color: white; padding: 12px; text-align: left; }
        .invoice-table td { padding: 12px; border-bottom: 1px solid #e2e8f0; }
        .invoice-table tfoot td { font-weight: bold; }
        .total-row { font-size: 18px; color: #1c4154; }
        @media print { body { padding: 0; } }
      </style>
    `;
    
    document.body.innerHTML = printStyles + '<div class="invoice-container">' + printContent + '</div>';
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  const handleDownloadPDF = () => {
    handlePrint();
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'room': return '🛏️';
      case 'minibar': return '🍺';
      case 'extra': return '✨';
      default: return '📋';
    }
  };

  return (
    <div className={styles.preview}>
      <div className={styles.invoiceContainer} ref={printRef}>
        <div className={styles.invoiceHeader}>
          <div className={styles.hotelBrand}>
            <div className={styles.logoSection}>
              {settings.logo ? (
                <img src={settings.logo} alt="Hotel Logo" className={styles.logoImage} />
              ) : (
                <div className={styles.logoCircle}>
                  <span>{settings.hotelName?.charAt(0) || 'L'}</span>
                </div>
              )}
              <div className={styles.hotelDetails}>
                <h2>{settings.hotelName}</h2>
                <p><MapPin size={12} /> {settings.address}, {settings.city}</p>
                <p><Phone size={12} /> {settings.phone}</p>
              </div>
            </div>
          </div>
          <div className={styles.invoiceMeta}>
            <div className={styles.invoiceBadge}>
              <Star size={16} />
              <span>INVOICE</span>
            </div>
            <h3 className={styles.invoiceNumber}>#{invoice.invoiceNumber}</h3>
            <p className={styles.invoiceDate}><Calendar size={14} /> {formatDate(invoice.date)}</p>
            <div className={styles.statusBadge}>
              {invoice.status === 'paid' ? (
                <span className={styles.paidBadge}><CheckCircle size={14} /> PAID</span>
              ) : invoice.status === 'partial' ? (
                <span className={styles.partialBadge}><Clock size={14} /> PARTIAL</span>
              ) : (
                <span className={styles.pendingBadge}><Clock size={14} /> PENDING</span>
              )}
            </div>
          </div>
        </div>

        <div className={styles.guestSection}>
          <div className={styles.guestCard}>
            <div className={styles.guestIcon}><User size={24} /></div>
            <div className={styles.guestInfo}>
              <h4>Billed To</h4>
              <p className={styles.guestName}>
                {invoice.guest ? formatGuestName(invoice.guest) : 'Unknown Guest'}
              </p>
              <p className={styles.guestContact}>
                <Mail size={12} /> {invoice.guest?.email || 'N/A'}
              </p>
              <p className={styles.guestContact}>
                <Phone size={12} /> {invoice.guest?.phone || 'N/A'}
              </p>
            </div>
            <div className={styles.roomInfo}>
              <span className={styles.roomLabel}>Room</span>
              <span className={styles.roomNumber}>{invoice.room?.number || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className={styles.itemsSection}>
          <table className={styles.itemsTable}>
            <thead>
              <tr>
                <th>Item</th>
                <th>Description</th>
                <th align="right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, i) => (
                <tr key={i}>
                  <td className={styles.itemIcon}>{getCategoryIcon(item.category)}</td>
                  <td>{item.description}</td>
                  <td align="right" className={styles.itemAmount}>{formatCurrency(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.totalsSection}>
          <div className={styles.totalsCard}>
            <div className={styles.totalsRow}>
              <span>Subtotal</span>
              <span>{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className={styles.totalsRow}>
              <span>Tax ({settings.taxRate}%)</span>
              <span>{formatCurrency(invoice.tax)}</span>
            </div>
            <div className={`${styles.totalsRow} ${styles.grandTotal}`}>
              <span>Grand Total</span>
              <span>{formatCurrency(invoice.total)}</span>
            </div>
            {invoice.paidAmount > 0 && (
              <div className={`${styles.totalsRow} ${styles.paidRow}`}>
                <span>Payments Received</span>
                <span>-{formatCurrency(invoice.paidAmount)}</span>
              </div>
            )}
            {invoice.balance > 0 && (
              <div className={`${styles.totalsRow} ${styles.balanceRow}`}>
                <span>Balance Due</span>
                <span>{formatCurrency(invoice.balance)}</span>
              </div>
            )}
          </div>
        </div>

        <div className={styles.paymentInfo}>
          <div className={styles.infoCard}>
            <CreditCard size={20} />
            <div>
              <span className={styles.infoLabel}>Booking Source</span>
              <span className={styles.infoValue}>{getBookingSourceLabel(invoice.bookingSource)}</span>
            </div>
          </div>
          {invoice.reservation?.checkOut && (
            <div className={styles.infoCard}>
              <Calendar size={20} />
              <div>
                <span className={styles.infoLabel}>Payment Mode</span>
                <span className={styles.infoValue}>
                  {invoice.settlementMode === 'full' ? 'Full Settlement' : 'Partial'} via {invoice.paymentMode?.toUpperCase() || 'CASH'}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <div className={styles.thankYou}>
            <Star size={24} />
            <h3>Thank You for Staying With Us!</h3>
            <p>We hope to see you again soon.</p>
          </div>
          <div className={styles.footerContact}>
            <span>{settings.website}</span>
            <span>•</span>
            <span>{settings.email}</span>
            <span>•</span>
            <span>{settings.phone}</span>
          </div>
        </div>
      </div>

      <div className={styles.invoiceActions}>
        <Button variant="secondary" icon={Printer} onClick={handlePrint}>
          Print Invoice
        </Button>
        <Button variant="primary" icon={Download} onClick={handleDownloadPDF}>
          Download PDF
        </Button>
      </div>
    </div>
  );
}
