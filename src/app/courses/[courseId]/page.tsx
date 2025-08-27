'use client';

import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { getStaticCourseById, type Course } from '@/lib/data';
import { getCompletedModules } from '@/lib/progress';
import { ModuleCard } from '@/components/dashboard/module-card';
import { Skeleton } from '@/components/ui/skeleton';
import { notFound, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { getCourseById } from '@/actions/course'; 

function CourseDashboardSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Skeleton className="h-8 w-48 mb-12" />
       <section className="text-center mb-12">
        <Skeleton className="h-12 w-3/4 mx-auto mb-4" />
        <Skeleton className="h-6 w-1/2 mx-auto" />
      </section>
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="space-y-4">
             <Skeleton className="h-[400px] w-full" />
             <Skeleton className="h-6 w-3/4" />
             <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </section>
    </div>
  );
}

export default function CoursePage() {
  const auth = getAuth(firebaseApp);
  const params = useParams();
  const courseId = params.courseId as string;

  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [completedModules, setCompletedModules] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setCompletedModules(getCompletedModules(currentUser.uid));
      }
    });
    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    async function loadCourse() {
      if (user === null) return; 

      setLoading(true);
      let courseData: Course | undefined;

      // Check if it's the static course first
      if (courseId === 'brigadeiro-pro') {
        courseData = await getStaticCourseById(courseId);
      } else {
        courseData = await getCourseById(courseId);
      }
      
      setCourse(courseData || null);
      setLoading(false);
    }
    loadCourse();
  }, [user, courseId]);

  if (loading) {
    return <CourseDashboardSkeleton />;
  }

  if (!course) {
    return notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Link href="/dashboard" passHref>
        <Button variant="ghost" className="mb-8 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para todos os cursos
        </Button>
      </Link>
      <section className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-2 text-transparent bg-clip-text bg-gradient-to-r from-primary via-amber-300 to-primary">
          {course.title}
        </h1>
        <p className="text-lg text-muted-foreground">{course.description}</p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
        {(course.modules || []).map((module, index) => {
          // The first module (index 0) is always unlocked for non-admins.
          const isLocked = index > 0 && !completedModules.includes(course.modules![index - 1].id);
          const previousModule = index > 0 ? course.modules![index - 1] : null;

          return (
            <ModuleCard
              key={module.id}
              module={module}
              isLocked={isLocked}
              previousModuleName={previousModule?.title}
            />
          );
        })}
         {(course.modules || []).length === 0 && (
            <div className="col-span-full text-center py-16">
                <p className="text-muted-foreground">Nenhum módulo disponível para este curso ainda.</p>
            </div>
        )}
      </section>
    </div>
  );
}
