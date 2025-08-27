
'use server';

import { revalidatePath } from 'next/cache';
import { db, auth, isAdminInitialized } from '@/lib/firebase-admin';

export interface User {
  uid: string;
  email: string | undefined;
  displayName: string | undefined;
  role: 'admin' | 'student' | undefined;
  creationTime: string;
}

export async function getUsers(): Promise<User[]> {
  if (!isAdminInitialized || !auth) {
    console.error('Firebase Admin SDK not initialized. Cannot fetch users.');
    return [];
  }
  try {
    const userRecords = await auth.listUsers();
    const users = await Promise.all(
      userRecords.users.map(async (user) => {
        // Since db might be undefined if initialization fails, we check it again.
        const firestoreUserDoc = db ? await db.collection('users').doc(user.uid).get() : null;
        const role = (firestoreUserDoc && firestoreUserDoc.exists) ? firestoreUserDoc.data()?.role : 'student';

        return {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: role,
          creationTime: user.metadata.creationTime,
        };
      })
    );
    return users;
  } catch (error: any) {
    console.error('Error fetching users:', error.message);
    return [];
  }
}

export async function updateUserRole(uid: string, role: 'admin' | 'student') {
  if (!isAdminInitialized || !auth || !db) {
     return { success: false, error: 'Firebase Admin SDK not initialized.' };
  }
  try {
    await auth.setCustomUserClaims(uid, { role });
    // Also update in Firestore for easier access in security rules and server-side logic
    await db.collection('users').doc(uid).set({ role }, { merge: true });
    revalidatePath('/admin');
    return { success: true };
  } catch (error: any) {
    console.error('Error updating user role:', error.message);
    return { success: false, error: 'Failed to update role.' };
  }
}

export async function getCurrentUserRole(userId: string | null): Promise<'admin' | 'student'> {
    if (!isAdminInitialized || !db) {
        // If admin SDK is not working, we must assume the user is not an admin.
        return 'student';
    }
    if (!userId) {
        return 'student';
    }
    try {
        const userDoc = await db.collection('users').doc(userId).get();
        if (userDoc.exists && userDoc.data()?.role === 'admin') {
            return 'admin';
        }
        return 'student';
    } catch (error) {
        console.error('Error fetching user role:', error);
        // Default to 'student' in case of error
        return 'student';
    }
}
