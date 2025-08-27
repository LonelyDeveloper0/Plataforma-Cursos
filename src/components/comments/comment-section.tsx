'use client';

import { useState, useEffect, useCallback } from 'react';
import { User, getAuth, onAuthStateChanged } from 'firebase/auth';
import { firebaseApp, db } from '@/lib/firebase';
import { Card } from '@/components/ui/card';
import { CommentForm } from './comment-form';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Terminal } from 'lucide-react';
import { CommentThread } from './comment-thread';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getCurrentUserRole } from '@/actions/user';
import { deleteComment } from '@/actions/comments';

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
  text: string;
  timestamp: Timestamp | null;
  lessonId: string;
  parentId: string | null;
  replies?: Comment[];
}

interface CommentSectionProps {
  lessonId: string;
}

export const formatTimestamp = (timestamp: Timestamp | null) => {
  if (!timestamp) {
    return 'Enviando...';
  }
  return formatDistanceToNow(timestamp.toDate(), {
    addSuffix: true,
    locale: ptBR,
  });
};

export function CommentSection({ lessonId }: CommentSectionProps) {
  const auth = getAuth(firebaseApp);
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [postingComment, setPostingComment] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const role = await getCurrentUserRole(currentUser.uid);
        setIsAdmin(role === 'admin');
      } else {
        setIsAdmin(false);
      }
      setAuthLoading(false);
    });
    return () => unsubscribeAuth();
  }, [auth]);

  useEffect(() => {
    if (!lessonId) return;

    setLoadingComments(true);
    setFirestoreError(null);
    const commentsRef = collection(db, 'comments');
    const q = query(commentsRef, where('lessonId', '==', lessonId), orderBy('timestamp', 'desc'));

    const unsubscribeComments = onSnapshot(q, (querySnapshot) => {
      const allComments: Comment[] = [];
      querySnapshot.forEach((doc) => {
        allComments.push({ id: doc.id, ...doc.data() } as Comment);
      });
      
      const commentMap = new Map<string, Comment>();
      const rootComments: Comment[] = [];

      allComments.forEach(comment => {
        comment.replies = [];
        commentMap.set(comment.id, comment);
      });

      allComments.forEach(comment => {
        if (comment.parentId && commentMap.has(comment.parentId)) {
          commentMap.get(comment.parentId)?.replies?.push(comment);
        } else {
          rootComments.push(comment);
        }
      });
      
      setComments(rootComments);
      setLoadingComments(false);
    }, (error: any) => {
      console.error('Erro ao buscar comentários: ', error);
      if (error.code === 'failed-precondition') {
         setFirestoreError('O banco de dados precisa de um índice para buscar os comentários. Por favor, crie o índice no Console do Firebase. O link para criação geralmente é fornecido no erro do console do navegador.');
      } else if (error.code === 'permission-denied') {
        setFirestoreError('Permissão negada. Verifique suas Regras de Segurança do Firestore para permitir a leitura de comentários.');
      } else {
        setFirestoreError('Ocorreu um erro ao carregar os comentários.');
      }
      setLoadingComments(false);
    });

    return () => unsubscribeComments();
  }, [lessonId]);

  const handleAddComment = useCallback(async (text: string, parentId: string | null = null): Promise<boolean> => {
    if (!user || !text.trim()) {
      toast({
          variant: 'destructive',
          title: 'Erro',
          description: 'Você precisa estar logado para comentar.',
      });
      return false;
    }
    
    setPostingComment(true);
    try {
      await addDoc(collection(db, 'comments'), {
        lessonId,
        parentId,
        authorId: user.uid,
        authorName: user.displayName || user.email || 'Anônimo',
        authorPhotoURL: user.photoURL,
        text: text.trim(),
        timestamp: serverTimestamp(),
      });
      toast({
        title: 'Sucesso!',
        description: 'Seu comentário foi enviado.',
      });
      return true; 
    } catch (error: any) {
      console.error('Falha ao enviar o comentário: ', error);
       toast({
        variant: 'destructive',
        title: 'Erro ao Enviar',
        description: 'Sua mensagem não pôde ser enviada. Verifique suas Regras de Segurança do Firestore no Console do Firebase e se a internet está funcionando.',
        duration: 9000,
      });
      return false;
    } finally {
      setPostingComment(false);
    }
  }, [user, lessonId, toast]);

  const handleDeleteComment = async (commentId: string) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Erro', description: 'Você não está logado.' });
      return;
    }
    
    const result = await deleteComment(commentId);

    if (result.success) {
      toast({
        title: 'Comentário removido',
        description: 'O comentário foi removido com sucesso.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Erro ao remover',
        description: result.error,
      });
    }
  };

  if (authLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-bold font-headline text-primary">Comentários</h2>

      {user ? (
        <CommentForm 
          onSubmit={(text) => handleAddComment(text, null)} 
          isLoading={postingComment}
          placeholder="Deixe seu comentário ou dúvida..."
        />
      ) : (
        <Card className="text-center p-6 bg-muted/30">
          <p className="text-muted-foreground">Você precisa estar logado para comentar.</p>
        </Card>
      )}

      <div className="space-y-4">
        {loadingComments ? (
          <div className="flex justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : firestoreError ? (
          <Alert variant="destructive">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Erro no Banco de Dados</AlertTitle>
            <AlertDescription>{firestoreError}</AlertDescription>
          </Alert>
        ) : comments.length === 0 ? (
          <p className="text-center text-muted-foreground pt-4">Nenhum comentário ainda. Seja o primeiro!</p>
        ) : (
          comments.map((comment) => (
             <CommentThread 
                key={comment.id}
                comment={comment}
                currentUserId={user?.uid}
                onReply={handleAddComment}
                isPostingReply={postingComment}
                isAdmin={isAdmin}
                onDelete={handleDeleteComment}
             />
          ))
        )}
      </div>
    </section>
  );
}
