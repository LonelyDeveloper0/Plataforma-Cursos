'use client';

import { getStaticModuleById, getStaticCourseByModuleId, type Module, type Lesson, type Course } from '@/lib/data';
import { getModuleById, getCourseById } from '@/actions/course';
import { notFound, useSearchParams, useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle, PartyPopper, Loader2, Lock, Menu } from 'lucide-react';
import { VideoPlayer } from '@/components/video/video-player';
import { LessonPlaylist } from '@/components/video/lesson-playlist';
import { Card } from '@/components/ui/card';
import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { getCompletedLessons, getCompletedModules, saveCompletedLessons, saveCompletedModules } from '@/lib/progress';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetHeader
} from "@/components/ui/sheet"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { CommentSection } from '@/components/comments/comment-section';
import { Separator } from '@/components/ui/separator';
import { LessonDescription } from '@/components/video/lesson-description';
import { getCurrentUserRole } from '@/actions/user';

async function fetchModuleAndCourse(moduleId: string, isStatic: boolean, courseId?: string): Promise<[Module | null, Course | null]> {
    if (isStatic) {
        const moduleData = await getStaticModuleById(moduleId);
        const courseData = await getStaticCourseByModuleId(moduleId);
        return [moduleData || null, courseData || null];
    } else if (courseId) {
        const moduleData = await getModuleById(courseId, moduleId);
        const courseData = await getCourseById(courseId);
        return [moduleData || null, courseData || null];
    }
    return [null, null];
}

