
'use server';

import { db } from '@/lib/firebase-admin';
import { getAuth } from 'firebase-admin/auth';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';

// Helper function to get the current user's UID from the session cookie
async function getCurrentUserId(): Promise<string | null> {
  const sessionCookie = headers().get('__session')?.split('=')[1];
  if (!sessionCookie) {
    return null;
  }
  try {
    const decodedClaims = await getAuth().verifySessionCookie(sessionCookie, true);
    return decodedClaims.uid;
  } catch (error) {
    console.error('Error verifying session cookie:', error);
    return null;
  }
}

// Helper to recursively delete all replies to a comment
async function deleteReplies(commentId: string, batch: FirebaseFirestore.WriteBatch) {
    const repliesQuery = db.collection('comments').where('parentId', '==', commentId);
    const repliesSnapshot = await repliesQuery.get();

    if (repliesSnapshot.empty) {
        return;
    }

    const deletePromises = repliesSnapshot.docs.map(doc => {
        return deleteReplies(doc.id, batch); // Recursively delete sub-replies
    });
    
    await Promise.all(deletePromises);
    
    repliesSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
    });
}


export async function deleteComment(commentId: string): Promise<{ success: boolean; error?: string }> {
  const currentUserId = await getCurrentUserId();
  if (!currentUserId) {
    return { success: false, error: 'Usuário não autenticado.' };
  }

  try {
    const commentDocRef = db.collection('comments').doc(commentId);
    const commentDoc = await commentDocRef.get();

    if (!commentDoc.exists) {
      return { success: false, error: 'Comentário não encontrado.' };
    }

    const commentData = commentDoc.data()!;
    const userRecord = await getAuth().getUser(currentUserId);
    const isAdmin = userRecord.customClaims?.role === 'admin';

    // Check if the user is the author or an admin
    if (commentData.authorId !== currentUserId && !isAdmin) {
      return { success: false, error: 'Você não tem permissão para excluir este comentário.' };
    }

    // Use a batched write to delete the comment and all its replies
    const batch = db.batch();

    // Delete all nested replies first
    await deleteReplies(commentId, batch);

    // Delete the main comment
    batch.delete(commentDocRef);

    await batch.commit();
    
    // Revalidate the path of the module page where the comment was.
    // This is a bit tricky as we don't have the module/course ID here.
    // A broader revalidation might be needed, or this needs to be passed.
    // For now, we'll revalidate a generic path, but this might need refinement.
    revalidatePath('/modules', 'layout');

    return { success: true };
  } catch (error: any) {
    console.error('Erro ao excluir comentário:', error);
    return { success: false, error: 'Ocorreu um erro interno ao excluir o comentário.' };
  }
}
