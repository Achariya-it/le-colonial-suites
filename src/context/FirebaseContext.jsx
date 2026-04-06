import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { onAuthChange, loginUser as firebaseLogin, logoutUser as firebaseLogout } from '../utils/firebaseService';
import { defaultSettings, defaultUsers, defaultRooms } from '../data/mockData';
import { 
  fetchCollection, 
  saveDocument, 
  subscribeToCollection,
  COLLECTIONS 
} from '../utils/firebaseService';
import { getToday } from '../utils/dateUtils';
import { generateId } from '../utils/formatters';

const FirebaseContext = createContext(null);

export function FirebaseProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [users, setUsers] = useState(defaultUsers);
  const [rooms, setRooms] = useState(defaultRooms);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      setCurrentUser(user);
      if (user) {
        loadFirestoreData();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loadFirestoreData = async () => {
    try {
      setLoading(true);
      
      const [settingsData, usersData, roomsData] = await Promise.all([
        fetchCollection(COLLECTIONS.SETTINGS),
        fetchCollection(COLLECTIONS.USERS),
        fetchCollection(COLLECTIONS.ROOMS)
      ]);

      if (Object.keys(settingsData).length > 0) {
        setSettings(settingsData);
      }
      if (Object.keys(usersData).length > 0) {
        setUsers(usersData);
      }
      if (Object.keys(roomsData).length > 0) {
        setRooms(roomsData);
      }

      setIsOnline(true);
    } catch (error) {
      console.error('Error loading Firestore data:', error);
      setIsOnline(false);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const result = await firebaseLogin(email, password);
    if (result.user) {
      const userDoc = await getDocByEmail(COLLECTIONS.USERS, email);
      if (userDoc) {
        setCurrentUser({ ...result.user, ...userDoc });
        return true;
      }
    }
    return false;
  };

  const logout = async () => {
    await firebaseLogout();
    setCurrentUser(null);
  };

  const updateSettings = async (newSettings) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    if (isOnline) {
      await saveDocument(COLLECTIONS.SETTINGS, 'main', updated);
    }
    localStorage.setItem('lecolonialsuites-settings', JSON.stringify(updated));
  };

  const updateRoom = async (roomId, updates) => {
    const updatedRooms = rooms.map(r => 
      r.id === roomId ? { ...r, ...updates } : r
    );
    setRooms(updatedRooms);
    if (isOnline) {
      const room = rooms.find(r => r.id === roomId);
      await saveDocument(COLLECTIONS.ROOMS, roomId, { ...room, ...updates });
    }
    localStorage.setItem('lecolonialsuites-rooms', JSON.stringify(updatedRooms));
  };

  const formatCurrency = (amount) => {
    return `${settings.currencySymbol}${amount.toFixed(2)}`;
  };

  const value = useMemo(() => ({
    settings,
    updateSettings,
    users,
    rooms,
    updateRoom,
    currentUser,
    login,
    logout,
    formatCurrency,
    loading,
    isOnline
  }), [settings, users, rooms, currentUser, loading, isOnline]);

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error('useFirebase must be used within FirebaseProvider');
  }
  return context;
}

async function getDocByEmail(collectionName, email) {
  const data = await fetchCollection(collectionName);
  return Object.values(data).find(u => u.email === email);
}

export default FirebaseContext;
