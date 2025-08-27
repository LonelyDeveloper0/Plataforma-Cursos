'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged, sendEmailVerification, signOut, User } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, MailCheck, MailWarning } from 'lucide-react';
import { Logo } from '@/components/logo';
import Link from 'next/link';

export default function VerifyEmailPage() {
  const auth = getAuth(firebaseApp);
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // If user is already verified, redirect to dashboard
        if (currentUser.emailVerified) {
          router.push('/dashboard');
        }
      } else {
        // If no user, redirect to login
        router.push('/login');
      }
      setLoading(false);
    });

    // Check for email verification status periodically
    const interval = setInterval(async () => {
      if (auth.currentUser) {
        await auth.currentUser.reload();
        if (auth.currentUser.emailVerified) {
          router.push('/dashboard');
        }
      }
    }, 3000); // every 3 seconds


    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [auth, router]);

  const handleResendVerification = async () => {
    if (!user) return;
    setSending(true);
    try {
      await sendEmailVerification(user);
      toast({
        title: 'Email de verificação reenviado!',
        description: 'Verifique sua caixa de entrada (e a pasta de spam).',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao reenviar',
        description: 'Não foi possível reenviar o email. Tente novamente mais tarde.',
      });
    } finally {
      setSending(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-950 p-4">
      <Card className="w-full max-w-md shadow-2xl text-center">
        <CardHeader>
          <div className="mx-auto mb-4">
            <MailWarning className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="text-3xl font-headline">Verifique seu Email</CardTitle>
          <CardDescription>
            Enviamos um link de verificação para <strong>{user?.email}</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Por favor, clique no link em seu email para ativar sua conta. Você não poderá acessar o painel até que seu email seja verificado.
          </p>
          <p className="text-sm text-muted-foreground">
            A página será atualizada automaticamente assim que a verificação for concluída.
          </p>
          <Button onClick={handleResendVerification} disabled={sending} className="w-full">
            {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Reenviar Email de Verificação
          </Button>
           <Button variant="link" onClick={handleSignOut}>
            Usar outra conta
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
