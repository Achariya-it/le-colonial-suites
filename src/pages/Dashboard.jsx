import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { RoomGrid, SnapshotCards, ActivityFeed, RevenueChart } from '../components/dashboard';
import { Card, Modal, Badge, Button } from '../components/common';
import { formatDate, formatDateRange, isDepartingToday, isArrivingToday, getNights, getDaysInMonth, getFirstDayOfMonth } from '../utils/dateUtils';
import { Users, Mail, Phone, CreditCard, Calendar, Bed, UserCheck, LogOut, ChevronLeft, ChevronRight, GripVertical, RotateCcw, Check } from 'lucide-react';
import { roomTypes } from '../data/mockData';
import styles from './Dashboard.module.css';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export default function Dashboard() {
  const { rooms, reservations, guests, activityLog, revenueData } = useApp();
  const { formatCurrency } = useSettings();
  const navigate = useNavigate();
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(false);
  
  const today = new Date();
  const [calendarMonth, setCalendarMonth] = useState(today.getMonth());
  const [calendarYear, setCalendarYear] = useState(today.getFullYear());

  const defaultWidgets = ['snapshot', 'roomGrid', 'calendar', 'revenue', 'activity'];
  const [widgetOrder, setWidgetOrder] = useLocalStorage('dashboard-widgets', defaultWidgets);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setWidgetOrder((items) => {
        const oldIndex = items.indexOf(active.id);
        const newIndex = items.indexOf(over?.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const resetWidgets = () => {
    setWidgetOrder(defaultWidgets);
  };

  function SortableWidget({ id, children }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
      zIndex: isDragging ? 1000 : 'auto',
    };
    return (
      <div ref={setNodeRef} style={style} className={styles.sortableWidget}>
        {isCustomizing && (
          <div className={styles.dragHandle} {...attributes} {...listeners}>
            <GripVertical size={20} />
          </div>
        )}
        {children}
      </div>
    );
  }

  const stats = {
    totalRooms: rooms.length,
    availableRooms: rooms.filter(r => r.status === 'available').length,
    occupiedRooms: reservations.filter(r => r.status === 'checked_in').length,
    dirtyRooms: rooms.filter(r => r.status === 'dirty').length,
    maintenanceRooms: rooms.filter(r => r.status === 'maintenance').length,
    arrivals: reservations.filter(r => (r.status === 'confirmed' || r.status === 'checked_in') && isArrivingToday(r.checkIn)).length,
    departures: reservations.filter(r => r.status === 'checked_in' && isDepartingToday(r.checkOut)).length,
    occupancyRate: 0,
    pendingPayments: 0,
    totalRevenue: 0
  };

  stats.occupancyRate = stats.totalRooms > 0 ? Math.round((stats.occupiedRooms / stats.totalRooms) * 100) : 0;
  stats.pendingPayments = reservations
    .filter(r => r.status === 'checked_in' && r.paidAmount < r.totalAmount)
    .reduce((sum, r) => sum + (r.totalAmount - r.paidAmount), 0);

  const handleRoomClick = (room) => {
    setSelectedRoom(room);
    setShowRoomModal(true);
  };

  const getRoomStatus = (room) => {
    const checkedInRes = reservations.find(r => r.roomId === room.id && r.status === 'checked_in');
    if (checkedInRes) return 'occupied';
    
    const arrivingRes = reservations.find(r => r.roomId === room.id && (r.status === 'confirmed' || r.status === 'tentative') && isArrivingToday(r.checkIn));
    if (arrivingRes) return 'arriving';
    
    return room.status;
  };

  const getRoomGuest = (room) => {
    const reservation = reservations.find(r => r.roomId === room.id && r.status === 'checked_in');
    if (reservation) {
      return guests.find(g => g.id === reservation.guestId);
    }
    return null;
  };

  const getArrivingGuest = (room) => {
    const reservation = reservations.find(r => r.roomId === room.id && (r.status === 'confirmed' || r.status === 'tentative') && isArrivingToday(r.checkIn));
    if (reservation) {
      return { guest: guests.find(g => g.id === reservation.guestId), reservation };
    }
    return null;
  };

  const getGuestReservation = (room) => {
    return reservations.find(r => r.roomId === room.id && r.status === 'checked_in');
  };

  const handleCheckIn = () => {
    const arrivingInfo = getArrivingGuest(selectedRoom);
    if (arrivingInfo) {
      setShowRoomModal(false);
      navigate('/reservations', { state: { checkInReservation: arrivingInfo.reservation } });
    }
  };

  return (
    <div className={styles.dashboard}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.greeting}>Good morning</h2>
          <p className={styles.subGreeting}>Here's what's happening at Le Colonial Suites today.</p>
        </div>
        <div className={styles.headerActions}>
          <Button 
            variant={isCustomizing ? 'primary' : 'secondary'} 
            onClick={() => setIsCustomizing(!isCustomizing)}
            icon={isCustomizing ? Check : GripVertical}
          >
            {isCustomizing ? 'Done' : 'Customize'}
          </Button>
          {isCustomizing && (
            <Button variant="ghost" onClick={resetWidgets} icon={RotateCcw}>
              Reset
            </Button>
          )}
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={widgetOrder} strategy={rectSortingStrategy}>
          {widgetOrder.map((widgetId) => (
            <SortableWidget key={widgetId} id={widgetId}>
              {widgetId === 'snapshot' && <SnapshotCards stats={stats} />}
              
              {widgetId === 'roomGrid' && (
                <Card title="Room Status" padding="none" className={styles.roomGridCard}>
                  <div className={styles.roomGridHeader}>
                    <div className={styles.legend}>
                      <span className={styles.legendItem}>
                        <span className={`${styles.legendDot} ${styles.available}`} />
                        Available
                      </span>
                      <span className={styles.legendItem}>
                        <span className={`${styles.legendDot} ${styles.occupied}`} />
                        Occupied
                      </span>
                      <span className={styles.legendItem}>
                        <span className={`${styles.legendDot} ${styles.dirty}`} />
                        Dirty
                      </span>
                      <span className={styles.legendItem}>
                        <span className={`${styles.legendDot} ${styles.maintenance}`} />
                        Maintenance
                      </span>
                    </div>
                  </div>
                  <RoomGrid onRoomClick={handleRoomClick} />
                </Card>
              )}

              {widgetId === 'calendar' && (
                <Card title="Booking Calendar" padding="md" className={styles.calendarCard}>
                  <div className={styles.calendarHeader}>
                    <button className={styles.calendarNav} onClick={() => { if(calendarMonth === 0) {setCalendarMonth(11); setCalendarYear(y => y - 1);} else setCalendarMonth(m => m - 1); }}>
                      <ChevronLeft size={18} />
                    </button>
                    <span className={styles.calendarMonth}>
                      {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][calendarMonth]} {calendarYear}
                    </span>
                    <button className={styles.calendarNav} onClick={() => { if(calendarMonth === 11) {setCalendarMonth(0); setCalendarYear(y => y + 1);} else setCalendarMonth(m => m + 1); }}>
                      <ChevronRight size={18} />
                    </button>
                  </div>
                  <div className={styles.calendarDays}>
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                      <span key={d} className={styles.calendarDayLabel}>{d}</span>
                    ))}
                  </div>
                  <div className={styles.calendarGrid}>
                    {(() => {
                      const daysInMonth = getDaysInMonth(calendarYear, calendarMonth);
                      const firstDay = getFirstDayOfMonth(calendarYear, calendarMonth);
                      const days = [];
                      for(let i = 0; i < firstDay; i++) days.push(null);
                      for(let i = 1; i <= daysInMonth; i++) days.push(i);
                      return days.map((day, idx) => {
                        const date = day ? new Date(calendarYear, calendarMonth, day) : null;
                        const dayReservations = date ? reservations.filter(r => {
                          const checkIn = new Date(r.checkIn);
                          const checkOut = new Date(r.checkOut);
                          return date >= checkIn && date < checkOut;
                        }) : [];
                        const isToday = day === today.getDate() && calendarMonth === today.getMonth() && calendarYear === today.getFullYear();
                        return (
                          <div key={idx} className={`${styles.calendarCell} ${isToday ? styles.calendarCellToday : ''}`}>
                            {day && (
                              <>
                                <span className={styles.calendarDayNum}>{day}</span>
                                {dayReservations.slice(0, 2).map(res => {
                                  const room = rooms.find(r => r.id === res.roomId);
                                  const guest = guests.find(g => g.id === res.guestId);
                                  return (
                                    <div key={res.id} className={styles.calendarBooking}>
                                      <span>R{room?.number}: {guest?.firstName}</span>
                                    </div>
                                  );
                                })}
                                {dayReservations.length > 2 && <span className={styles.calendarMore}>+{dayReservations.length - 2}</span>}
                              </>
                            )}
                          </div>
                        );
                      });
                    })()}
                  </div>
                </Card>
              )}

              {widgetId === 'revenue' && <RevenueChart data={revenueData} />}
              
              {widgetId === 'activity' && <ActivityFeed activities={activityLog.slice(0, 8)} />}
            </SortableWidget>
          ))}
        </SortableContext>
      </DndContext>

      <Modal
        isOpen={showRoomModal}
        onClose={() => setShowRoomModal(false)}
        title={`Room ${selectedRoom?.number}`}
        subtitle={roomTypes[selectedRoom?.type]?.name}
        size="medium"
      >
        {selectedRoom && (
          <div className={styles.roomModal}>
            {(() => {
              const roomStatus = getRoomStatus(selectedRoom);
              const currentGuest = getRoomGuest(selectedRoom);
              const arrivingInfo = getArrivingGuest(selectedRoom);
              
              return (
                <>
                  <div className={styles.roomStatusSection}>
                    <Badge variant={
                      roomStatus === 'available' ? 'success' :
                      roomStatus === 'occupied' ? 'info' :
                      roomStatus === 'arriving' ? 'warning' :
                      roomStatus === 'dirty' ? 'warning' : 'error'
                    } size="large">
                      {roomStatus === 'available' ? 'Available' :
                       roomStatus === 'occupied' ? 'Occupied' :
                       roomStatus === 'arriving' ? 'Arriving Today' :
                       roomStatus === 'dirty' ? 'Needs Cleaning' : 'Maintenance'}
                    </Badge>
                    <span className={styles.roomRate}>
                      {formatCurrency(selectedRoom.rate)} / night
                    </span>
                  </div>

                  <div className={styles.roomDetails}>
                    <div className={styles.detailRow}>
                      <Bed size={18} />
                      <span>Floor {selectedRoom.floor} • {selectedRoom.capacity} guests max</span>
                    </div>
                    <div className={styles.detailRow}>
                      <Calendar size={18} />
                      <span>{roomTypes[selectedRoom.type]?.name}</span>
                    </div>
                  </div>

                  {currentGuest && (
                    <div className={styles.guestSection}>
                      <h4>Current Guest</h4>
                      <div className={styles.guestCard}>
                        <div className={styles.guestAvatar}>
                          <Users size={24} />
                        </div>
                        <div className={styles.guestInfo}>
                          <span className={styles.guestName}>
                            {currentGuest.firstName} {currentGuest.lastName}
                          </span>
                          <span className={styles.guestContact}>
                            <Mail size={14} /> {currentGuest.email}
                          </span>
                          <span className={styles.guestContact}>
                            <Phone size={14} /> {currentGuest.phone}
                          </span>
                        </div>
                      </div>

                      {getGuestReservation(selectedRoom) && (
                        <div className={styles.reservationInfo}>
                          <div className={styles.resInfoRow}>
                            <span>Check-in</span>
                            <span>{formatDate(getGuestReservation(selectedRoom).checkIn)}</span>
                          </div>
                          <div className={styles.resInfoRow}>
                            <span>Check-out</span>
                            <span>{formatDate(getGuestReservation(selectedRoom).checkOut)}</span>
                          </div>
                          <div className={styles.resInfoRow}>
                            <span>Nights</span>
                            <span>{getNights(getGuestReservation(selectedRoom).checkIn, getGuestReservation(selectedRoom).checkOut)}</span>
                          </div>
                          <div className={styles.resInfoRow}>
                            <span>Balance</span>
                            <span className={styles.balance}>
                              {formatCurrency(getGuestReservation(selectedRoom).totalAmount - getGuestReservation(selectedRoom).paidAmount)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {arrivingInfo && !currentGuest && (
                    <div className={styles.guestSection}>
                      <h4>Arriving Guest</h4>
                      <div className={styles.guestCard}>
                        <div className={styles.guestAvatar}>
                          <Users size={24} />
                        </div>
                        <div className={styles.guestInfo}>
                          <span className={styles.guestName}>
                            {arrivingInfo.guest?.firstName} {arrivingInfo.guest?.lastName}
                          </span>
                          <span className={styles.guestContact}>
                            <Mail size={14} /> {arrivingInfo.guest?.email || 'N/A'}
                          </span>
                          <span className={styles.guestContact}>
                            <Phone size={14} /> {arrivingInfo.guest?.phone || 'N/A'}
                          </span>
                        </div>
                      </div>
                      <div className={styles.reservationInfo}>
                        <div className={styles.resInfoRow}>
                          <span>Check-in</span>
                          <span>{formatDate(arrivingInfo.reservation.checkIn)}</span>
                        </div>
                        <div className={styles.resInfoRow}>
                          <span>Check-out</span>
                          <span>{formatDate(arrivingInfo.reservation.checkOut)}</span>
                        </div>
                        <div className={styles.resInfoRow}>
                          <span>Nights</span>
                          <span>{getNights(arrivingInfo.reservation.checkIn, arrivingInfo.reservation.checkOut)}</span>
                        </div>
                        <div className={styles.resInfoRow}>
                          <span>Balance</span>
                          <span className={styles.balance}>
                            {formatCurrency(arrivingInfo.reservation.totalAmount - arrivingInfo.reservation.paidAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className={styles.roomActions}>
                    {(roomStatus === 'available' || roomStatus === 'arriving') && arrivingInfo && (
                      <Button variant="primary" fullWidth icon={UserCheck} onClick={handleCheckIn}>
                        Check In Guest
                      </Button>
                    )}
                    {roomStatus === 'available' && !arrivingInfo && (
                      <Button variant="primary" fullWidth onClick={() => navigate('/reservations')}>
                        Create Reservation
                      </Button>
                    )}
                    {roomStatus === 'occupied' && (
                      <>
                        <Button variant="primary" fullWidth onClick={() => navigate('/invoices')}>
                          View Folio
                        </Button>
                        <Button variant="secondary" fullWidth icon={LogOut} onClick={() => navigate('/checkout')}>
                          Check Out
                        </Button>
                      </>
                    )}
                    {roomStatus === 'dirty' && (
                      <Button variant="primary" fullWidth>
                        Mark as Clean
                      </Button>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </Modal>
    </div>
  );
}
