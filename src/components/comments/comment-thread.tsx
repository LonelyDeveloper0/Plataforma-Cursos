'use client';

import { useState } from 'react';
import type { Comment } from './comment-section';
import { formatTimestamp } from './comment-section';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MessageSquare, CornerDownRight, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { CommentForm } from './comment-form';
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


interface CommentThreadProps {
  comment: Comment;
  onReply: (text: string, parentId: string | null) => Promise<boolean>;
  isPostingReply: boolean;
  isAdmin: boolean;
  onDelete: (commentId: string) => void;
  currentUserId: string | undefined | null;
}

const getInitials = (name: string | null) => {
  if (!name) return '..';
  const names = name.split(' ');
  const first = names[0]?.[0] || '';
  const last = names.length > 1 ? names[names.length - 1]?.[0] : '';
  return `${first}${last}`.toUpperCase();
};

export function CommentThread({ comment, onReply, isPostingReply, isAdmin, onDelete, currentUserId }: CommentThreadProps) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [areRepliesVisible, setAreRepliesVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleReplySubmit = async (text: string) => {
    const success = await onReply(text, comment.id);
    if (success) {
      setShowReplyForm(false);
       if (!areRepliesVisible) {
        setAreRepliesVisible(true);
      }
    }
    return success;
  };

  const handleDeleteClick = async () => {
    setIsDeleting(true);
    await onDelete(comment.id);
    // No need to set isDeleting to false as the component will unmount
  };

  const toggleRepliesVisibility = () => {
    setAreRepliesVisible(prev => !prev);
  }

  const hasReplies = comment.replies && comment.replies.length > 0;
  const canDelete = isAdmin || (currentUserId && currentUserId === comment.authorId);

  return (
    <div className="flex flex-col gap-3">
      <Card className={isDeleting ? 'opacity-50' : ''}>
        <CardHeader className="p-4">
          <div className="flex items-start gap-4">
            <Avatar className="h-10 w-10 border">
              <AvatarImage src={comment.authorPhotoURL ?? undefined} alt={comment.authorName} />
              <AvatarFallback>{getInitials(comment.authorName)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{comment.authorName}</p>
                <time className="text-xs text-muted-foreground">
                  {formatTimestamp(comment.timestamp)}
                </time>
              </div>
              <div className="pt-2">
                <p className="text-sm text-foreground/90 whitespace-pre-wrap">{comment.text}</p>
              </div>
              <div className="mt-3 flex items-center gap-2">
                 <Button variant="ghost" size="sm" onClick={() => setShowReplyForm(!showReplyForm)}>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Responder
                </Button>
                {canDelete && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Excluir
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta ação não pode ser desfeita. Isso irá excluir permanentemente o comentário e todas as suas respostas.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteClick}>Excluir</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
        {showReplyForm && (
          <CardContent className="p-4 pt-0">
             <CommentForm 
                onSubmit={handleReplySubmit}
                isLoading={isPostingReply}
                placeholder={`Respondendo a ${comment.authorName}...`}
             />
          </CardContent>
        )}
      </Card>

      {hasReplies && !isDeleting && (
        <div className="pl-6 border-l-2 border-primary/20 flex flex-col gap-3">
           <Button 
              variant="ghost" 
              size="sm" 
              className="justify-start text-primary"
              onClick={toggleRepliesVisibility}
            >
              {areRepliesVisible ? (
                <ChevronUp className="mr-2 h-4 w-4" />
              ) : (
                <ChevronDown className="mr-2 h-4 w-4" />
              )}
              {areRepliesVisible ? 'Ocultar respostas' : `Ver as ${comment.replies.length} respostas`}
          </Button>

          {areRepliesVisible && (
            <div className="flex flex-col gap-3 animate-slide-down">
                {comment.replies.map(reply => (
                    <div key={reply.id} className="flex items-start gap-2">
                        <CornerDownRight className="h-5 w-5 mt-5 text-primary/50 flex-shrink-0" />
                        <div className="flex-grow">
                            <CommentThread 
                                comment={reply}
                                onReply={onReply}
                                isPostingReply={isPostingReply}
                                isAdmin={isAdmin}
                                onDelete={onDelete}
                                currentUserId={currentUserId}
                            />
                        </div>
                    </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
