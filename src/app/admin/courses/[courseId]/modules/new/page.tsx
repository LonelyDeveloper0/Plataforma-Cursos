
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { addModule } from '@/actions/course';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const moduleFormSchema = z.object({
  title: z.string().min(3, { message: 'O título deve ter pelo menos 3 caracteres.' }),
  description: z.string().min(10, { message: 'A descrição deve ter pelo menos 10 caracteres.' }),
  imageUrl: z.string().url({ message: 'Por favor, insira uma URL de imagem válida.' }),
});

type ModuleFormValues = z.infer<typeof moduleFormSchema>;

export default function NewModulePage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const courseId = params.courseId as string;

  const form = useForm<ModuleFormValues>({
    resolver: zodResolver(moduleFormSchema),
    defaultValues: {
      title: '',
      description: '',
      imageUrl: '',
    },
  });

  const onSubmit = async (data: ModuleFormValues) => {
    setIsSubmitting(true);
    const result = await addModule(courseId, data);
    setIsSubmitting(false);

    if (result.success) {
      toast({
        title: 'Módulo Criado!',
        description: 'O novo módulo foi adicionado com sucesso.',
      });
      router.push(`/admin/courses/edit/${courseId}`);
    } else {
      toast({
        variant: 'destructive',
        title: 'Erro ao criar módulo',
        description: result.error,
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Link href={`/admin/courses/edit/${courseId}`}>
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para o curso
        </Button>
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>Adicionar Novo Módulo</CardTitle>
          <CardDescription>Preencha os detalhes para criar um novo módulo neste curso.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título do Módulo</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Técnicas Avançadas" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição do Módulo</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Descreva o que os alunos aprenderão neste módulo..."
                        rows={5}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL da Imagem do Módulo</FormLabel>
                    <FormControl>
                      <Input placeholder="https://exemplo.com/imagem.jpg" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Criar Módulo
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
