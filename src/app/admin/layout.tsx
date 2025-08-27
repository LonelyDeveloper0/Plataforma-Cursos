
'use client';

import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { firebaseApp, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Loader2, ShieldCheck, ShieldAlert } from 'lucide-react';
import { Logo } from '@/components/logo';

function AdminStatusScreen({ icon, title, message }: { icon: React.ReactNode, title: string, message: string }) {
  return (
     <div className="dark bg-background text-foreground min-h-screen flex flex-col items-center justify-center gap-4 text-center p-4">
      {icon}
      <h1 className="text-2xl font-headline font-bold">{title}</h1>
      <p className="text-muted-foreground">{message}</p>
    </div>
  )
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = getAuth(firebaseApp);
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'authorized' | 'unauthorized'>('loading');
  const [displayName, setDisplayName] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.add('dark');
    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, []);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
         try {
            const userDoc = await getDoc(doc(db, "users", user.uid));
            if (userDoc.exists() && userDoc.data().role === 'admin') {
                setDisplayName(user.displayName);
                setStatus('authorized');
            } else {
                setStatus('unauthorized');
                router.replace('/dashboard');
            }
        } catch (error) {
            console.error("Erro ao verificar status de admin:", error);
            setStatus('unauthorized');
            router.replace('/dashboard');
        }
      } else {
        setStatus('unauthorized');
        router.replace('/login');
      }
    });

    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth]);
  
  if (status === 'loading') {
    return <AdminStatusScreen 
              icon={<Loader2 className="h-12 w-12 text-primary animate-spin" />}
              title="Verificando Acesso"
              message="Aguarde enquanto validamos suas credenciais de administrador."
            />;
  }
  
  if (status === 'unauthorized') {
     return <AdminStatusScreen 
              icon={<ShieldAlert className="h-12 w-12 text-destructive" />}
              title="Acesso Negado"
              message="Você não tem permissão para acessar esta página. Você será redirecionado."
            />;
  }
  
  return (
      <div className="min-h-screen bg-background text-foreground">
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-16 items-center justify-between px-4">
            <div className="flex items-center gap-4">
                <Logo />
                <span className="font-bold text-primary/80 border-l pl-4">Painel de Admin</span>
            </div>
             <div className="flex items-center gap-4">
               <span className="hidden sm:inline-block text-sm text-muted-foreground">Admin: {displayName || 'Usuário'}</span>
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
  );
}
