'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createUserWithEmailAndPassword, getAuth, updateProfile, sendEmailVerification } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Logo } from '@/components/logo';

const auth = getAuth(firebaseApp);

const formSchema = z.object({
  name: z.string().min(2, { message: 'O nome deve ter pelo menos 2 caracteres.' }),
  email: z.string().email({ message: 'Por favor, insira um email válido.' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres.' }),
});

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      await updateProfile(user, {
        displayName: values.name,
      });

      await sendEmailVerification(user);
      
      toast({
        title: 'Conta criada! Verifique seu email.',
        description: 'Enviamos um link de verificação para o seu email. Por favor, clique nele para ativar sua conta.',
        duration: 8000,
      });

      router.push('/verify-email');

    } catch (error: any) {
      let description = 'Ocorreu um erro ao criar a conta. Tente novamente.';
      if (error.code) {
        switch (error.code) {
          case 'auth/email-already-in-use':
            description = 'Este email já está em uso por outra conta.';
            break;
          case 'auth/operation-not-allowed':
            description =
              'Cadastro por e-mail/senha desabilitado. Habilite no Console do Firebase.';
            break;
          case 'auth/weak-password':
            description = 'A senha é muito fraca. Tente uma mais forte.';
            break;
          case 'auth/configuration-not-found':
             description = 'A configuração do Firebase não foi encontrada. Verifique suas variáveis de ambiente.';
            break;
          default:
            description = `Ocorreu um erro inesperado: ${error.message}`;
            break;
        }
      }
      toast({
        variant: 'destructive',
        title: 'Erro ao criar conta',
        description,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-950 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <Logo />
          </div>
          <CardTitle className="text-3xl font-headline">Crie sua conta</CardTitle>
          <CardDescription>Comece sua jornada para se tornar um mestre do brigadeiro.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input placeholder="Seu nome completo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="seu@email.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Criar Conta
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex-col text-center text-sm">
          <p>
            Já tem uma conta?{' '}
            <Link href="/login" passHref>
              <Button variant="link" className="p-0 h-auto">Faça login</Button>
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
