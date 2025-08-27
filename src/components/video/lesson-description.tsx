
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Pencil, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LessonDescriptionProps {
  initialDescription?: string;
  isAdmin: boolean;
}

export function LessonDescription({ initialDescription = '', isAdmin }: LessonDescriptionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [description, setDescription] = useState(initialDescription);
  const { toast } = useToast();

  const handleSave = () => {
    // In a real app, you would call a server action here to save the description to the database.
    // For now, we'll just simulate it.
    console.log('Saving description:', description);
    toast({
      title: 'Descrição Salva!',
      description: 'A descrição da aula foi atualizada (simulação).',
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setDescription(initialDescription);
    setIsEditing(false);
  };
  
  const hasDescription = description && description.trim().length > 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
            <CardTitle className="font-headline text-xl">Descrição da Aula</CardTitle>
            <CardDescription>Resumo e pontos importantes abordados no vídeo.</CardDescription>
        </div>
        {isAdmin && (
          <Button variant="ghost" size="icon" onClick={() => setIsEditing(!isEditing)}>
            <Pencil className="h-5 w-5" />
            <span className="sr-only">Editar Descrição</span>
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-4 pt-4">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Adicione uma descrição detalhada para esta aula..."
              rows={8}
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={handleCancel}>Cancelar</Button>
              <Button onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />
                Salvar Descrição
              </Button>
            </div>
          </div>
        ) : (
            hasDescription ? (
                 <div className="prose prose-sm dark:prose-invert max-w-none pt-4 whitespace-pre-wrap text-foreground/90">
                    {description}
                </div>
            ) : (
                <p className="text-sm text-muted-foreground pt-4">
                    {isAdmin ? "Nenhuma descrição adicionada. Clique no lápis para adicionar uma." : "Nenhuma descrição disponível para esta aula."}
                </p>
            )
        )}
      </CardContent>
    </Card>
  );
}
