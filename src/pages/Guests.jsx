import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { Card, Button, Input, Select, Modal, Badge, Table } from '../components/common';
import { formatGuestName, formatPhoneNumber } from '../utils/formatters';
import { formatDate } from '../utils/dateUtils';
import { Plus, Search, Mail, Phone, MapPin, CreditCard, Calendar, Star, Ban } from 'lucide-react';
import styles from './Guests.module.css';

export default function Guests() {
  const { guests = [], reservations = [], addGuest } = useApp();
  const { formatCurrency } = useSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedGuest, setSelectedGuest] = useState(null);
  const [showNewModal, setShowNewModal] = useState(false);

  const displayGuests = guests;

  const filteredGuests = useMemo(() => {
    return displayGuests.filter(g => {
      if (!g) return false;
      if (typeFilter === 'vip' && !g.isVIP) return false;
      if (typeFilter === 'blacklisted' && !g.isBlacklisted) return false;
      if (searchQuery) {
        const name = `${g.firstName || ''} ${g.lastName || ''}`.toLowerCase();
        const email = (g.email || '').toLowerCase();
        const query = searchQuery.toLowerCase();
        return name.includes(query) || email.includes(query);
      }
      return true;
    });
  }, [displayGuests, searchQuery, typeFilter]);

  const getGuestStats = (guestId) => {
    if (!guestId) return { stays: 0, totalSpent: 0 };
    const stays = (reservations || []).filter(r => r && r.guestId === guestId);
    const totalSpent = stays.reduce((sum, r) => sum + (r.totalAmount || 0), 0);
    return { stays: stays.length, totalSpent };
  };

  const columns = [
    {
      key: 'guest',
      title: 'Guest',
      render: (_, row) => {
        if (!row) return null;
        const firstName = row.firstName || '';
        const lastName = row.lastName || '';
        return (
          <div className={styles.guestCell}>
            <div className={styles.avatar}>
              {firstName.charAt(0)}{lastName.charAt(0)}
            </div>
            <div className={styles.guestInfo}>
              <span className={styles.guestName}>
                {firstName} {lastName}
                {row.isVIP && <Star size={14} className={styles.vipIcon} />}
                {row.isBlacklisted && <Ban size={14} className={styles.blockedIcon} />}
              </span>
              <span className={styles.guestEmail}>{row.email || 'N/A'}</span>
            </div>
          </div>
        );
      }
    },
    {
      key: 'phone',
      title: 'Phone',
      render: (_, row) => <span>{row?.phone || 'N/A'}</span>
    },
    {
      key: 'stays',
      title: 'Stays',
      align: 'center',
      render: (_, row) => {
        const stats = getGuestStats(row?.id);
        return stats.stays;
      }
    },
    {
      key: 'total',
      title: 'Total Spent',
      align: 'right',
      render: (_, row) => {
        const stats = getGuestStats(row?.id);
        return <span className={styles.totalSpent}>{formatCurrency(stats.totalSpent)}</span>;
      }
    },
    {
      key: 'actions',
      title: '',
      align: 'right',
      render: (_, row) => (
        <Button size="small" variant="ghost" onClick={() => setSelectedGuest(row)}>
          View
        </Button>
      )
    }
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Guest Management</h2>
          <p className={styles.subtitle}>{filteredGuests.length} guests</p>
        </div>
        <Button icon={Plus} onClick={() => setShowNewModal(true)}>
          Add Guest
        </Button>
      </div>

      <Card>
        <div className={styles.filters}>
          <div className={styles.searchWrapper}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <Select
            options={[
              { value: 'all', label: 'All Guests' },
              { value: 'vip', label: 'VIP Only' },
              { value: 'blacklisted', label: 'Blacklisted' }
            ]}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          />
        </div>

        <Table 
          columns={columns} 
          data={filteredGuests} 
          onRowClick={(row) => setSelectedGuest(row)}
          emptyMessage="No guests found"
        />
      </Card>

      <Modal
        isOpen={!!selectedGuest}
        onClose={() => setSelectedGuest(null)}
        title="Guest Profile"
        subtitle={selectedGuest ? `${selectedGuest.firstName} ${selectedGuest.lastName}` : ''}
        size="large"
      >
        {selectedGuest && (
          <GuestProfile guest={selectedGuest} reservations={reservations} formatCurrency={formatCurrency} />
        )}
      </Modal>

      <Modal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="Add New Guest"
        size="medium"
      >
        <GuestForm onClose={() => setShowNewModal(false)} />
      </Modal>
    </div>
  );
}

function GuestProfile({ guest, reservations = [], formatCurrency }) {
  const firstName = guest?.firstName || '';
  const lastName = guest?.lastName || '';
  const email = guest?.email || 'N/A';
  const phone = guest?.phone || 'N/A';
  const address = guest?.address || 'N/A';

  const guestReservations = (reservations || [])
    .filter(r => r && r.guestId === guest?.id)
    .sort((a, b) => new Date(b.checkIn || 0) - new Date(a.checkIn || 0));

  const totalSpent = guestReservations.reduce((sum, r) => sum + (r.totalAmount || 0), 0);

  return (
    <div className={styles.profile}>
      <div className={styles.profileHeader}>
        <div className={styles.bigAvatar}>
          {firstName.charAt(0)}{lastName.charAt(0)}
        </div>
        <div className={styles.profileInfo}>
          <h3>{firstName} {lastName}</h3>
          <div className={styles.badges}>
            {guest?.isVIP && <Badge variant="warning">VIP</Badge>}
            {guest?.isBlacklisted && <Badge variant="error">Blacklisted</Badge>}
          </div>
        </div>
      </div>

      <div className={styles.contactInfo}>
        <div className={styles.contactItem}>
          <Mail size={16} />
          <span>{email}</span>
        </div>
        <div className={styles.contactItem}>
          <Phone size={16} />
          <span>{phone}</span>
        </div>
        <div className={styles.contactItem}>
          <MapPin size={16} />
          <span>{address}</span>
        </div>
      </div>

      <div className={styles.stats}>
        <div className={styles.statCard}>
          <Calendar size={20} />
          <div>
            <span className={styles.statValue}>{guestReservations.length}</span>
            <span className={styles.statLabel}>Total Stays</span>
          </div>
        </div>
        <div className={styles.statCard}>
          <CreditCard size={20} />
          <div>
            <span className={styles.statValue}>{formatCurrency(totalSpent)}</span>
            <span className={styles.statLabel}>Total Spent</span>
          </div>
        </div>
      </div>

      <div className={styles.history}>
        <h4>Stay History</h4>
        {guestReservations.length > 0 ? (
          <div className={styles.historyList}>
            {guestReservations.slice(0, 5).map((res) => (
              <div key={res.id} className={styles.historyItem}>
                <div>
                  <span className={styles.historyDate}>{formatDate(res.checkIn)}</span>
                  <Badge 
                    variant={res.status === 'checked_in' ? 'info' : res.status === 'checked_out' ? 'default' : 'warning'}
                    size="small"
                  >
                    {res.status}
                  </Badge>
                </div>
                <span className={styles.historyAmount}>{formatCurrency(res.totalAmount || 0)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className={styles.noHistory}>No stays yet</p>
        )}
      </div>
    </div>
  );
}

function GuestForm({ onClose }) {
  const { addGuest } = useApp();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (addGuest) {
      addGuest({ ...formData, idType: 'Passport', idNumber: '' });
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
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
          required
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
      </div>
      <div className={styles.formActions}>
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary">Add Guest</Button>
      </div>
    </form>
  );
}
