# StayEase - Hotel Management System

## Concept & Vision

StayEase is a modern, intuitive hotel management system designed for small to medium hotels. It combines the robust functionality of enterprise solutions like Hotelogix with a clean, elegant interface that feels premium yet approachable. The system evokes the warmth and sophistication of boutique hospitality — think a well-run boutique hotel lobby: refined, organized, and welcoming.

## Design Language

### Aesthetic Direction
Luxury boutique hotel aesthetic — warm neutrals with rich accent colors, subtle shadows creating depth, and elegant typography. The interface should feel like high-end hospitality, not sterile enterprise software.

### Color Palette
- **Primary**: `#1B4D3E` (Deep Forest Green — evokes trust, nature, premium)
- **Secondary**: `#D4A574` (Warm Gold/Tan — evokes luxury, warmth)
- **Accent**: `#E85D4C` (Coral Red — for alerts, important actions)
- **Background**: `#FAF8F5` (Warm Off-White)
- **Surface**: `#FFFFFF` (Pure White for cards)
- **Text Primary**: `#2D2D2D` (Charcoal)
- **Text Secondary**: `#6B6B6B` (Warm Gray)
- **Success**: `#2D8B6F` (Emerald)
- **Warning**: `#E5A836` (Amber)
- **Border**: `#E8E4DF` (Warm Light Gray)

### Typography
- **Headings**: `Playfair Display` (serif, elegant, timeless)
- **Body**: `Source Sans 3` (clean, highly readable)
- **Monospace/Data**: `JetBrains Mono` (for invoice numbers, room codes)

### Spatial System
- Base unit: 8px
- Card padding: 24px
- Section gaps: 32px
- Border radius: 12px (cards), 8px (buttons), 4px (inputs)

### Motion Philosophy
- **Entrance**: Cards fade-in with subtle upward motion (300ms ease-out)
- **State changes**: Smooth 200ms transitions for hover/active states
- **Modals**: Scale from 95% with fade (250ms)
- **Status updates**: Subtle pulse animation for new items

### Visual Assets
- **Icons**: Lucide React (consistent 24px stroke-width: 1.5)
- **Decorative**: Subtle geometric patterns in headers, thin divider lines
- **Empty states**: Custom illustrations with muted colors

## Layout & Structure

### Navigation
- **Sidebar** (240px, collapsible to 72px): Primary navigation
  - Dashboard (home icon)
  - Reservations (calendar icon)
  - Check-In/Out (user-check icon)
  - Guest Management (users icon)
  - Rooms (bed icon)
  - Minibar (coffee icon)
  - Invoices (file-text icon)
  - Reports (bar-chart icon)
  - Settings (settings icon)

### Header Bar
- Current date/time display
- Quick search (guest name, room number)
- Notifications bell
- User avatar with hotel name

### Main Content Area
- Page title with breadcrumb
- Action buttons (primary actions)
- Content cards with consistent padding
- Footer with pagination when needed

## Features & Interactions

### 1. Dashboard
**Purpose**: At-a-glance hotel status overview

**Components**:
- **Room Status Grid**: Visual grid showing all rooms with status colors
  - Green: Available
  - Blue: Occupied
  - Yellow: Check-out Today
  - Red: Out of Order
  - Purple: Reserved (arriving today)
- **Today's Snapshot Cards**:
  - Expected Arrivals (count + list preview)
  - Expected Departures (count + list preview)
  - Currently Occupied (percentage + count)
  - Pending Payments (amount)
- **Recent Activity Feed**: Real-time log of check-ins, check-outs, reservations
- **Revenue Chart**: Simple bar chart showing 7-day revenue trend

**Interactions**:
- Click room to open room details modal
- Click arrival/departure count to navigate to filtered list
- Hover cards for quick actions

### 2. Reservations
**Purpose**: Manage all bookings

**Features**:
- **Calendar View**: Monthly calendar showing reservations
- **List View**: Sortable table of all reservations
- **Quick Add**: Fast reservation creation modal

**Reservation Form**:
- Guest selection (existing or new)
- Room type & specific room assignment
- Check-in/Check-out dates
- Number of guests (adults/children)
- Rate plan selection
- Special requests textarea
- Payment status indicator

