import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { Card, Button, Select, Table, Modal, Badge } from '../components/common';
import { formatGuestName } from '../utils/formatters';
import { formatDate } from '../utils/dateUtils';
import { Search, Eye, Printer, Download, CreditCard, Building } from 'lucide-react';
import styles from './Invoices.module.css';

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
      key: 'paid',
      title: 'Paid',
      align: 'right',
      render: (_, row) => (
        <span className={styles.paidAmount}>{formatCurrency(row.paidAmount)}</span>
      )
    },
    {
      key: 'balance',
      title: 'Balance',
      align: 'right',
      render: (_, row) => (
        <span className={row.balance > 0 ? styles.balanceDue : styles.paidLabel}>
          {formatCurrency(row.balance)}
        </span>
      )
    },
    {
      key: 'status',
      title: 'Status',
      render: (_, row) => (
        <Badge 
          variant={row.status === 'paid' ? 'success' : row.status === 'partial' ? 'info' : 'warning'}
        >
          {row.status}
        </Badge>
      )
    },
    {
      key: 'actions',
      title: '',
      align: 'right',
      render: (_, row) => (
        <Button 
          size="small" 
          variant="ghost" 
          icon={Eye}
          onClick={() => { setSelectedInvoice(row); setShowPreview(true); }}
        >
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
              { value: 'pending', label: 'Pending' },
              { value: 'partial', label: 'Partial' },
              { value: 'paid', label: 'Paid' }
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

function InvoicePreview({ invoice, formatCurrency }) {
  const printRef = useRef(null);
  const { settings } = useSettings();

  const handlePrint = () => {
    const printContent = printRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    const printStyles = `
      <style>
        body { font-family: 'Source Sans 3', Arial, sans-serif; padding: 40px; }
        .invoice-print { max-width: 800px; margin: 0 auto; }
        .invoice-header { display: flex; justify-content: space-between; border-bottom: 2px solid #1B4D3E; padding-bottom: 20px; margin-bottom: 20px; }
        .hotel-info h2 { color: #1B4D3E; margin: 0 0 5px; }
        .hotel-info p { margin: 2px 0; color: #666; font-size: 14px; }
        .invoice-info { text-align: right; }
        .invoice-info h3 { color: #1B4D3E; margin: 0; font-size: 24px; }
        .invoice-info p { margin: 4px 0; }
        .bill-to { background: #f5f5f5; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
        .bill-to h4 { margin: 0 0 10px; color: #666; font-size: 12px; text-transform: uppercase; }
        .bill-to p { margin: 2px 0; }
        .guest-name { font-weight: 600; font-size: 16px; margin: 0; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th, td { padding: 10px 15px; text-align: left; border-bottom: 1px solid #eee; }
        th { font-size: 12px; text-transform: uppercase; color: #666; background: #fafafa; }
        tfoot td { font-weight: 600; }
        .total-row { font-size: 18px; border-top: 2px solid #1B4D3E; }
        .paid-row { color: #2D8B6F; }
        .balance-row { font-size: 18px; border-top: 2px solid #1B4D3E; color: #1B4D3E; }
        @media print { body { padding: 0; } }
      </style>
    `;
    
    document.body.innerHTML = printStyles + '<div class="invoice-print">' + printContent + '</div>';
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  const handleDownloadPDF = () => {
    handlePrint();
  };

  return (
    <div className={styles.preview}>
      <div className={styles.invoicePrint} ref={printRef}>
        <div className={styles.invoiceHeader}>
          <div className={styles.hotelLogo}>
            {settings.logo ? (
              <img src={settings.logo} alt="Hotel Logo" className={styles.logoImage} />
            ) : (
              <div className={styles.logoPlaceholder}>
                <span className={styles.logoText}>{settings.hotelName?.charAt(0) || 'S'}</span>
              </div>
            )}
            <div className={styles.hotelInfo}>
              <h2>{settings.hotelName}</h2>
              <p>{settings.address}</p>
              <p>{settings.city} • {settings.phone}</p>
              {settings.email && <p>{settings.email}</p>}
            </div>
          </div>
          <div className={styles.invoiceRight}>
            <h3>INVOICE</h3>
            <p className={styles.invoiceNumber}><strong>{invoice.invoiceNumber}</strong></p>
            <p className={styles.invoiceDate}>Date: {formatDate(invoice.date)}</p>
            <Badge 
              variant={invoice.status === 'paid' ? 'success' : invoice.status === 'partial' ? 'info' : 'warning'}
            >
              {invoice.status.toUpperCase()}
            </Badge>
          </div>
        </div>

        <div className={styles.billTo}>
          <h4>Bill To:</h4>
          <p className={styles.guestName}>
            {invoice.guest ? formatGuestName(invoice.guest) : 'Unknown Guest'}
          </p>
          <p>{invoice.guest?.address}</p>
          <p>{invoice.guest?.email}</p>
        </div>

        <table className={styles.itemsTable}>
          <thead>
            <tr>
              <th>Description</th>
              <th align="right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, i) => (
              <tr key={i}>
                <td>{item.description}</td>
                <td align="right">{formatCurrency(item.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Subtotal</td>
              <td align="right">{formatCurrency(invoice.subtotal)}</td>
            </tr>
            <tr>
              <td>Tax ({settings.taxRate}%)</td>
              <td align="right">{formatCurrency(invoice.tax)}</td>
            </tr>
            <tr className={styles.totalRow}>
              <td>Total</td>
              <td align="right">{formatCurrency(invoice.total)}</td>
            </tr>
            <tr>
              <td>Payments</td>
              <td align="right" className={styles.paidRow}>-{formatCurrency(invoice.paidAmount)}</td>
            </tr>
            <tr className={styles.balanceRow}>
              <td>Balance Due</td>
              <td align="right">{formatCurrency(invoice.balance)}</td>
            </tr>
          </tfoot>
        </table>

        <div className={styles.bookingInfo}>
          <div className={styles.infoBox}>
            <Building size={16} />
            <div>
              <span className={styles.infoLabel}>Booking Source</span>
              <span className={styles.infoValue}>{getBookingSourceLabel(invoice.bookingSource)}</span>
            </div>
          </div>
          {invoice.reservation.checkOut && (
            <div className={styles.infoBox}>
              <CreditCard size={16} />
              <div>
                <span className={styles.infoLabel}>Payment Mode</span>
                <span className={styles.infoValue}>
                  {invoice.settlementMode === 'full' ? 'Full Settlement' : 'Partial Payment'} via {invoice.paymentMode?.toUpperCase() || 'CASH'}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <p>Thank you for staying with us!</p>
          <p>{settings.website}</p>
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
