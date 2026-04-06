import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { defaultSettings, defaultUsers, defaultRooms } from '../data/mockData';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [savedSettings, setSavedSettings] = useLocalStorage('stayease-settings', defaultSettings);
  const [savedUsers, setSavedUsers] = useLocalStorage('stayease-users', defaultUsers);
  const [savedRooms, setSavedRooms] = useLocalStorage('stayease-rooms', defaultRooms);
  const [currentUser, setCurrentUser] = useState(null);

  const settings = savedSettings;
  const users = savedUsers;
  const rooms = savedRooms;

  const updateSettings = (newSettings) => {
    setSavedSettings({ ...settings, ...newSettings });
  };

  const updateRoom = (roomId, updates) => {
    setSavedRooms(rooms.map(r => 
      r.id === roomId ? { ...r, ...updates } : r
    ));
  };

  const updateRooms = (newRooms) => {
    setSavedRooms(newRooms);
  };

  const addUser = (user) => {
    const newUser = {
      ...user,
      id: `user-${Date.now()}`
    };
    setSavedUsers([...users, newUser]);
    return newUser;
  };

  const updateUser = (userId, updates) => {
    setSavedUsers(users.map(u => 
      u.id === userId ? { ...u, ...updates } : u
    ));
  };

  const deleteUser = (userId) => {
    setSavedUsers(users.filter(u => u.id !== userId));
  };

  const login = (email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const formatCurrency = (amount) => {
    return `${settings.currencySymbol}${amount.toFixed(2)}`;
  };

  const value = useMemo(() => ({
    settings,
    updateSettings,
    users,
    addUser,
    updateUser,
    deleteUser,
    rooms,
    updateRoom,
    updateRooms,
    currentUser,
    login,
    logout,
    formatCurrency
  }), [settings, users, rooms, currentUser]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
}

export default SettingsContext;
