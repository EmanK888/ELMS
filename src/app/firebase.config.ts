import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: 'AIzaSyC2pmop1MthKV84-Wnqz6Qxv0X-236K1P4',
    authDomain: 'elms-fe19d.firebaseapp.com',
    projectId: 'elms-fe19d',
    storageBucket: 'elms-fe19d.firebasestorage.app',
    messagingSenderId: '785429434248',
    appId: '1:785429434248:web:6e4c487a961202d230b43d',
    measurementId: 'G-JXZ0D9T2GW'
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);