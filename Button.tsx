import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Share2, Trash2, MoreHorizontal } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Avatar } from '../ui/Avatar';
import { StickerCard } from './StickerCard';
import { CommentsSection } from './CommentsSection';
import { likeService } from '../../services/likeService';
import { postService } from '../../services/postService';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import type { PostWithDetails } from '../../types/database';
import { cn } from '../../utils/cn';

interface PostCardProps {
  post: PostWithDetails;
  onUpdate: (id: string, updates: Partial<PostWithDetails>) => void;
  onDelete: (id: string) => void;
}

export function PostCard({ post, onUpdate, onDelete }: PostCardProps) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [liking, setLiking] = useState(false);

  const handleLike = async () => {
    if (!user || liking) return;
    setLiking(true);
    try {
      if (post.user_liked) {
        await likeService.unlike(post.id, user.id);
        onUpdate(post.id, { user_liked: false, likes_count: post.likes_count - 1 });
      } else {
        await likeService.like(post.id, user.id);
        onUpdate(post.id, { user_liked: true, likes_count: post.likes_count + 1 });
        if (post.author_id !== user.id) {
          await notificationService.create(post.author_id, user.id, 'like', post.id);
        }
      }
    } catch {
      toast.error('Erro ao curtir publicação.');
    } finally {
      setLiking(false);
    }
  };

  const handleDelete = async () => {
    try {
      await postService.deletePost(post.id);
      onDelete(post.id);
      toast.success('Publicação excluída.');
    } catch {
      toast.error('Erro ao excluir publicação.');
    }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/post/${post.id}`;
    navigator.clipboard.writeText(url).then(() => toast.success('Link copiado!'));
  };

  const timeAgo = formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: ptBR });
  const isOwner = user?.id === post.author_id;

  return (
    <article className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between px-4 pt-4 pb-2">
        <Link to={`/perfil/${post.author.username}`} className="flex items-center gap-3 group">
          <Avatar
            src={post.author.avatar_url}
            name={post.author.full_name || post.author.username}
            size="md"
          />
          <div>
            <p className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-[#009739] transition-colors">
              {post.author.full_name || post.author.username}
            </p>
            <p className="text-gray-400 text-xs">@{post.author.username} · {timeAgo}</p>
          </div>
        </Link>

        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-8 z-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-1 min-w-[130px]">
                  <button
                    onClick={() => { handleDelete(); setShowMenu(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                    Excluir
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {post.content && (
        <div className="px-4 pb-3">
          <p className="text-gray-800 dark:text-gray-200 text-sm leading-relaxed whitespace-pre-wrap">
            {post.content}
          </p>
        </div>
      )}

      {/* Sticker */}
      {post.sticker && (
        <div className="px-4 pb-3">
          <Link to={`/figurinha/${post.sticker.id}`}>
            <StickerCard sticker={post.sticker} compact className="max-w-[160px]" />
          </Link>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 px-4 py-3 border-t border-gray-50 dark:border-gray-800">
        <button
          onClick={handleLike}
          disabled={liking}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all',
            post.user_liked
              ? 'text-red-500 bg-red-50 dark:bg-red-900/20 hover:bg-red-100'
              : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-red-400'
          )}
        >
          <Heart className={cn('w-4 h-4', post.user_liked && 'fill-current')} />
          <span>{post.likes_count}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-[#009739] transition-all"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{post.comments_count}</span>
        </button>

        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-[#012169] transition-all ml-auto"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <CommentsSection
          postId={post.id}
          postAuthorId={post.author_id}
          onCountChange={(count) => onUpdate(post.id, { comments_count: count })}
        />
      )}
    </article>
  );
}
