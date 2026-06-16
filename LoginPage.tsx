import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { followerService } from '../services/followerService';
import { profileService } from '../services/profileService';
import type { Profile } from '../types/database';

type Mode = 'followers' | 'following';

export function FollowersPage() {
  const { username, mode } = useParams<{ username: string; mode: string }>();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [targetProfile, setTargetProfile] = useState<Profile | null>(null);

  const currentMode: Mode = mode === 'seguindo' ? 'following' : 'followers';

  useEffect(() => {
    if (!username) return;
    const load = async () => {
      setLoading(true);
      try {
        const p = await profileService.getByUsername(username);
        setTargetProfile(p);
        if (!p) return;

        const data = currentMode === 'followers'
          ? await followerService.getFollowers(p.id)
          : await followerService.getFollowing(p.id);
        setProfiles(data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [username, currentMode]);

  const title = currentMode === 'followers' ? 'Seguidores' : 'Seguindo';

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-[#009739]" />
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h1>
          {targetProfile && (
            <p className="text-gray-400 text-xs">@{targetProfile.username}</p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <Link
          to={`/perfil/${username}/seguidores`}
          className={`flex-1 py-2 text-center rounded-xl text-sm font-medium transition-all ${
            currentMode === 'followers'
              ? 'bg-[#009739] text-white'
              : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
          }`}
        >
          Seguidores
        </Link>
        <Link
          to={`/perfil/${username}/seguindo`}
          className={`flex-1 py-2 text-center rounded-xl text-sm font-medium transition-all ${
            currentMode === 'following'
              ? 'bg-[#009739] text-white'
              : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
          }`}
        >
          Seguindo
        </Link>
      </div>

      {/* List */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 divide-y divide-gray-50 dark:divide-gray-800 overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-4">
            {[1,2,3].map(i => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                <div className="space-y-2 flex-1">
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : profiles.length === 0 ? (
          <div className="py-12 text-center text-gray-400">
            Nenhum {currentMode === 'followers' ? 'seguidor' : 'usuário seguido'} ainda.
          </div>
        ) : (
          profiles.map(p => (
            <Link
              key={p.id}
              to={`/perfil/${p.username}`}
              className="flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <Avatar src={p.avatar_url} name={p.full_name || p.username} size="md" />
              <div>
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{p.full_name || p.username}</p>
                <p className="text-gray-400 text-xs">@{p.username}</p>
                {p.bio && <p className="text-gray-500 text-xs mt-0.5 line-clamp-1">{p.bio}</p>}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
