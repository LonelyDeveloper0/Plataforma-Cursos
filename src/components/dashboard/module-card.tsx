
import Link from 'next/link';
import Image from 'next/image';
import type { Module } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModuleCardProps {
  module: Module;
  isLocked: boolean;
  previousModuleName?: string | null;
}

export function ModuleCard({ module, isLocked, previousModuleName }: ModuleCardProps) {
  const isComingSoon = module.lessons.length === 0;
  const isInactive = isLocked || isComingSoon;

  const CardContentComponent = () => (
    <Card className={cn(
      "h-full overflow-hidden transition-all duration-300 ease-in-out flex flex-col",
      isInactive 
        ? "cursor-not-allowed border-dashed" 
        : "hover:border-primary hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2"
    )}>
      <div className={cn("relative w-full aspect-video", isInactive ? 'grayscale' : '')}>
        <Image
          src={module.imageUrl}
          alt={`Imagem para o módulo ${module.title}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className={cn("object-cover", !isInactive && "transition-transform duration-300 group-hover:scale-105")}
          data-ai-hint={isComingSoon ? "lock" : "dessert chocolate"}
        />
         <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
         {isInactive && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 p-4 text-center">
              <div className='flex flex-col items-center gap-2 text-white/90'>
                <Lock className="h-12 w-12" />
                {isLocked && previousModuleName && (
                   <p className="text-xs font-semibold">
                    Libere este material ao concluir o módulo:<br/> "{previousModuleName}"
                  </p>
                )}
              </div>
            </div>
          )}
      </div>
      <div className="flex flex-col flex-grow">
        <CardHeader>
          <CardTitle className={cn(
            "font-headline text-xl transition-colors",
            isInactive ? "text-muted-foreground" : "text-primary group-hover:text-amber-300"
          )}>
            {module.title}
          </CardTitle>
          <CardDescription>
              {isComingSoon ? "Novas aulas a caminho para decolar seu negócio." : 
              isLocked ? "Conclua o módulo anterior para desbloquear." : 
              module.description}
          </CardDescription>
        </CardHeader>
        <div className="flex-grow" />
        {!isInactive && (
          <CardContent>
            <div className="flex items-center text-sm font-semibold text-muted-foreground group-hover:text-primary transition-colors">
              Começar a aprender
              <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </div>
          </CardContent>
        )}
      </div>
    </Card>
  );
  
  if (isInactive) {
    return (
        <div className="block h-full">
            <CardContentComponent />
        </div>
    )
  }

  return (
    <Link href={`/modules/${module.id}`} className="group block h-full">
      <CardContentComponent />
    </Link>
  );
}
