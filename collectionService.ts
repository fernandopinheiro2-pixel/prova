import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users, Star } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { StickerCard } from '../components/post/StickerCard';
import { profileService } from '../services/profileService';
import { stickerService } from '../services/stickerService';
import type { Profile, Sticker } from '../types/database';

type Tab = 'users' | 'stickers';

export function SearchPage() {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('users');
  const [users, setUsers] = useState<Profile[]>([]);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const [u, s] = await Promise.all([
        profileService.search(query),
        stickerService.search(query),
      ]);
      setUsers(u);
      setStickers(s);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Search className="w-5 h-5 text-[#009739]" />
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Pesquisar</h1>
      </div>

      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar usuários ou atletas..."
          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#009739] shadow-sm"
        />
        <button
          type="submit"
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-[#009739] text-white text-xs px-3 py-1.5 rounded-xl font-medium hover:bg-[#007a2e] transition-colors"
        >
          Buscar
        </button>
      </form>

      {searched && (
        <>
          {/* Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setTab('users')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                tab === 'users'
                  ? 'bg-[#009739] text-white'
                  : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
              }`}
            >
              <Users className="w-4 h-4" />
              Usuários ({users.length})
            </button>
            <button
              onClick={() => setTab('stickers')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                tab === 'stickers'
                  ? 'bg-[#009739] text-white'
                  : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
              }`}
            >
              <Star className="w-4 h-4" />
              Figurinhas ({stickers.length})
            </button>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[1,2,3].map(i => (
                <div key={i} className="flex gap-3 p-3 bg-white dark:bg-gray-900 rounded-2xl animate-pulse">
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : tab === 'users' ? (
            <div className="space-y-2">
              {users.length === 0 ? (
                <div className="text-center py-10 text-gray-400">Nenhum usuário encontrado.</div>
              ) : (
                users.map(profile => (
                  <Link
                    key={profile.id}
                    to={`/perfil/${profile.username}`}
                    className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-[#009739]/30 hover:shadow-sm transition-all"
                  >
                    <Avatar src={profile.avatar_url} name={profile.full_name || profile.username} size="md" />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{profile.full_name || profile.username}</p>
                      <p className="text-gray-400 text-xs">@{profile.username}</p>
                      {profile.bio && <p className="text-gray-500 text-xs mt-0.5 line-clamp-1">{profile.bio}</p>}
                    </div>
                  </Link>
                ))
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {stickers.length === 0 ? (
                <div className="col-span-full text-center py-10 text-gray-400">Nenhuma figurinha encontrada.</div>
              ) : (
                stickers.map(sticker => (
                  <Link key={sticker.id} to={`/figurinha/${sticker.id}`}>
                    <StickerCard sticker={sticker} compact />
                  </Link>
                ))
              )}
            </div>
          )}
        </>
      )}

      {!searched && (
        <div className="text-center py-16 space-y-3">
          <Search className="w-12 h-12 text-gray-200 dark:text-gray-700 mx-auto" />
          <p className="text-gray-400">Digite algo para começar a pesquisar</p>
        </div>
      )}
    </div>
  );
}
