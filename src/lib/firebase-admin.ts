
import admin from 'firebase-admin';
import { getApps, initializeApp, cert, App } from 'firebase-admin/app';

// This is a separate initialization file for server-side Firebase Admin
// to avoid conflicts with the client-side initialization.

let app: App | undefined;

if (!getApps().length) {
  try {
    if (!process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.');
    }
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    app = initializeApp({
      credential: cert(serviceAccount),
    });
    console.log("Firebase Admin SDK initialized successfully.");
  } catch (error: any) {
    console.error('Firebase Admin initialization error:', error.message);
    // App remains undefined, so subsequent calls will know initialization failed.
  }
} else {
  app = admin.app();
}

const db = app ? admin.firestore() : undefined;
const auth = app ? admin.auth() : undefined;

// A flag to check if the admin SDK was initialized successfully
const isAdminInitialized = !!app;

export { db, auth, isAdminInitialized };
