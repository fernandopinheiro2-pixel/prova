import { useEffect, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import { Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFeed } from '../hooks/useFeed';
import { PostCard } from '../components/post/PostCard';
import { CreatePost } from '../components/post/CreatePost';
import { PostSkeleton } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';

export function FeedPage() {
  const { user } = useAuth();
  const { posts, loading, hasMore, error, loadMore, refresh, updatePost, removePost } = useFeed(user?.id);
  const { ref, inView } = useInView({ threshold: 0.1 });

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    if (inView && hasMore && !loading) {
      loadMore();
    }
  }, [inView, hasMore, loading]);

  return (
    <div className="space-y-4">
      {/* Create Post */}
      <CreatePost onCreated={refresh} />

      {/* Feed Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Feed</h2>
        <Button variant="ghost" size="sm" onClick={refresh} icon={<RefreshCw className="w-4 h-4" />}>
          Atualizar
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl p-4 text-sm text-center">
          {error}
        </div>
      )}

      {/* Posts */}
      <div className="space-y-4">
        {loading && posts.length === 0 ? (
          <>
            <PostSkeleton />
            <PostSkeleton />
            <PostSkeleton />
          </>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <div className="text-5xl">⚽</div>
            <p className="text-gray-500 dark:text-gray-400 font-medium">Nenhuma publicação ainda.</p>
            <p className="text-gray-400 text-sm">Seja o primeiro a compartilhar uma figurinha!</p>
          </div>
        ) : (
          posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              onUpdate={updatePost}
              onDelete={removePost}
            />
          ))
        )}
      </div>

      {/* Infinite scroll trigger */}
      <div ref={ref} className="py-4 flex justify-center">
        {loading && posts.length > 0 && (
          <Loader2 className="w-6 h-6 text-[#009739] animate-spin" />
        )}
        {!hasMore && posts.length > 0 && (
          <p className="text-sm text-gray-400">Você chegou ao fim do feed.</p>
        )}
      </div>
    </div>
  );
}
