'use client';

import { useState, useEffect } from 'react';
import { getAuth, onAuthStateChanged, updateProfile, User } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, User as UserIcon } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const auth = getAuth(firebaseApp);
  const { toast } = useToast();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [displayName, setDisplayName] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setDisplayName(currentUser.displayName || '');
      } else {
        router.push('/login');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [auth, router]);
  
  const handleSaveChanges = async () => {
    if (!auth.currentUser || displayName === auth.currentUser.displayName) {
        toast({
          title: 'Nenhuma alteração',
          description: 'Seu nome de exibição não foi alterado.',
        });
        return;
    }
    setIsSaving(true);
    
    try {
        await updateProfile(auth.currentUser, {
            displayName: displayName,
        });
        toast({
          title: 'Sucesso!',
          description: 'Seu nome foi atualizado.',
        });
        router.refresh();

    } catch (error) {
      console.error("Error updating profile: ", error);
      toast({
        variant: 'destructive',
        title: 'Erro ao salvar',
        description: 'Não foi possível atualizar seu perfil. Tente novamente.',
      });
    } finally {
      setIsSaving(false);
    }
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p>Usuário não encontrado.</p>
        <Link href="/login" passHref>
            <Button className="mt-4">Voltar ao Login</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 md:py-12">
      <Card className="overflow-hidden shadow-lg">
        <CardHeader className="bg-muted/30 p-8 text-center">
           <div className="relative mx-auto h-32 w-32 mb-4 flex items-center justify-center bg-primary/20 rounded-full">
            <UserIcon className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="text-3xl font-headline text-primary">{displayName || 'Aluno(a)'}</CardTitle>
          <CardDescription className="text-lg">{user.email}</CardDescription>
        </CardHeader>
        <CardContent className="p-8 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">Nome de Exibição</Label>
                <Input 
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Como você quer ser chamado?"
                />
              </div>
               <div className="text-muted-foreground space-y-1 text-sm pt-4 border-t">
                  <p><span className="font-medium text-foreground">Email verificado:</span> {user.emailVerified ? 'Sim' : 'Não'}</p>
                  <p><span className="font-medium text-foreground">Membro desde:</span> {new Date(user.metadata.creationTime!).toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
            
        </CardContent>
         <CardFooter className="bg-muted/30 p-4 flex justify-between">
             <Link href="/dashboard">
                <Button variant="outline">Voltar</Button>
             </Link>
             <Button onClick={handleSaveChanges} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Alterações
             </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
