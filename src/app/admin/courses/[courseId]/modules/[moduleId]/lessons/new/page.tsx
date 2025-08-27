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
import { addLesson } from '@/actions/course';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const lessonFormSchema = z.object({
  title: z.string().min(3, { message: 'O título deve ter pelo menos 3 caracteres.' }),
  duration: z.string().regex(/^\d{2}:\d{2}$/, { message: 'Use o formato MM:SS para a duração.' }),
  videoUrl: z.string().url({ message: 'Por favor, insira uma URL de vídeo válida (ex: URL de embed do Youtube).' }),
  description: z.string().min(10, { message: 'A descrição deve ter pelo menos 10 caracteres.' }).optional(),
});

type LessonFormValues = z.infer<typeof lessonFormSchema>;

export default function NewLessonPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const courseId = params.courseId as string;
  const moduleId = params.moduleId as string;

  const form = useForm<LessonFormValues>({
    resolver: zodResolver(lessonFormSchema),
    defaultValues: {
      title: '',
      duration: '',
      videoUrl: '',
      description: '',
    },
  });

  const onSubmit = async (data: LessonFormValues) => {
    setIsSubmitting(true);
    const result = await addLesson(courseId, moduleId, data);
    setIsSubmitting(false);

    if (result.success) {
      toast({
        title: 'Aula Criada!',
        description: 'A nova aula foi adicionada com sucesso.',
      });
      router.push(`/admin/courses/${courseId}/modules/edit/${moduleId}`);
    } else {
      toast({
        variant: 'destructive',
        title: 'Erro ao criar aula',
        description: result.error,
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Link href={`/admin/courses/${courseId}/modules/edit/${moduleId}`}>
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para o módulo
        </Button>
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>Adicionar Nova Aula</CardTitle>
          <CardDescription>Preencha os detalhes para criar uma nova aula neste módulo.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título da Aula</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: O Ponto Perfeito" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duração do Vídeo</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: 08:45" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="videoUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL do Vídeo</FormLabel>
                    <FormControl>
                      <Input placeholder="https://www.youtube.com/embed/seu-video" {...field} />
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
                    <FormLabel>Descrição da Aula</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Descreva o que os alunos aprenderão nesta aula..."
                        rows={8}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Criar Aula
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
