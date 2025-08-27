'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { getModuleById } from '@/actions/course';
import { Module, Lesson } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, PlusCircle, Film, Pencil } from 'lucide-react';

function LessonsList({ courseId, module }: { courseId: string, module: Module }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Aulas do Módulo</CardTitle>
          <CardDescription>Gerencie as aulas para "{module.title}".</CardDescription>
        </div>
        <Button asChild>
          <Link href={`/admin/courses/${courseId}/modules/${module.id}/lessons/new`}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Adicionar Aula
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {module.lessons && module.lessons.length > 0 ? (
          <div className="space-y-4">
            {module.lessons.map(lesson => (
              <Card key={lesson.id} className="flex items-center p-4 gap-4">
                <Film className="h-6 w-6 text-muted-foreground" />
                <div className="flex-grow">
                  <p className="font-semibold">{lesson.title}</p>
                  <p className="text-sm text-muted-foreground">Duração: {lesson.duration}</p>
                </div>
                {/* Future edit lesson button */}
                {/* 
                <Button variant="outline" size="icon" asChild>
                  <Link href={`/admin/courses/${courseId}/modules/${module.id}/lessons/edit/${lesson.id}`}>
                    <Pencil className="h-4 w-4" />
                    <span className="sr-only">Editar Aula</span>
                  </Link>
                </Button>
                */}
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">Nenhuma aula encontrada. Adicione a primeira!</p>
        )}
      </CardContent>
    </Card>
  );
}


export default function EditModulePage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [module, setModule] = useState<Module | null>(null);
  const [loading, setLoading] = useState(true);

  const courseId = params.courseId as string;
  const moduleId = params.moduleId as string;

  useEffect(() => {
    async function fetchModule() {
      if (!courseId || !moduleId) return;
      setLoading(true);
      const moduleData = await getModuleById(courseId, moduleId);
      if (moduleData) {
        setModule(moduleData);
      } else {
        toast({ variant: 'destructive', title: 'Erro', description: 'Módulo não encontrado.' });
        router.push(`/admin/courses/edit/${courseId}`);
      }
      setLoading(false);
    }
    fetchModule();
  }, [courseId, moduleId, router, toast]);

  if (loading || !module) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Link href={`/admin/courses/edit/${courseId}`}>
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para o curso
        </Button>
      </Link>
      
      {/* Add module details editing form here in the future if needed */}

      <LessonsList courseId={courseId} module={module} />
    </div>
  );
}
