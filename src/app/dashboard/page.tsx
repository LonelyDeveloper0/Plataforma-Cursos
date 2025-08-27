
'use client';

import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { getStaticCourses, type Course } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { CourseCard } from '@/components/dashboard/course-card';
import { getCourses } from '@/actions/course'; 

function DashboardSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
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

export default function DashboardPage() {
  const auth = getAuth(firebaseApp);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setDisplayName(currentUser.displayName || "Mestre Cuca");
      }
    });
    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    async function loadCourses() {
      setLoading(true);
      // Fetch both static and dynamic courses and combine them
      const staticCoursesData = await getStaticCourses();
      const dynamicCoursesData = await getCourses();
      setCourses([...staticCoursesData, ...dynamicCoursesData]);
      setLoading(false);
    }
    loadCourses();
  }, []);

  if (loading || !user) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <section className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-2 text-transparent bg-clip-text bg-gradient-to-r from-primary via-amber-300 to-primary">
          Bem-vindo(a), {displayName}!
        </h1>
        <p className="text-lg text-muted-foreground">Sua jornada para o sucesso começa agora. Escolha um curso para começar.</p>
      </section>

      <h2 className="text-3xl font-bold font-headline mb-8 border-l-4 border-primary pl-4">Meus Cursos</h2>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </section>
    </div>
  );
}
