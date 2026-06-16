/**
 * Hook para feed com infinite scroll
 */

import { useState, useCallback } from 'react';
import { postService } from '../services/postService';
import type { PostWithDetails } from '../types/database';

export function useFeed(userId?: string) {
  const [posts, setPosts] = useState<PostWithDetails[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    setError(null);
    try {
      const newPosts = await postService.getFeed(page, userId);
      if (newPosts.length < 10) setHasMore(false);
      setPosts(prev => {
        const ids = new Set(prev.map(p => p.id));
        return [...prev, ...newPosts.filter(p => !ids.has(p.id))];
      });
      setPage(prev => prev + 1);
    } catch (e) {
      setError('Erro ao carregar publicações.');
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, page, userId]);

  const refresh = useCallback(async () => {
    setPage(0);
    setHasMore(true);
    setPosts([]);
    setLoading(true);
    setError(null);
    try {
      const newPosts = await postService.getFeed(0, userId);
      if (newPosts.length < 10) setHasMore(false);
      setPosts(newPosts);
      setPage(1);
    } catch (e) {
      setError('Erro ao carregar publicações.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const updatePost = useCallback((postId: string, updates: Partial<PostWithDetails>) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, ...updates } : p));
  }, []);

  const removePost = useCallback((postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
  }, []);

  return { posts, loading, hasMore, error, loadMore, refresh, updatePost, removePost };
}
