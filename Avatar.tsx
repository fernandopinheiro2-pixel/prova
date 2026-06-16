import { useState, useEffect } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Avatar } from '../ui/Avatar';
import { commentService } from '../../services/commentService';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import type { CommentWithAuthor } from '../../types/database';

interface CommentsSectionProps {
  postId: string;
  postAuthorId: string;
  onCountChange: (count: number) => void;
}

export function CommentsSection({ postId, postAuthorId, onCountChange }: CommentsSectionProps) {
  const { user, profile } = useAuth();
  const [comments, setComments] = useState<CommentWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    commentService.getComments(postId)
      .then(data => {
        setComments(data);
        onCountChange(data.length);
      })
      .finally(() => setLoading(false));
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !text.trim()) return;
    setSubmitting(true);
    try {
      await commentService.addComment(postId, user.id, text.trim());
      if (postAuthorId !== user.id) {
        await notificationService.create(postAuthorId, user.id, 'comment', postId);
      }
      const updated = await commentService.getComments(postId);
      setComments(updated);
      onCountChange(updated.length);
      setText('');
    } catch {
      toast.error('Erro ao comentar.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await commentService.deleteComment(commentId);
      const updated = comments.filter(c => c.id !== commentId);
      setComments(updated);
      onCountChange(updated.length);
    } catch {
      toast.error('Erro ao excluir comentário.');
    }
  };

  return (
    <div className="border-t border-gray-50 dark:border-gray-800 px-4 py-3 space-y-3">
      {/* Input */}
      {user && (
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Avatar src={profile?.avatar_url} name={profile?.full_name || profile?.username} size="sm" />
          <div className="flex-1 relative">
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Adicione um comentário..."
              className="w-full bg-gray-50 dark:bg-gray-800 rounded-full px-4 py-2 text-sm text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#009739] pr-10"
            />
            <button
              type="submit"
              disabled={!text.trim() || submitting}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#009739] disabled:text-gray-300 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2].map(i => (
            <div key={i} className="flex gap-2 animate-pulse">
              <div className="w-7 h-7 bg-gray-200 dark:bg-gray-700 rounded-full" />
              <div className="flex-1 space-y-1">
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3 max-h-60 overflow-y-auto">
          {comments.map(comment => (
            <div key={comment.id} className="flex gap-2 group">
              <Avatar
                src={comment.author.avatar_url}
                name={comment.author.full_name || comment.author.username}
                size="xs"
              />
              <div className="flex-1 min-w-0">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl px-3 py-2">
                  <span className="text-xs font-semibold text-gray-900 dark:text-white mr-1">
                    {comment.author.username}
                  </span>
                  <span className="text-xs text-gray-700 dark:text-gray-300">{comment.content}</span>
                </div>
                <p className="text-[10px] text-gray-400 mt-0.5 ml-2">
                  {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true, locale: ptBR })}
                </p>
              </div>
              {user?.id === comment.author_id && (
                <button
                  onClick={() => handleDelete(comment.id)}
                  className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all p-1"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
          {comments.length === 0 && (
            <p className="text-center text-sm text-gray-400 py-2">Seja o primeiro a comentar!</p>
          )}
        </div>
      )}
    </div>
  );
}