**States**:
- Confirmed (solid green)
- Tentative (dashed yellow)
- Cancelled (strikethrough, gray)
- No-Show (red alert badge)

### 3. Check-In/Check-Out

**Check-In Flow**:
1. Search/select reservation
2. Review guest details (editable)
3. Assign/confirm room
4. Collect ID document info (stored securely)
5. Set payment method
6. Review extras (extra bed, minibar items)
7. Generate welcome packet
8. Complete check-in

**Check-In Card**:
- Guest photo placeholder
- Room number prominent
- Stay dates
- Balance due
- Quick actions: Add Extra, Minibar, Print Key

**Check-Out Flow**:
1. Select room/guest
2. Review charges (room, extras, minibar, damages)
3. Apply payments/adjustments
4. Generate final invoice
5. Room status change to "Dirty" → "Clean" → "Available"

**Early/Late Charges**:
- Auto-calculate based on policy
- Manual adjustment option

### 4. Guest Management

**Guest Profile**:
- Personal info (name, email, phone, address)
- ID Document details (type, number, expiry)
- Preferences & notes
- Stay history with visit counts
- Total revenue generated
- Payment history
- Blacklist indicator

**Guest List**:
- Searchable, sortable table
- Quick filters: VIP, Corporate, Regular, Blacklisted
- Export to CSV

### 5. Room Management

**Room Types**:
- Standard, Deluxe, Suite, Family Room
- Base rate, capacity, amenities

**Individual Room Card**:
- Room number & type
- Current status with color coding
- Current guest (if occupied)
- Last cleaned date
- Maintenance notes

**Room Status Updates**:
- Click to cycle: Available → Occupied → Dirty → Cleaning → Clean → Available
- Manual override option

### 6. Minibar Management

**Per-Room Minibar View**:
- List of items with prices
- Quantity selector
- Add to charge button

**Item Categories**:
- Beverages (soft drinks, juices, water)
- Snacks
- Alcoholic drinks
- Instant consumables

**Stock Management**:
- Current stock levels
- Restock tracking
- Spoilage recording

### 7. Extra Services

**Available Extras**:
- Extra Bed (+$25/night)
- Extra Pillow (free)
- Late Check-out (+$50)
- Early Check-in (+$50)
- Airport Transfer
- Laundry Service
- Restaurant Charges

**Add Extra Flow**:
1. Select room/guest
2. Choose extra service
3. Set quantity/date
4. Confirm — adds to folio

### 8. Invoice & Billing

**Folio (Stay Ledger)**:
- Room charges (daily breakdown)
- Extra charges
- Minibar charges
- Taxes & fees
- Payments made
- Running balance

**Invoice Generation**:
- Professional invoice layout
- Hotel branding (name, address, logo)
- Itemized charges
- Payment summary
- Print-friendly format

**Invoice States**:
- Pending (open folio)
- Partially Paid
- Paid
- Overdue

### 9. Reports

**Check-In Report**:
- Date range selector
- Total check-ins
- List with: Guest name, Room, Date, Payment status
- Export to PDF/Excel

**Arrival Report**:
- Expected arrivals list
- Advance deposits status
- Cancellation predictions

**Occupancy Report**:
- Daily/Weekly/Monthly views
- Occupancy percentage
- ADR (Average Daily Rate)
- RevPAR (Revenue Per Available Room)
- Room type breakdown
- Visual charts

**Revenue Report**:
- Income by category
- Payment methods breakdown
- Outstanding balances

## Component Inventory

### Navigation Sidebar
- **Default**: Full width (240px), icons + labels
- **Collapsed**: Icons only (72px)
- **Active state**: Background highlight with left border accent
- **Hover**: Subtle background change

### Cards
- **Default**: White bg, subtle shadow, 12px radius
- **Hover** (if clickable): Lift with increased shadow
- **Loading**: Skeleton pulse animation
- **Empty**: Centered message with icon

### Buttons
- **Primary**: Forest green bg, white text, hover darkens
- **Secondary**: White bg, green border/text
- **Danger**: Coral red for destructive actions
- **Ghost**: Transparent, text only
- **States**: Disabled (50% opacity), Loading (spinner)

