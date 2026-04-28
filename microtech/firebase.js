// firebase.js

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC2uqUdeRCl82Ke1xJBsKe3iOy2NreiyLA",
  authDomain: "attendnce-2c2ae.firebaseapp.com",
  projectId: "attendnce-2c2ae",
  storageBucket: "attendnce-2c2ae.firebasestorage.app",
  messagingSenderId: "308949492089",
  appId: "1:308949492089:web:e7521fdad9298272b9cfa8",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Services
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };