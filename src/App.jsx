import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { ToastProvider } from './components/common';
import { Layout } from './components/layout';
import Dashboard from './pages/Dashboard';
import Reservations from './pages/Reservations';
import CheckIn from './pages/CheckIn';
import CheckOut from './pages/CheckOut';
import Guests from './pages/Guests';
import Rooms from './pages/Rooms';
import Minibar from './pages/Minibar';
import Extras from './pages/Extras';
import Invoices from './pages/Invoices';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Login from './pages/Login';
import './styles/global.css';

function PrivateRoute({ children }) {
  const { currentUser, authLoading } = useSettings();
  
  if (authLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        Loading...
      </div>
    );
  }
  
  return currentUser ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <AppProvider>
          <ToastProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="reservations" element={<Reservations />} />
                <Route path="checkin" element={<CheckIn />} />
                <Route path="checkout" element={<CheckOut />} />
                <Route path="guests" element={<Guests />} />
                <Route path="rooms" element={<Rooms />} />
                <Route path="minibar" element={<Minibar />} />
                <Route path="extras" element={<Extras />} />
                <Route path="invoices" element={<Invoices />} />
                <Route path="reports" element={<Reports />} />
                <Route path="settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </ToastProvider>
        </AppProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}
