'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { getCourseById, updateCourse } from '@/actions/course';
import { Loader2, ArrowLeft, PlusCircle, Pencil } from 'lucide-react';
import Link from 'next/link';
import { Course } from '@/lib/data';
import { Separator } from '@/components/ui/separator';

const courseFormSchema = z.object({
  title: z.string().min(3, { message: 'O título deve ter pelo menos 3 caracteres.' }),
  description: z.string().min(10, { message: 'A descrição deve ter pelo menos 10 caracteres.' }),
  imageUrl: z.string().url({ message: 'Por favor, insira uma URL de imagem válida.' }),
});

type CourseFormValues = z.infer<typeof courseFormSchema>;

function ModulesList({ course }: { course: Course }) {
  const router = useRouter();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Módulos do Curso</CardTitle>
          <CardDescription>Gerencie os módulos deste curso.</CardDescription>
        </div>
        <Button asChild>
          <Link href={`/admin/courses/${course.id}/modules/new`}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Adicionar Módulo
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {course.modules && course.modules.length > 0 ? (
          <div className="space-y-4">
             {course.modules.map(module => (
              <Card key={module.id} className="flex items-center p-4 gap-4">
                 <div className="flex-grow">
                    <p className="font-semibold">{module.title}</p>
                    <p className="text-sm text-muted-foreground">{module.lessons?.length || 0} aula(s)</p>
                 </div>
                 <Button variant="outline" size="icon" asChild>
                   <Link href={`/admin/courses/${course.id}/modules/edit/${module.id}`}>
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">Editar Módulo</span>
                   </Link>
                 </Button>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">Nenhum módulo encontrado. Adicione o primeiro!</p>
        )}
      </CardContent>
    </Card>
  );
}


export default function EditCoursePage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);

  const courseId = params.courseId as string;

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: '',
      description: '',
      imageUrl: '',
    },
  });

  useEffect(() => {
    async function fetchCourse() {
      if (!courseId) return;
      setLoading(true);
      const courseData = await getCourseById(courseId);
      if (courseData) {
        setCourse(courseData);
        form.reset(courseData);
      } else {
        toast({ variant: 'destructive', title: 'Erro', description: 'Curso não encontrado.' });
        router.push('/admin');
      }
      setLoading(false);
    }
    fetchCourse();
  }, [courseId, form, router, toast]);

  const onSubmit = async (data: CourseFormValues) => {
    setIsSubmitting(true);
    const result = await updateCourse(courseId, data);
    setIsSubmitting(false);

    if (result.success) {
      toast({
        title: 'Curso Atualizado!',
        description: 'O curso foi atualizado com sucesso.',
      });
      router.push('/admin');
      router.refresh(); 
    } else {
      toast({
        variant: 'destructive',
        title: 'Erro ao atualizar curso',
        description: result.error,
      });
    }
  };

  if (loading || !course) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        <Link href="/admin">
            <Button variant="ghost" className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para o painel
            </Button>
        </Link>
      <Card>
        <CardHeader>
          <CardTitle>Editar Curso</CardTitle>
          <CardDescription>Atualize os detalhes do curso abaixo.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título do Curso</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Brigadeiros para Festas" {...field} />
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
                    <FormLabel>Descrição</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Descreva o que os alunos aprenderão neste curso..."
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
                    <FormLabel>URL da Imagem de Capa</FormLabel>
                    <FormControl>
                      <Input placeholder="https://exemplo.com/imagem.jpg" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <CardFooter className="p-0 pt-6">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Salvar Alterações
                </Button>
              </CardFooter>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Separator />

      <ModulesList course={course} />
    </div>
  );
}
