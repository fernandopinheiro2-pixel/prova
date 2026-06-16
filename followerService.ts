import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, BookOpen } from 'lucide-react';
import { StickerCard } from '../components/post/StickerCard';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Badge, statusLabels, statusVariants } from '../components/ui/Badge';
import { stickerService } from '../services/stickerService';
import { collectionService } from '../services/collectionService';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import type { Sticker, Profile, CollectionStatus } from '../types/database';

export function StickerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [sticker, setSticker] = useState<(Sticker & { owner: Profile }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [collectionStatus, setCollectionStatus] = useState<CollectionStatus | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      try {
        const data = await stickerService.getById(id);
        setSticker(data as (Sticker & { owner: Profile }) | null);

        if (user && data) {
          const collection = await collectionService.getUserCollection(user.id);
          const item = collection.find(c => c.sticker_id === id);
          setCollectionStatus(item?.status || null);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, user?.id]);

  const handleAddToCollection = async (status: CollectionStatus) => {
    if (!user || !sticker) return;
    setSaving(true);
    try {
      await collectionService.addToCollection(user.id, sticker.id, status);
      setCollectionStatus(status);
      toast.success(`Adicionada como "${statusLabels[status]}" à sua coleção!`);
    } catch {
      toast.error('Erro ao adicionar à coleção.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveFromCollection = async () => {
    if (!user || !sticker) return;
    setSaving(true);
    try {
      await collectionService.removeFromCollection(user.id, sticker.id);
      setCollectionStatus(null);
      toast.success('Removida da coleção.');
    } catch {
      toast.error('Erro ao remover.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-48 h-80 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!sticker) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Figurinha não encontrada.</p>
        <Button onClick={() => navigate(-1)} variant="ghost" className="mt-4" icon={<ArrowLeft className="w-4 h-4" />}>
          Voltar
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Voltar</span>
      </button>

      <div className="flex justify-center">
        <div className="w-56">
          <StickerCard sticker={sticker} />
        </div>
      </div>

      {/* Info */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{sticker.athlete_name}</h1>
          <p className="text-gray-400 text-sm">{sticker.team} · {sticker.position}{sticker.shirt_number ? ` · #${sticker.shirt_number}` : ''}</p>
          {sticker.description && (
            <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm">{sticker.description}</p>
          )}
        </div>

        {/* Owner */}
        <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
          <Avatar src={sticker.owner.avatar_url} name={sticker.owner.full_name || sticker.owner.username} size="sm" />
          <div>
            <p className="text-xs text-gray-400">Criada por</p>
            <Link
              to={`/perfil/${sticker.owner.username}`}
              className="text-sm font-medium text-gray-900 dark:text-white hover:text-[#009739] transition-colors"
            >
              @{sticker.owner.username}
            </Link>
          </div>
        </div>

        {/* Collection Status */}
        {user && (
          <div className="pt-3 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-[#009739]" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Minha coleção</span>
              {collectionStatus && (
                <Badge variant={statusVariants[collectionStatus]}>
                  {statusLabels[collectionStatus]}
                </Badge>
              )}
            </div>

            {collectionStatus ? (
              <div className="flex gap-2">
                {(['have', 'want', 'repeated'] as CollectionStatus[]).map(status => (
                  <Button
                    key={status}
                    variant={collectionStatus === status ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => handleAddToCollection(status)}
                    loading={saving}
                  >
                    {statusLabels[status]}
                  </Button>
                ))}
                <Button variant="ghost" size="sm" onClick={handleRemoveFromCollection} loading={saving}>
                  Remover
                </Button>
              </div>
            ) : (
              <div className="flex gap-2 flex-wrap">
                {(['have', 'want', 'repeated'] as CollectionStatus[]).map(status => (
                  <Button
                    key={status}
                    variant="outline"
                    size="sm"
                    icon={<Plus className="w-3 h-3" />}
                    onClick={() => handleAddToCollection(status)}
                    loading={saving}
                  >
                    {statusLabels[status]}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
