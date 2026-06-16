import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Filter } from 'lucide-react';
import { StickerCard } from '../components/post/StickerCard';
import { Badge, statusLabels, statusVariants } from '../components/ui/Badge';
import { StickerCardSkeleton } from '../components/ui/Skeleton';
import { collectionService } from '../services/collectionService';
import { useAuth } from '../contexts/AuthContext';
import type { CollectionWithSticker, CollectionStatus } from '../types/database';

type Filter = 'all' | CollectionStatus;

export function CollectionPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<CollectionWithSticker[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [stats, setStats] = useState({ total: 0, have: 0, want: 0, repeated: 0 });

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      try {
        const [data, s] = await Promise.all([
          collectionService.getUserCollection(user.id),
          collectionService.getCollectionStats(user.id),
        ]);
        setItems(data);
        setStats(s);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  const filtered = filter === 'all' ? items : items.filter(i => i.status === filter);

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'Todas', count: stats.total },
    { key: 'have', label: 'Tenho', count: stats.have },
    { key: 'want', label: 'Quero', count: stats.want },
    { key: 'repeated', label: 'Repetidas', count: stats.repeated },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-[#009739]" />
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Minha Coleção</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-3 text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
          <p className="text-xs text-gray-400 mt-0.5">Total</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-3 text-center">
          <p className="text-2xl font-bold text-[#009739]">{stats.have}</p>
          <p className="text-xs text-gray-400 mt-0.5">Tenho</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-3 text-center">
          <p className="text-2xl font-bold text-[#FEDD00]">{stats.want}</p>
          <p className="text-xs text-gray-400 mt-0.5">Quero</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-3 text-center">
          <p className="text-2xl font-bold text-[#012169]">{stats.repeated}</p>
          <p className="text-xs text-gray-400 mt-0.5">Repetidas</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              filter === f.key
                ? 'bg-[#009739] text-white'
                : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-[#009739] hover:text-[#009739]'
            }`}
          >
            {f.label}
            <span className={`text-xs ${filter === f.key ? 'bg-white/20' : 'bg-gray-100 dark:bg-gray-800'} px-1.5 py-0.5 rounded-full`}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[1,2,3,4,5,6].map(i => <StickerCardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 space-y-2">
          <div className="text-4xl">📚</div>
          <p className="text-gray-500">Nenhuma figurinha nesta categoria.</p>
          <Link to="/figurinhas" className="text-[#009739] text-sm hover:underline">
            Explorar figurinhas
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {filtered.map(item => (
            <div key={item.id} className="relative">
              <Link to={`/figurinha/${item.sticker_id}`}>
                <StickerCard sticker={item.sticker} compact />
              </Link>
              <div className="mt-1 flex justify-center">
                <Badge variant={statusVariants[item.status]}>
                  {statusLabels[item.status]}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
