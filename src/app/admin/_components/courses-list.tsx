
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getCourses, deleteCourse } from '@/actions/course';
import { Course } from '@/lib/data';
import { Loader2, PlusCircle, Trash2, Pencil } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export function CoursesList() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchCourses() {
      setLoading(true);
      const dynamicCourses = await getCourses();
      setCourses(dynamicCourses);
      setLoading(false);
    }
    fetchCourses();
  }, []);

  const handleDelete = async (courseId: string) => {
    setDeletingId(courseId);
    const result = await deleteCourse(courseId);
    if (result.success) {
      setCourses(courses.filter(c => c.id !== courseId));
      toast({ title: 'Sucesso', description: 'Curso removido.' });
    } else {
      toast({ variant: 'destructive', title: 'Erro', description: result.error });
    }
    setDeletingId(null);
  };

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle>Gerenciamento de Cursos</CardTitle>
            <CardDescription>Adicione, edite ou remova cursos dinâmicos.</CardDescription>
        </div>
        <Link href="/admin/courses/new">
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Adicionar Curso
            </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {courses.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">Nenhum curso dinâmico encontrado. Adicione o primeiro!</p>
        ) : (
          <div className="space-y-4">
            {courses.map(course => (
              <Card key={course.id} className="flex items-center p-4 gap-4">
                 <Image
                    src={course.imageUrl || 'https://placehold.co/150x100'}
                    alt={course.title}
                    width={150}
                    height={100}
                    className="rounded-md object-cover"
                />
                <div className="flex-grow">
                  <h3 className="font-bold text-lg">{course.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" asChild>
                      <Link href={`/admin/courses/edit/${course.id}`}>
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Link>
                    </Button>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="icon" disabled={deletingId === course.id}>
                                {deletingId === course.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                <span className="sr-only">Delete</span>
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta ação não pode ser desfeita e irá remover o curso permanentemente.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(course.id)}>
                                Deletar
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
