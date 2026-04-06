import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { Card, Button, Input } from '../components/common';
import { formatGuestName } from '../utils/formatters';
import { formatDate, getToday } from '../utils/dateUtils';
import { Bed, Users, Calendar, DollarSign, TrendingUp } from 'lucide-react';
import styles from './Reports.module.css';

const COLORS = ['#1c4154', '#D4A574', '#4A90D9', '#E85D4C', '#8B5CF6'];

export default function Reports() {
  const { formatCurrency } = useSettings();
  const [selectedReport, setSelectedReport] = useState('occupancy');
  const [dateRange, setDateRange] = useState({ start: getToday(), end: getToday() });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Reports</h2>
          <p className={styles.subtitle}>Analytics and insights for your hotel</p>
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.reportTabs}>
          {[
            { id: 'occupancy', label: 'Occupancy', icon: Bed },
            { id: 'checkin', label: 'Check-In', icon: Users },
            { id: 'arrival', label: 'Arrival', icon: Calendar },
            { id: 'revenue', label: 'Revenue', icon: DollarSign },
            { id: 'ota', label: 'OTA Bookings', icon: TrendingUp }
          ].map((report) => (
            <button
              key={report.id}
              className={`${styles.reportTab} ${selectedReport === report.id ? styles.active : ''}`}
              onClick={() => setSelectedReport(report.id)}
            >
              <report.icon size={18} />
              {report.label}
            </button>
          ))}
        </div>

        <div className={styles.reportContent}>
          <div className={styles.reportHeader}>
            <div className={styles.dateRange}>
              <Input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              />
              <span>to</span>
              <Input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              />
            </div>
            <Button variant="secondary">Export</Button>
          </div>

          {selectedReport === 'occupancy' && <OccupancyReport />}
          {selectedReport === 'checkin' && <CheckInReport />}
          {selectedReport === 'arrival' && <ArrivalReport />}
          {selectedReport === 'revenue' && <RevenueReport />}
          {selectedReport === 'ota' && <OTAReport />}
        </div>
      </div>
    </div>
  );
}

