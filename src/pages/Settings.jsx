import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useApp } from '../context/AppContext';
import { Card, Button, Input, Select, Modal, Table } from '../components/common';
import { useToast } from '../components/common/Toast';
import { Upload, Save, Plus, Trash2, Edit2, Building2, Users, Bed, DollarSign, Eye, EyeOff } from 'lucide-react';
import styles from './Settings.module.css';

export default function Settings() {
  const toast = useToast();
  
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.title}>Settings</h2>
        <p className={styles.subtitle}>Manage your hotel configuration</p>
      </div>

      <div className={styles.sections}>
        <HotelInfoSection />
        <TariffSection />
        <RoomsSection />
        <UsersSection />
        <CurrencySection />
      </div>
    </div>
  );
}

function HotelInfoSection() {
  const { settings, updateSettings } = useSettings();
  const [formData, setFormData] = useState(settings);
  const [logoPreview, setLogoPreview] = useState(settings.logo);
  const toast = useToast();

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
        setFormData({ ...formData, logo: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    updateSettings(formData);
    toast.success('Hotel information saved successfully');
  };

  return (
    <Card className={styles.section}>
      <div className={styles.sectionHeader}>
        <Building2 size={20} />
        <h3>Hotel Information</h3>
      </div>
      
      <div className={styles.logoSection}>
        <div className={styles.logoPreview}>
          {logoPreview ? (
            <img src={logoPreview} alt="Hotel Logo" />
          ) : (
            <div className={styles.logoPlaceholder}>
              <Building2 size={32} />
            </div>
          )}
        </div>
        <div className={styles.logoActions}>
          <label className={styles.uploadBtn}>
            <Upload size={16} />
            Upload Logo
            <input type="file" accept="image/*" onChange={handleLogoChange} hidden />
          </label>
          {logoPreview && (
            <button 
              className={styles.removeLogo}
              onClick={() => { setLogoPreview(null); setFormData({ ...formData, logo: null }); }}
            >
              Remove
            </button>
          )}
        </div>
      </div>

      <div className={styles.formGrid}>
        <Input
          label="Hotel Name"
          value={formData.hotelName}
          onChange={(e) => setFormData({ ...formData, hotelName: e.target.value })}
        />
        <Input
          label="Tagline"
          value={formData.hotelTagline}
          onChange={(e) => setFormData({ ...formData, hotelTagline: e.target.value })}
        />
        <Input
          label="Address"
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
        />
        <Input
          label="City"
          value={formData.city}
          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
        />
        <Input
          label="Phone"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        />
        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
        <Input
          label="Website"
          value={formData.website}
          onChange={(e) => setFormData({ ...formData, website: e.target.value })}
        />
      </div>

      <div className={styles.sectionActions}>
        <Button variant="primary" icon={Save} onClick={handleSave}>
          Save Changes
        </Button>
      </div>
    </Card>
  );
}

function RoomsSection() {
  const { rooms, updateRoom, updateRooms } = useSettings();
  const [editingRoom, setEditingRoom] = useState(null);
  const toast = useToast();

  const handleSaveRoom = (roomData) => {
    updateRoom(roomData.id, roomData);
    setEditingRoom(null);
    toast.success(`Room ${roomData.number} updated`);
  };

  const handleRateChange = (roomId, newRate) => {
    updateRoom(roomId, { rate: parseFloat(newRate) || 0 });
    toast.success('Room rate updated');
  };

  const columns = [
    {
      key: 'number',
      title: 'Room',
      render: (_, row) => (
        <div className={styles.roomCell}>
          <span className={styles.roomNumber}>{row.number}</span>
          <span className={styles.roomName}>{row.name}</span>
        </div>
      )
    },
    {
      key: 'type',
      title: 'Type',
      render: (_, row) => (
        <span className={styles.roomType}>{row.type}</span>
      )
    },
    {
      key: 'capacity',
      title: 'Capacity',
      render: (_, row) => `${row.capacity} guests`
    },
    {
      key: 'rate',
      title: 'Rate',
      render: (_, row) => (
        <div className={styles.rateInput}>
          <span className={styles.currency}>$</span>
          <input
            type="number"
            defaultValue={row.rate}
            onBlur={(e) => handleRateChange(row.id, e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleRateChange(row.id, e.target.value)}
          />
          <span className={styles.perNight}>/night</span>
        </div>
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
          icon={Edit2}
          onClick={() => setEditingRoom(row)}
        >
          Edit
        </Button>
      )
    }
  ];

  return (
    <Card className={styles.section}>
      <div className={styles.sectionHeader}>
        <Bed size={20} />
        <h3>Room Configuration</h3>
      </div>

      <Table 
        columns={columns} 
        data={rooms} 
        emptyMessage="No rooms configured"
      />

      <Modal
        isOpen={!!editingRoom}
        onClose={() => setEditingRoom(null)}
        title={`Edit Room ${editingRoom?.number}`}
        size="medium"
      >
        {editingRoom && (
          <RoomEditForm 
            room={editingRoom} 
            onSave={handleSaveRoom}
            onClose={() => setEditingRoom(null)}
          />
        )}
      </Modal>
    </Card>
  );
}

function RoomEditForm({ room, onSave, onClose }) {
  const [formData, setFormData] = useState(room);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.roomForm}>
      <div className={styles.formGrid}>
        <Input
          label="Room Number"
          value={formData.number}
          onChange={(e) => setFormData({ ...formData, number: e.target.value })}
        />
        <Input
          label="Room Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
        <Select
          label="Room Type"
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          options={[
            { value: 'standard', label: 'Standard' },
            { value: 'deluxe', label: 'Deluxe' },
            { value: 'suite', label: 'Suite' },
            { value: 'family', label: 'Family' }
          ]}
        />
        <Input
          label="Rate per Night"
          type="number"
          value={formData.rate}
          onChange={(e) => setFormData({ ...formData, rate: parseFloat(e.target.value) })}
        />
        <Select
          label="Capacity"
          value={formData.capacity}
          onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
          options={[1, 2, 3, 4, 5, 6].map(n => ({ value: n, label: `${n} guest${n > 1 ? 's' : ''}` }))}
        />
      </div>
      <div className={styles.formActions}>
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary">Save Changes</Button>
      </div>
    </form>
  );
}

