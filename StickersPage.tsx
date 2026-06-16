import { useState, useEffect } from 'react';
import { Star, Users, Heart, MessageCircle, BookOpen, TrendingUp } from 'lucide-react';
import { profileService } from '../services/profileService';
import { useAuth } from '../contexts/AuthContext';

interface Stat {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  bg: string;
}

export function DashboardPage() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    stickers_count: 0,
    posts_count: 0,
    followers_count: 0,
    following_count: 0,
    likes_received: 0,
    comments_received: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    profileService.getStats(profile.id)
      .then(setStats)
      .finally(() => setLoading(false));
  }, [profile?.id]);

  const statItems: Stat[] = [
    {
      label: 'Figurinhas',
      value: stats.stickers_count,
      icon: <Star className="w-5 h-5" />,
      color: 'text-[#009739]',
      bg: 'bg-green-50 dark:bg-green-900/20',
    },
    {
      label: 'Publicações',
      value: stats.posts_count,
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'text-blue-500',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
    },
    {
      label: 'Seguidores',
      value: stats.followers_count,
      icon: <Users className="w-5 h-5" />,
      color: 'text-[#012169]',
      bg: 'bg-indigo-50 dark:bg-indigo-900/20',
    },
    {
      label: 'Seguindo',
      value: stats.following_count,
      icon: <Users className="w-5 h-5" />,
      color: 'text-purple-500',
      bg: 'bg-purple-50 dark:bg-purple-900/20',
    },
    {
      label: 'Curtidas recebidas',
      value: stats.likes_received,
      icon: <Heart className="w-5 h-5" />,
      color: 'text-red-500',
      bg: 'bg-red-50 dark:bg-red-900/20',
    },
    {
      label: 'Comentários recebidos',
      value: stats.comments_received,
      icon: <MessageCircle className="w-5 h-5" />,
      color: 'text-yellow-500',
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Visão geral da sua atividade</p>
      </div>

      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-[#009739] via-[#00b847] to-[#012169] rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Star className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-lg">Olá, {profile?.full_name || profile?.username}! 👋</h2>
            <p className="text-white/80 text-sm">Veja como está sua coleção</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-white/70" />
          <span className="text-white/80 text-sm">
            Coleção ativa com <strong className="text-white">{stats.stickers_count}</strong> figurinhas
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {statItems.map((stat, i) => (
          <div
            key={i}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm"
          >
            {loading ? (
              <div className="space-y-2 animate-pulse">
                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                <div className="h-7 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
              </div>
            ) : (
              <>
                <div className={`inline-flex p-2 rounded-xl ${stat.bg} ${stat.color} mb-3`}>
                  {stat.icon}
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{stat.label}</p>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