function OccupancyReport() {
  const { rooms = [], reservations = [] } = useApp();
  const { formatCurrency } = useSettings();

  const stats = useMemo(() => {
    const totalRooms = rooms.length || 1;
    const occupied = reservations.filter(r => r && r.status === 'checked_in').length;
    const occupancyRate = totalRooms > 0 ? (occupied / totalRooms) * 100 : 0;
    
    const avgRate = rooms.length > 0 ? rooms.reduce((sum, r) => sum + (r.rate || 0), 0) / rooms.length : 0;
    const adr = avgRate * (occupancyRate / 100);
    const revpar = avgRate * (occupancyRate / 100);

    const weeklyData = [
      { day: 'Mon', occupancy: 72 },
      { day: 'Tue', occupancy: 85 },
      { day: 'Wed', occupancy: 78 },
      { day: 'Thu', occupancy: 90 },
      { day: 'Fri', occupancy: 95 },
      { day: 'Sat', occupancy: 88 },
      { day: 'Sun', occupancy: 65 }
    ];

    return { totalRooms, occupied, occupancyRate, weeklyData, adr, revpar };
  }, [rooms, reservations]);

  return (
    <div className={styles.report}>
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <Bed size={24} />
          <div>
            <span className={styles.statValue}>{Math.round(stats.occupancyRate)}%</span>
            <span className={styles.statLabel}>Occupancy Rate</span>
          </div>
        </div>
        <div className={styles.statCard}>
          <DollarSign size={24} />
          <div>
            <span className={styles.statValue}>{formatCurrency(stats.adr)}</span>
            <span className={styles.statLabel}>ADR</span>
          </div>
        </div>
        <div className={styles.statCard}>
          <TrendingUp size={24} />
          <div>
            <span className={styles.statValue}>{formatCurrency(stats.revpar)}</span>
            <span className={styles.statLabel}>RevPAR</span>
          </div>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <Card className={styles.chartCard}>
          <h3>Weekly Occupancy Trend</h3>
          <div className={styles.chartPlaceholder}>
            <div className={styles.barChart}>
              {stats.weeklyData.map((item, i) => (
                <div key={item.day} className={styles.barContainer}>
                  <div className={styles.bar} style={{ height: `${item.occupancy}%` }}>
                    <span className={styles.barValue}>{item.occupancy}%</span>
                  </div>
                  <span className={styles.barLabel}>{item.day}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <h3>Room Statistics</h3>
          <div className={styles.statsList}>
            <div className={styles.statsListItem}>
              <span>Total Rooms</span>
              <span className={styles.statsListValue}>{stats.totalRooms}</span>
            </div>
            <div className={styles.statsListItem}>
              <span>Occupied</span>
              <span className={styles.statsListValue}>{stats.occupied}</span>
            </div>
            <div className={styles.statsListItem}>
              <span>Available</span>
              <span className={styles.statsListValue}>{stats.totalRooms - stats.occupied}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function CheckInReport() {
  const { reservations = [], guests = [], rooms = [] } = useApp();
  const { formatCurrency } = useSettings();

  const checkIns = useMemo(() => {
    return (reservations || [])
      .filter(r => r && r.status === 'checked_in')
      .sort((a, b) => new Date(b.checkIn || 0) - new Date(a.checkIn || 0));
  }, [reservations]);

  const totalRevenue = checkIns.reduce((sum, r) => sum + (r.totalAmount || 0), 0);

  return (
    <div className={styles.report}>
      <div className={styles.summaryRow}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{checkIns.length}</span>
          <span className={styles.summaryLabel}>Total Check-Ins</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{formatCurrency(totalRevenue)}</span>
          <span className={styles.summaryLabel}>Total Revenue</span>
        </div>
      </div>

      <Card>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th>Guest</th>
              <th>Room</th>
              <th>Check-In</th>
              <th>Check-Out</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {checkIns.map((checkIn) => {
              const guest = (guests || []).find(g => g && g.id === checkIn.guestId);
              const room = (rooms || []).find(r => r && r.id === checkIn.roomId);
              return (
                <tr key={checkIn.id}>
                  <td>{guest ? `${guest.firstName} ${guest.lastName}` : 'Unknown'}</td>
                  <td>Room {room?.number || 'N/A'}</td>
                  <td>{formatDate(checkIn.checkIn)}</td>
                  <td>{formatDate(checkIn.checkOut)}</td>
                  <td>{formatCurrency(checkIn.totalAmount || 0)}</td>
                </tr>
              );
            })}
            {checkIns.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>No check-ins found</td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function ArrivalReport() {
  const { reservations = [], guests = [], rooms = [] } = useApp();
  const { formatCurrency } = useSettings();

  const arrivals = useMemo(() => {
    const today = getToday();
    return (reservations || [])
      .filter(r => r && (r.status === 'confirmed' || r.status === 'tentative') && r.checkIn >= today)
      .sort((a, b) => new Date(a.checkIn || 0) - new Date(b.checkIn || 0));
  }, [reservations]);

  const expectedRevenue = arrivals.reduce((sum, r) => sum + (r.totalAmount || 0), 0);
  const depositsReceived = arrivals.reduce((sum, r) => sum + (r.paidAmount || 0), 0);

  return (
    <div className={styles.report}>
      <div className={styles.summaryRow}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{arrivals.length}</span>
          <span className={styles.summaryLabel}>Upcoming Arrivals</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{formatCurrency(expectedRevenue)}</span>
          <span className={styles.summaryLabel}>Expected Revenue</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{formatCurrency(depositsReceived)}</span>
          <span className={styles.summaryLabel}>Deposits Received</span>
        </div>
      </div>

      <Card>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th>Guest</th>
              <th>Room</th>
              <th>Arrival Date</th>
              <th>Departure</th>
              <th>Deposit</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {arrivals.map((arrival) => {
              const guest = (guests || []).find(g => g && g.id === arrival.guestId);
              const room = (rooms || []).find(r => r && r.id === arrival.roomId);
              return (
                <tr key={arrival.id}>
                  <td>{guest ? `${guest.firstName} ${guest.lastName}` : 'Unknown'}</td>
                  <td>Room {room?.number || 'N/A'}</td>
                  <td>{formatDate(arrival.checkIn)}</td>
                  <td>{formatDate(arrival.checkOut)}</td>
                  <td>{formatCurrency(arrival.paidAmount || 0)}</td>
                  <td>{formatCurrency((arrival.totalAmount || 0) - (arrival.paidAmount || 0))}</td>
                </tr>
              );
            })}
            {arrivals.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No upcoming arrivals</td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function RevenueReport() {
  const { reservations = [], minibarCharges = [], extraCharges = [] } = useApp();
  const { formatCurrency } = useSettings();

  const revenueData = useMemo(() => {
    const roomRevenue = (reservations || []).reduce((sum, r) => sum + (r.totalAmount || 0), 0);
    const minibarRevenue = (minibarCharges || []).reduce((sum, c) => sum + (c.amount || 0), 0);
    const extrasRevenue = (extraCharges || []).reduce((sum, e) => sum + (e.amount || 0), 0);

    return [
      { name: 'Room Revenue', value: roomRevenue },
      { name: 'Minibar', value: minibarRevenue },
      { name: 'Extra Services', value: extrasRevenue }
    ];
  }, [reservations, minibarCharges, extraCharges]);

  const totalRevenue = revenueData.reduce((sum, r) => sum + r.value, 0);

  return (
    <div className={styles.report}>
      <div className={styles.summaryRow}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{formatCurrency(totalRevenue)}</span>
          <span className={styles.summaryLabel}>Total Revenue</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{formatCurrency(totalRevenue * 0.82)}</span>
          <span className={styles.summaryLabel}>Net Revenue (after tax)</span>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <Card className={styles.chartCard}>
          <h3>Revenue by Category</h3>
          <div className={styles.revenueBars}>
            {revenueData.map((item, index) => (
              <div key={item.name} className={styles.revenueBarItem}>
                <div className={styles.revenueBarLabel}>
                  <span>{item.name}</span>
                  <span className={styles.revenueBarValue}>{formatCurrency(item.value)}</span>
                </div>
                <div className={styles.revenueBarTrack}>
                  <div 
                    className={styles.revenueBarFill} 
                    style={{ 
                      width: `${totalRevenue > 0 ? (item.value / totalRevenue) * 100 : 0}%`,
                      backgroundColor: COLORS[index % COLORS.length]
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <h3>Revenue Distribution</h3>
          <div className={styles.pieChart}>
            {revenueData.map((item, index) => (
              <div key={item.name} className={styles.pieItem}>
                <div className={styles.pieColor} style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className={styles.pieLabel}>{item.name}</span>
                <span className={styles.pieValue}>
                  {totalRevenue > 0 ? Math.round((item.value / totalRevenue) * 100) : 0}%
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function OTAReport() {
  const { reservations = [] } = useApp();
  const { formatCurrency } = useSettings();

  const otaData = useMemo(() => {
    const sourceStats = {};
    (reservations || []).forEach(r => {
      const source = r.bookingSource || 'direct';
      if (!sourceStats[source]) {
        sourceStats[source] = { count: 0, revenue: 0 };
      }
      sourceStats[source].count += 1;
      sourceStats[source].revenue += r.totalAmount || 0;
    });

    return Object.entries(sourceStats).map(([source, data]) => ({
      source: getSourceLabel(source),
      count: data.count,
      revenue: data.revenue
    }));
  }, [reservations]);

  const totalBookings = otaData.reduce((sum, d) => sum + d.count, 0);
  const totalRevenue = otaData.reduce((sum, d) => sum + d.revenue, 0);

  return (
    <div className={styles.report}>
      <div className={styles.summaryRow}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{totalBookings}</span>
          <span className={styles.summaryLabel}>Total Bookings</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{formatCurrency(totalRevenue)}</span>
          <span className={styles.summaryLabel}>Total Revenue</span>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <Card className={styles.chartCard}>
          <h3>Bookings by Source</h3>
          <div className={styles.revenueBars}>
            {otaData.map((item, index) => (
              <div key={item.source} className={styles.revenueBarItem}>
                <div className={styles.revenueBarLabel}>
                  <span>{item.source}</span>
                  <span className={styles.revenueBarValue}>{item.count} bookings</span>
                </div>
                <div className={styles.revenueBarTrack}>
                  <div 
                    className={styles.revenueBarFill} 
                    style={{ 
                      width: `${totalBookings > 0 ? (item.count / totalBookings) * 100 : 0}%`,
                      backgroundColor: COLORS[index % COLORS.length]
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <h3>Revenue by Source</h3>
          <div className={styles.pieChart}>
            {otaData.map((item, index) => (
              <div key={item.source} className={styles.pieItem}>
                <div className={styles.pieColor} style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className={styles.pieLabel}>{item.source}</span>
                <span className={styles.pieValue}>
                  {totalRevenue > 0 ? Math.round((item.revenue / totalRevenue) * 100) : 0}%
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function getSourceLabel(source) {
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
