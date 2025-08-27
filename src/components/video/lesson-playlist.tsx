'use client';

import { Lesson, Module } from '@/lib/data';
import { cn } from '@/lib/utils';
import { CheckCircle, Lock, Circle } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface LessonPlaylistProps {
  module: Module;
  currentLessonId: string;
  isAdmin: boolean;
  courseId: string | null;
}

export function LessonPlaylist({ module, currentLessonId, isAdmin, courseId }: LessonPlaylistProps) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col p-4">
        <h2 className="text-xl font-bold font-headline mb-4">{module.title}</h2>
        <nav className="flex flex-col gap-1">
        {module.lessons.map((lesson, index) => {
            const isCurrent = lesson.id === currentLessonId;
            const isCompleted = lesson.isCompleted;
            let isLocked = index > 0 && !module.lessons[index-1].isCompleted;
            
            if (isAdmin) {
              isLocked = false;
            }

            const baseHref = `/modules/${module.id}`;
            const queryParams = new URLSearchParams();
            if (courseId) {
                queryParams.set('courseId', courseId);
            }
            queryParams.set('lesson', lesson.id);

            const href = `${baseHref}?${queryParams.toString()}`;

            return (
            <Link
                key={lesson.id}
                href={isLocked ? pathname : href}
                className={cn(
                'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all',
                isCurrent
                    ? 'bg-primary/20 text-primary'
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                isLocked ? 'cursor-not-allowed opacity-60' : ''
                )}
                aria-disabled={isLocked}
                tabIndex={isLocked ? -1 : undefined}
            >
                {isLocked ? (
                    <Lock className="h-5 w-5 flex-shrink-0" />
                ) : isCompleted ? (
                    <CheckCircle className="h-5 w-5 flex-shrink-0 text-green-500" />
                ) : (
                    <Circle className="h-5 w-5 flex-shrink-0" />
                )}
                <span className="flex-grow truncate">{lesson.title}</span>
                <span className="text-xs">{lesson.duration}</span>
            </Link>
            );
        })}
        </nav>
    </div>
  );
}