export default function ModulePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const auth = getAuth(firebaseApp);

  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [course, setCourse] = useState<Course | null>(null);
  const [module, setModule] = useState<Module | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCongrats, setShowCongrats] = useState(false);

  const moduleId = params.moduleId as string;
  const courseId = searchParams.get('courseId'); // Dynamic courses need this
  const lessonId = searchParams.get('lesson');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
       if (currentUser) {
        const role = await getCurrentUserRole(currentUser.uid);
        setIsAdmin(role === 'admin');
      } else {
        setIsAdmin(false);
      }
      if (!currentUser) {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    async function fetchData() {
      if (!moduleId || !user) return;
      setLoading(true);

      const isStaticModule = !courseId;
      
      const [moduleData, courseData] = await fetchModuleAndCourse(moduleId, isStaticModule, courseId || undefined);

      if (!moduleData) {
        setModule(null);
        setCurrentLesson(null);
        setLoading(false);
        return;
      }
      
      setCourse(courseData || null);
      
      const completedLessons = getCompletedLessons(user.uid);
      const mutableModule = JSON.parse(JSON.stringify(moduleData));
      
      let firstUnlockedLesson: Lesson | undefined;
      mutableModule.lessons.forEach((lesson: Lesson, index: number) => {
        if (completedLessons.includes(lesson.id)) {
          lesson.isCompleted = true;
        }

        const isLocked = index > 0 && !mutableModule.lessons[index - 1].isCompleted;
        if (!isLocked && !firstUnlockedLesson) {
          firstUnlockedLesson = lesson;
        }
      });
      
      setModule(mutableModule);

      const lessonIdToLoad = lessonId || firstUnlockedLesson?.id || mutableModule.lessons[0]?.id;

      if (lessonIdToLoad) {
        const lessonFromState = mutableModule.lessons.find((l: Lesson) => l.id === lessonIdToLoad);
        setCurrentLesson(lessonFromState || null);
      } else {
        setCurrentLesson(null);
      }
      setLoading(false);
    }

    if (user) {
      fetchData();
    }
  }, [moduleId, lessonId, user, courseId]);
  
  const toggleLessonCompletion = () => {
    if (module && currentLesson && user) {
        const isCompleted = !currentLesson.isCompleted;

        const updatedLessons = module.lessons.map(lesson => 
            lesson.id === currentLesson.id ? { ...lesson, isCompleted: isCompleted } : lesson
        );
        const updatedModule = { ...module, lessons: updatedLessons };
        setModule(updatedModule);
        
        const updatedCurrentLesson = updatedLessons.find(l => l.id === currentLesson.id);
        if (updatedCurrentLesson) {
          setCurrentLesson(updatedCurrentLesson);
        }

        const completedLessons = getCompletedLessons(user.uid);
        let newCompletedLessons: string[];

        if (isCompleted) {
            if (!completedLessons.includes(currentLesson.id)) {
                newCompletedLessons = [...completedLessons, currentLesson.id];
                saveCompletedLessons(user.uid, newCompletedLessons);
            }
            
            const currentLessonIndex = module.lessons.findIndex(l => l.id === currentLesson.id);
            const isLastLesson = currentLessonIndex === module.lessons.length - 1;
            
            if (isLastLesson) {
                const completedModules = getCompletedModules(user.uid);
                if (!completedModules.includes(module.id)) {
                    setShowCongrats(true);
                    saveCompletedModules(user.uid, [...completedModules, module.id]);
                }
            } else {
                const nextLesson = module.lessons[currentLessonIndex + 1];
                if (nextLesson) {
                    const url = courseId 
                        ? `/modules/${module.id}?courseId=${courseId}&lesson=${nextLesson.id}`
                        : `/modules/${module.id}?lesson=${nextLesson.id}`;
                    router.push(url);
                }
            }

        } else {
            newCompletedLessons = completedLessons.filter(id => id !== currentLesson.id);
            saveCompletedLessons(user.uid, newCompletedLessons);
        }
    }
  };

  if (loading || !user) {
     return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!module) {
    notFound();
  }
  
  if (!currentLesson) {
    return (
        <div className="container mx-auto p-8 text-center">
            <h1 className="text-2xl font-bold">Nenhuma aula encontrada neste módulo.</h1>
             <Link href={course ? `/courses/${course.id}` : '/dashboard'} passHref>
                <Button variant="outline" className="mt-4">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar para o curso
                </Button>
            </Link>
        </div>
    );
  }

  const isCurrentLessonLocked = () => {
    if(!module) return true;
    const currentLessonIndex = module.lessons.findIndex(l => l.id === currentLesson.id);
    if(currentLessonIndex === 0) return false;
    if(isAdmin) return false;
    return !module.lessons[currentLessonIndex-1].isCompleted
  }


  return (
    <div className="flex min-h-screen">
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
           <div className="flex justify-between items-center mb-6">
            {course && (
                <Link href={`/courses/${course.id}`} passHref>
                  <Button variant="ghost" className="mb-2 text-muted-foreground hover:text-foreground">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar para o curso
                  </Button>
                </Link>
            )}
             <div className="lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Abrir playlist</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[320px] p-0">
                  <SheetHeader>
                    <SheetTitle className="sr-only">Playlist de Aulas</SheetTitle>
                  </SheetHeader>
                  <LessonPlaylist module={module} currentLessonId={currentLesson.id} isAdmin={isAdmin} courseId={courseId} />
                </SheetContent>
              </Sheet>
            </div>
          </div>
            <h1 className="text-2xl md:text-3xl font-bold font-headline text-primary mb-6">{currentLesson.title}</h1>

          <div className="aspect-video w-full rounded-lg overflow-hidden border shadow-2xl shadow-primary/10 mb-8">
             {isCurrentLessonLocked() ? (
              <div className="w-full h-full bg-gray-900 flex items-center justify-center text-white flex-col gap-4">
                <Lock size={48} />
                <h2 className="text-2xl font-bold">Aula bloqueada</h2>
                <p>Conclua a aula anterior para desbloquear.</p>
              </div>
            ) : (
              <VideoPlayer videoUrl={currentLesson.videoUrl} />
            )}
          </div>

          {!isCurrentLessonLocked() && (
            <>
              <LessonDescription 
                initialDescription={currentLesson.description} 
                isAdmin={isAdmin} 
              />
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-lg border border-border p-6 my-8">
                  <div className="text-center sm:text-left">
                      <h3 className="text-lg font-semibold font-headline">Concluiu esta aula?</h3>
                      <p className="text-sm text-muted-foreground">Marque para acompanhar seu progresso.</p>
                  </div>
                  <Button size="lg" onClick={toggleLessonCompletion} variant={currentLesson.isCompleted ? 'secondary' : 'default'}>
                      <CheckCircle className="mr-2 h-5 w-5" />
                      {currentLesson.isCompleted ? 'Aula Concluída' : 'Marcar como Concluída'}
                  </Button>
              </div>
            </>
          )}

          {!isCurrentLessonLocked() && (
            <>
              <Separator className="my-8" />
              <CommentSection lessonId={currentLesson.id} />
            </>
          )}
        </div>
      </main>

      <aside className="hidden lg:block w-96 min-h-screen border-l border-border">
          <Card className="rounded-none h-full overflow-y-auto">
            <LessonPlaylist module={module} currentLessonId={currentLesson.id} isAdmin={isAdmin} courseId={courseId} />
          </Card>
      </aside>

      <AlertDialog open={showCongrats} onOpenChange={setShowCongrats}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <div className="flex justify-center mb-4">
                    <PartyPopper className="h-16 w-16 text-yellow-400" />
                </div>
                <AlertDialogTitle className="text-center text-2xl font-bold font-headline">
                    Parabéns!
                </AlertDialogTitle>
                <AlertDialogDescription className="text-center">
                    Você concluiu o módulo "{module.title}"! Você está um passo mais perto de se tornar um mestre confeiteiro.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogAction onClick={() => setShowCongrats(false)}>
                    Continuar
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
