import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAmI4Ba2r3NCdTdN1yw-qaYg-DMb6MO0VM",
  authDomain: "saferoute-47301.firebaseapp.com",
  projectId: "saferoute-47301",
  storageBucket: "saferoute-47301.firebasestorage.app",
  messagingSenderId: "138874426223",
  appId: "1:138874426223:web:71d57b27c35e7aaa594e9a",
  measurementId: "G-TFZL24G390"
};

// Prevent duplicate initialization
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
export const db   = getFirestore(app);
export default app;
