import { useState } from 'react';
import { Star, Image as ImageIcon, X } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { postService } from '../../services/postService';
import { stickerService } from '../../services/stickerService';
import { useAuth } from '../../contexts/AuthContext';
import { StickerCard } from './StickerCard';
import toast from 'react-hot-toast';
import type { Sticker } from '../../types/database';

interface CreatePostProps {
  onCreated: () => void;
}

export function CreatePost({ onCreated }: CreatePostProps) {
  const { user, profile } = useAuth();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [loadingStickers, setLoadingStickers] = useState(false);
  const [selectedSticker, setSelectedSticker] = useState<Sticker | null>(null);
  const [search, setSearch] = useState('');

  const handleOpenStickerPicker = async () => {
    setShowStickerPicker(true);
    setLoadingStickers(true);
    try {
      const data = user ? await stickerService.getByOwner(user.id) : [];
      setStickers(data);
    } finally {
      setLoadingStickers(false);
    }
  };

  const handleSearch = async (q: string) => {
    setSearch(q);
    if (q.trim()) {
      const data = await stickerService.search(q);
      setStickers(data);
    } else if (user) {
      const data = await stickerService.getByOwner(user.id);
      setStickers(data);
    }
  };

  const handleSubmit = async () => {
    if (!user || !content.trim()) return;
    setLoading(true);
    try {
      await postService.createPost(user.id, content.trim(), selectedSticker?.id);
      setContent('');
      setSelectedSticker(null);
      toast.success('Publicação criada!');
      onCreated();
    } catch {
      toast.error('Erro ao publicar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm">
      <div className="flex gap-3">
        <Avatar src={profile?.avatar_url} name={profile?.full_name || profile?.username} size="md" />
        <div className="flex-1 space-y-3">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Compartilhe uma figurinha ou pensamento sobre a Copa..."
            rows={3}
            className="w-full bg-transparent text-gray-800 dark:text-gray-200 text-sm placeholder-gray-400 resize-none focus:outline-none"
          />

          {selectedSticker && (
            <div className="relative inline-block">
              <StickerCard sticker={selectedSticker} compact className="w-32" />
              <button
                onClick={() => setSelectedSticker(null)}
                className="absolute -top-2 -right-2 w-5 h-5 bg-gray-900 text-white rounded-full flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {showStickerPicker && (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Suas figurinhas</span>
                <button onClick={() => setShowStickerPicker(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                value={search}
                onChange={e => handleSearch(e.target.value)}
                placeholder="Pesquisar atleta..."
                className="w-full text-sm px-3 py-1.5 rounded-lg bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#009739]"
              />
              {loadingStickers ? (
                <div className="grid grid-cols-4 gap-2">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-28 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : stickers.length > 0 ? (
                <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                  {stickers.map(s => (
                    <div
                      key={s.id}
                      onClick={() => { setSelectedSticker(s); setShowStickerPicker(false); }}
                      className="cursor-pointer hover:scale-105 transition-transform"
                    >
                      <StickerCard sticker={s} compact />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-sm text-gray-400 py-4">
                  Nenhuma figurinha encontrada.
                </p>
              )}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-3">
            <button
              onClick={handleOpenStickerPicker}
              className="flex items-center gap-1.5 text-[#009739] hover:bg-[#009739]/10 px-2 py-1.5 rounded-lg transition-colors text-sm font-medium"
            >
              <Star className="w-4 h-4" />
              Figurinha
            </button>
            <Button
              onClick={handleSubmit}
              disabled={!content.trim()}
              loading={loading}
              size="sm"
            >
              Publicar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
