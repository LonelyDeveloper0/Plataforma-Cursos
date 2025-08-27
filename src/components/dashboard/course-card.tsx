
import Link from 'next/link';
import Image from 'next/image';
import type { Course } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <Link href={`/courses/${course.id}`} className="group block h-full">
      <Card className="h-full overflow-hidden transition-all duration-300 ease-in-out hover:border-primary hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2 flex flex-col">
        <div className="relative w-full aspect-video">
          <Image
            src={course.imageUrl}
            alt={`Imagem para o curso ${course.title}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            data-ai-hint="dessert chocolate"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        </div>
        <div className="flex flex-col flex-grow">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary transition-colors group-hover:text-amber-300">
              {course.title}
            </CardTitle>
            <CardDescription>{course.description}</CardDescription>
          </CardHeader>
          <div className="flex-grow" />
          <CardContent>
            <div className="flex items-center text-sm font-semibold text-muted-foreground group-hover:text-primary transition-colors">
              Acessar curso
              <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </div>
          </CardContent>
        </div>
      </Card>
    </Link>
  );
}