### Form Inputs
- **Default**: Light border, white bg
- **Focus**: Green border, subtle shadow
- **Error**: Red border, error message below
- **Disabled**: Gray bg

### Tables
- **Header**: Warm gray bg, bold text
- **Rows**: Alternating subtle backgrounds
- **Hover**: Full row highlight
- **Actions**: Icon buttons on row end

### Modals
- **Overlay**: Dark 50% opacity
- **Content**: Centered, white, 12px radius
- **Header**: Title + close button
- **Footer**: Action buttons right-aligned

### Status Badges
- **Available**: Green bg, dark green text
- **Occupied**: Blue bg, dark blue text
- **Dirty**: Orange bg, dark orange text
- **Maintenance**: Red bg, dark red text

### Notifications/Toasts
- **Success**: Green left border
- **Error**: Red left border
- **Warning**: Yellow left border
- **Info**: Blue left border

## Technical Approach

### Frontend
- **Framework**: React 18 with Vite
- **Routing**: React Router v6
- **State Management**: React Context + useReducer
- **Styling**: CSS Modules with CSS variables
- **Icons**: Lucide React
- **Charts**: Recharts (lightweight)
- **Date Handling**: date-fns

### Backend (Simulated)
- **API Simulation**: MSW (Mock Service Worker) or localStorage-based persistence
- **Data Persistence**: localStorage with JSON serialization
- **Structure**: RESTful API simulation

### Data Model

**Room**:
```typescript
{
  id: string;
  number: string;
  type: 'standard' | 'deluxe' | 'suite' | 'family';
  floor: number;
  status: 'available' | 'occupied' | 'dirty' | 'cleaning' | 'maintenance';
  rate: number;
  capacity: number;
}
```

**Guest**:
```typescript
{
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  idType: string;
  idNumber: string;
  notes: string;
  isVIP: boolean;
  isBlacklisted: boolean;
  createdAt: Date;
}
```

**Reservation**:
```typescript
{
  id: string;
  guestId: string;
  roomId: string;
  checkIn: Date;
  checkOut: Date;
  adults: number;
  children: number;
  status: 'confirmed' | 'tentative' | 'cancelled' | 'checked_in' | 'checked_out' | 'no_show';
  totalAmount: number;
  paidAmount: number;
  createdAt: Date;
}
```

**Invoice**:
```typescript
{
  id: string;
  reservationId: string;
  guestId: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  paidAmount: number;
  status: 'pending' | 'partial' | 'paid';
  createdAt: Date;
}
```

**InvoiceItem**:
```typescript
{
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  category: 'room' | 'extra' | 'minibar' | 'other';
}
```

**MinibarCharge**:
```typescript
{
  id: string;
  reservationId: string;
  roomId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  chargedAt: Date;
}
```

### File Structure
```
/src
  /components
    /common (Button, Card, Input, Modal, Table, Badge)
    /layout (Sidebar, Header, PageWrapper)
    /dashboard (RoomGrid, SnapshotCards, ActivityFeed)
    /reservations (ReservationForm, ReservationList, Calendar)
    /checkin (CheckInFlow, CheckOutFlow)
    /guests (GuestProfile, GuestList)
    /rooms (RoomCard, RoomStatus)
    /minibar (MinibarItems, ChargeForm)
    /invoices (Folio, InvoiceView)
    /reports (ReportCharts, DateRangePicker)
  /pages
    Dashboard.jsx
    Reservations.jsx
    CheckIn.jsx
    CheckOut.jsx
    Guests.jsx
    Rooms.jsx
    Minibar.jsx
    Extras.jsx
    Invoices.jsx
    Reports.jsx
  /context
    AppContext.jsx (global state)
    ReservationContext.jsx
  /hooks
    useLocalStorage.js
    useRoomStatus.js
  /utils
    dateUtils.js
    formatters.js
    constants.js
  /data
    mockData.js (seed data)
  /styles
    variables.css
    global.css
  App.jsx
  main.jsx
```

### Sample Data
Pre-populated with:
- 20 rooms across 4 floors (5 Standard, 8 Deluxe, 4 Suite, 3 Family)
- 15 guests with varied profiles
- 10 active/ upcoming reservations
- 5 current stays
- Sample minibar charges
- Historical data for reports
