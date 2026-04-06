import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID"
};

export function isFirebaseConfigured() {
  return firebaseConfig.apiKey !== "YOUR_API_KEY";
}

let app, db, auth;

if (isFirebaseConfigured()) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
  } catch (error) {
    console.error("Firebase initialization error:", error);
  }
}

export const COLLECTIONS = {
  SETTINGS: 'settings',
  USERS: 'users',
  ROOMS: 'rooms',
  RESERVATIONS: 'reservations',
  GUESTS: 'guests',
  MINIBAR_CHARGES: 'minibarCharges',
  EXTRA_CHARGES: 'extraCharges',
  INVOICES: 'invoices',
  ACTIVITY_LOG: 'activityLog'
};

export async function fetchCollection(collectionName) {
  if (!db) return {};
  try {
    const querySnapshot = await getDocs(collection(db, collectionName));
    const data = {};
    querySnapshot.forEach((doc) => {
      data[doc.id] = doc.data();
    });
    return data;
  } catch (error) {
    console.error(`Error fetching ${collectionName}:`, error);
    return {};
  }
}

export async function saveDocument(collectionName, docId, data) {
  if (!db) return false;
  try {
    await setDoc(doc(db, collectionName, docId), data, { merge: true });
    return true;
  } catch (error) {
    console.error(`Error saving document ${docId}:`, error);
    return false;
  }
}

export async function loginUser(email, password) {
  if (!auth) return { user: null, error: "Firebase not configured" };
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { user: userCredential.user, error: null };
  } catch (error) {
    return { user: null, error: error.message };
  }
}

export async function logoutUser() {
  if (!auth) return { error: null };
  try {
    await signOut(auth);
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

export function onAuthChange(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export { db, auth };
