'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { sendPasswordResetEmail, getAuth } from 'firebase/auth';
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
  email: z.string().email({ message: 'Por favor, insira um email válido.' }),
});

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, values.email);
      setIsSent(true);
      toast({
        title: 'Email enviado!',
        description: 'Verifique sua caixa de entrada para o link de recuperação.',
      });
    } catch (error: any) {
      let description = 'Não foi possível enviar o email. Verifique o endereço e tente novamente.';
      if (error.code === 'auth/operation-not-allowed') {
        description = 'A recuperação de senha por email não está habilitada. Por favor, habilite-a no Console do Firebase.';
      } else if (error.code === 'auth/configuration-not-found') {
        description = 'A configuração do Firebase não foi encontrada. Verifique suas variáveis de ambiente.';
      }
      toast({
        variant: 'destructive',
        title: 'Erro',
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
          <CardTitle className="text-3xl font-headline">Recuperar Senha</CardTitle>
          <CardDescription>
            {isSent
              ? 'Um link de recuperação foi enviado para seu email.'
              : 'Insira seu email para receber um link de recuperação.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isSent && (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Enviar Link
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
        <CardFooter className="flex-col text-center text-sm">
          <Link href="/login" passHref>
            <Button variant="link" className="p-0 h-auto">Voltar para o login</Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
