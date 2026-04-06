# StayEase - Hotel Management System

A comprehensive, modern hotel management system designed for small to medium hotels. Built with React and featuring a boutique hotel aesthetic.

## Features

### Core Modules
- **Dashboard** - Real-time overview with room status grid, today's snapshot, revenue charts, and activity feed
- **Reservations** - Full booking management with calendar view, status tracking, and guest assignment
- **Check-In/Check-Out** - Streamlined guest processing with ID verification and payment collection
- **Guest Management** - Complete guest profiles with stay history, preferences, and VIP tracking
- **Room Management** - Visual room status board with drag-and-drop status updates
- **Minibar** - Per-room charge tracking with item catalog
- **Extra Services** - Additional services like extra beds, transfers, spa treatments
- **Invoices** - Professional invoice generation with itemized charges
- **Reports** - Occupancy rates, ADR, RevPAR, revenue analysis, and arrival reports

### Technical Highlights
- React 18 with Vite for fast development
- React Router for navigation
- Recharts for data visualization
- LocalStorage for data persistence
- CSS Modules with CSS Variables for styling
- Lucide React icons

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Design

The interface follows a luxury boutique hotel aesthetic:
- **Primary Color**: Deep Forest Green (#1B4D3E)
- **Secondary Color**: Warm Gold (#D4A574)
- **Typography**: Playfair Display (headings) + Source Sans 3 (body)
- **Corner radius**: 12px for cards, 8px for buttons

## Data Model

### Room
- Number, type (Standard/Deluxe/Suite/Family)
- Status: Available, Occupied, Dirty, Cleaning, Maintenance
- Rate and capacity

### Guest
- Personal information and contact details
- ID document tracking
- VIP and blacklist flags
- Notes and preferences

### Reservation
- Guest and room assignment
- Check-in/check-out dates
- Guest count
- Payment status tracking

### Charges
- Room charges (auto-calculated)
- Minibar charges
- Extra services
- Payment records

## Pages

| Route | Description |
|-------|-------------|
| `/` | Dashboard with room grid and stats |
| `/reservations` | All reservations management |
| `/checkin` | Guest check-in workflow |
| `/checkout` | Guest check-out with folio |
| `/guests` | Guest database |
| `/rooms` | Room status and management |
| `/minibar` | Minibar charge management |
| `/extras` | Extra services |
| `/invoices` | Invoice generation |
| `/reports` | Business reports and analytics |

## License

MIT
