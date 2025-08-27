'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Send, Loader2 } from 'lucide-react';

interface CommentFormProps {
  onSubmit: (text: string) => Promise<boolean>;
  isLoading: boolean;
  placeholder?: string;
}

export function CommentForm({ onSubmit, isLoading, placeholder = "Deixe seu comentário ou dúvida..." }: CommentFormProps) {
  const [commentText, setCommentText] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || isLoading) {
      return;
    }

    const success = await onSubmit(commentText.trim());
    if (success) {
      setCommentText('');
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Textarea
            placeholder={placeholder}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            rows={3}
            disabled={isLoading}
          />
          <Button type="submit" disabled={isLoading || !commentText.trim()} className="self-end">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            {isLoading ? 'Enviando...' : 'Enviar Comentário'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
