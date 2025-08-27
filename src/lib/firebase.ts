"use client"
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "brigadeiropro",
  "appId": "1:230638163871:web:d14ee16263ff03bb0b8faa",
  "storageBucket": "brigadeiropro.firebasestorage.app",
  "apiKey": "AIzaSyBq85gaa7aV69kNRWsa-heR4RkdR3kxzy4",
  "authDomain": "brigadeiropro.firebaseapp.com",
  "messagingSenderId": "230638163871",
  "measurementId": "G-9T0EC0J24B"
};

// Initialize Firebase
const firebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

export { firebaseApp, auth, db };
