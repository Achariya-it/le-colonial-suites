import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { defaultSettings, defaultUsers, defaultRooms } from '../data/mockData';
import { loginUser as firebaseLogin, logoutUser as firebaseLogout, onAuthChange, isFirebaseConfigured } from '../utils/firebaseService';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [savedSettings, setSavedSettings] = useLocalStorage('lecolonialsuites-settings', defaultSettings);
  const [savedUsers, setSavedUsers] = useLocalStorage('lecolonialsuites-users', defaultUsers);
  const [savedRooms, setSavedRooms] = useLocalStorage('lecolonialsuites-rooms', defaultRooms);
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [useFirebase, setUseFirebase] = useState(false);

  const settings = savedSettings;
  const users = savedUsers;
  const rooms = savedRooms;

  useEffect(() => {
    if (isFirebaseConfigured()) {
      const unsubscribe = onAuthChange((user) => {
        if (user) {
          const storedUsers = JSON.parse(localStorage.getItem('lecolonialsuites-users') || '[]');
          const matchingUser = storedUsers.find(u => u.email === user.email);
          setCurrentUser(matchingUser || { id: user.uid, email: user.email, name: user.displayName || user.email.split('@')[0] });
        } else {
          setCurrentUser(null);
        }
        setAuthLoading(false);
      });
      return () => unsubscribe();
    } else {
      setAuthLoading(false);
    }
  }, []);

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

  const login = async (email, password) => {
    if (isFirebaseConfigured()) {
      setUseFirebase(true);
      const result = await firebaseLogin(email, password);
      if (result.error) {
        return false;
      }
      const matchingUser = users.find(u => u.email === email);
      if (matchingUser) {
        setCurrentUser(matchingUser);
      }
      return true;
    } else {
      const user = users.find(u => u.email === email && u.password === password);
      if (user) {
        setCurrentUser(user);
        return true;
      }
      return false;
    }
  };

  const logout = async () => {
    if (useFirebase) {
      await firebaseLogout();
    }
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
    formatCurrency,
    authLoading
  }), [settings, users, rooms, currentUser, authLoading, useFirebase]);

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