function UsersSection() {
  const { users, addUser, updateUser, deleteUser } = useSettings();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showPassword, setShowPassword] = useState({});
  const toast = useToast();

  const handleAddUser = (userData) => {
    addUser(userData);
    setShowAddModal(false);
    toast.success('User added successfully');
  };

  const handleUpdateUser = (userData) => {
    updateUser(userData.id, userData);
    setEditingUser(null);
    toast.success('User updated successfully');
  };

  const handleDeleteUser = (userId) => {
    if (users.length <= 1) {
      toast.error('Cannot delete the last user');
      return;
    }
    deleteUser(userId);
    toast.success('User deleted');
  };

  const columns = [
    {
      key: 'name',
      title: 'Name',
      render: (_, row) => (
        <div className={styles.userCell}>
          <div className={styles.userAvatar}>
            {row.name.split(' ').map(n => n[0]).join('')}
          </div>
          <span>{row.name}</span>
        </div>
      )
    },
    {
      key: 'email',
      title: 'Email'
    },
    {
      key: 'role',
      title: 'Role',
      render: (_, row) => (
        <span className={styles.roleBadge}>{row.role}</span>
      )
    },
    {
      key: 'password',
      title: 'Password',
      render: (_, row) => (
        <span className={styles.password}>
          {showPassword[row.id] ? row.password : '••••••••'}
          <button 
            className={styles.showPassword}
            onClick={() => setShowPassword({ ...showPassword, [row.id]: !showPassword[row.id] })}
          >
            {showPassword[row.id] ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </span>
      )
    },
    {
      key: 'actions',
      title: '',
      align: 'right',
      render: (_, row) => (
        <div className={styles.userActions}>
          <Button 
            size="small" 
            variant="ghost" 
            icon={Edit2}
            onClick={() => setEditingUser(row)}
          >
            Edit
          </Button>
          <Button 
            size="small" 
            variant="ghost" 
            icon={Trash2}
            onClick={() => handleDeleteUser(row.id)}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];

  return (
    <Card className={styles.section}>
      <div className={styles.sectionHeader}>
        <Users size={20} />
        <h3>User Management</h3>
        <Button 
          size="small" 
          icon={Plus}
          onClick={() => setShowAddModal(true)}
          className={styles.addBtn}
        >
          Add User
        </Button>
      </div>

      <Table 
        columns={columns} 
        data={users} 
        emptyMessage="No users configured"
      />

      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New User"
        size="medium"
      >
        <UserForm onSave={handleAddUser} onClose={() => setShowAddModal(false)} />
      </Modal>

      <Modal
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        title="Edit User"
        size="medium"
      >
        {editingUser && (
          <UserForm 
            user={editingUser} 
            onSave={handleUpdateUser} 
            onClose={() => setEditingUser(null)} 
          />
        )}
      </Modal>
    </Card>
  );
}

function UserForm({ user, onSave, onClose }) {
  const [formData, setFormData] = useState(user || {
    name: '',
    email: '',
    role: 'receptionist',
    password: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      return;
    }
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.userForm}>
      <div className={styles.formGrid}>
        <Input
          label="Full Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
        <Select
          label="Role"
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
          options={[
            { value: 'admin', label: 'Administrator' },
            { value: 'receptionist', label: 'Receptionist' }
          ]}
        />
        <Input
          label="Password"
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
        />
      </div>
      <div className={styles.formActions}>
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary">
          {user ? 'Update User' : 'Add User'}
        </Button>
      </div>
    </form>
  );
}

function CurrencySection() {
  const { settings, updateSettings } = useSettings();
  const [formData, setFormData] = useState({
    currency: settings.currency,
    currencySymbol: settings.currencySymbol,
    taxRate: settings.taxRate
  });
  const toast = useToast();

  const handleSave = () => {
    updateSettings(formData);
    toast.success('Currency settings saved');
  };

  return (
    <Card className={styles.section}>
      <div className={styles.sectionHeader}>
        <DollarSign size={20} />
        <h3>Currency & Tax</h3>
      </div>

      <div className={styles.formGrid}>
        <Select
          label="Currency"
          value={formData.currency}
          onChange={(e) => {
            const symbols = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', INR: '₹', AUD: 'A$' };
            setFormData({ 
              ...formData, 
              currency: e.target.value,
              currencySymbol: symbols[e.target.value] || '$'
            });
          }}
          options={[
            { value: 'USD', label: 'US Dollar (USD)' },
            { value: 'EUR', label: 'Euro (EUR)' },
            { value: 'GBP', label: 'British Pound (GBP)' },
            { value: 'JPY', label: 'Japanese Yen (JPY)' },
            { value: 'INR', label: 'Indian Rupee (INR)' },
            { value: 'AUD', label: 'Australian Dollar (AUD)' }
          ]}
        />
        <Input
          label="Tax Rate (%)"
          type="number"
          min="0"
          max="100"
          step="0.1"
          value={formData.taxRate}
          onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
        />
      </div>

      <div className={styles.sectionActions}>
        <Button variant="primary" icon={Save} onClick={handleSave}>
          Save Settings
        </Button>
      </div>
    </Card>
  );
}

function TariffSection() {
  const { settings, updateSettings } = useSettings();
  const { formatCurrency } = useSettings();
  const [tariffs, setTariffs] = useState(settings.tariffs || [
    { id: '1', name: 'Standard Room', rackRate: 2500, discountedRate: 2200 },
    { id: '2', name: 'Deluxe Room', rackRate: 4500, discountedRate: 4000 },
    { id: '3', name: 'Suite', rackRate: 7500, discountedRate: 6500 },
    { id: '4', name: 'Family Room', rackRate: 5500, discountedRate: 4800 }
  ]);
  const toast = useToast();

  const handleSave = () => {
    updateSettings({ ...settings, tariffs });
    toast.success('Tariff slabs saved successfully');
  };

  const handleRateChange = (id, field, value) => {
    setTariffs(tariffs.map(t => 
      t.id === id ? { ...t, [field]: parseFloat(value) || 0 } : t
    ));
  };

  const getDiscountPercent = (rackRate, discountedRate) => {
    if (rackRate === 0) return 0;
    return Math.round(((rackRate - discountedRate) / rackRate) * 100);
  };

  return (
    <Card className={styles.section}>
      <div className={styles.sectionHeader}>
        <DollarSign size={20} />
        <h3>Tariff Slabs</h3>
      </div>

      <p className={styles.sectionDesc}>
        Set rack rates and discounted rates for each room type. The discount will be available during check-in.
      </p>

      <table className={styles.tariffTable}>
        <thead>
          <tr>
            <th>Room Type</th>
            <th>Rack Rate</th>
            <th>Discounted Rate</th>
            <th>Discount %</th>
          </tr>
        </thead>
        <tbody>
          {tariffs.map((tariff) => (
            <tr key={tariff.id}>
              <td>{tariff.name}</td>
              <td>
                <input
                  type="number"
                  value={tariff.rackRate}
                  onChange={(e) => handleRateChange(tariff.id, 'rackRate', e.target.value)}
                  className={styles.rateInput}
                />
              </td>
              <td>
                <input
                  type="number"
                  value={tariff.discountedRate}
                  onChange={(e) => handleRateChange(tariff.id, 'discountedRate', e.target.value)}
                  className={styles.rateInput}
                />
              </td>
              <td>
                <span className={styles.discountBadge}>
                  {getDiscountPercent(tariff.rackRate, tariff.discountedRate)}% OFF
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className={styles.sectionActions}>
        <Button variant="primary" icon={Save} onClick={handleSave}>
          Save Tariffs
        </Button>
      </div>
    </Card>
  );
}
