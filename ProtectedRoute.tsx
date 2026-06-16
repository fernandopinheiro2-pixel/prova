import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Grid, MessageCircle, UserPlus, UserMinus, Settings } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { PostCard } from '../components/post/PostCard';
import { ProfileSkeleton, PostSkeleton } from '../components/ui/Skeleton';
import { profileService } from '../services/profileService';
import { followerService } from '../services/followerService';
import { postService } from '../services/postService';
import { messageService } from '../services/messageService';
import { notificationService } from '../services/notificationService';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import type { Profile, PostWithDetails } from '../types/database';

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user, profile: myProfile } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<PostWithDetails[]>([]);
  const [stats, setStats] = useState({ followers: 0, following: 0 });
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);

  const targetUsername = username || myProfile?.username;
  const isOwnProfile = !username || username === myProfile?.username;

  useEffect(() => {
    if (!targetUsername) return;
    const load = async () => {
      setLoading(true);
      try {
        const p = await profileService.getByUsername(targetUsername);
        if (!p) { navigate('/feed'); return; }
        setProfile(p);

        const [cnt, userPosts, following] = await Promise.all([
          followerService.getCount(p.id),
          postService.getUserPosts(p.id, user?.id),
          user && !isOwnProfile ? followerService.isFollowing(user.id, p.id) : Promise.resolve(false),
        ]);

        setStats(cnt);
        setPosts(userPosts);
        setIsFollowing(following as boolean);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [targetUsername, user?.id]);

  const handleFollow = async () => {
    if (!user || !profile) return;
    setFollowLoading(true);
    try {
      if (isFollowing) {
        await followerService.unfollow(user.id, profile.id);
        setIsFollowing(false);
        setStats(s => ({ ...s, followers: s.followers - 1 }));
      } else {
        await followerService.follow(user.id, profile.id);
        setIsFollowing(true);
        setStats(s => ({ ...s, followers: s.followers + 1 }));
        await notificationService.create(profile.id, user.id, 'follow');
      }
    } catch {
      toast.error('Erro ao atualizar seguimento.');
    } finally {
      setFollowLoading(false);
    }
  };

  const handleMessage = async () => {
    if (!user || !profile) return;
    try {
      const convId = await messageService.getOrCreateConversation(user.id, profile.id);
      navigate(`/mensagens/${convId}`);
    } catch {
      toast.error('Erro ao abrir conversa.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <ProfileSkeleton />
        <PostSkeleton />
        <PostSkeleton />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        {/* Cover */}
        <div className="h-24 bg-gradient-to-r from-[#009739] via-[#FEDD00] to-[#012169]" />

        <div className="px-4 pb-4">
          <div className="flex items-end justify-between -mt-10 mb-4">
            <Avatar
              src={profile.avatar_url}
              name={profile.full_name || profile.username}
              size="xl"
              className="ring-4 ring-white dark:ring-gray-900"
            />
            <div className="flex gap-2 mb-1">
              {isOwnProfile ? (
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Settings className="w-4 h-4" />}
                  onClick={() => navigate('/configuracoes')}
                >
                  Editar perfil
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<MessageCircle className="w-4 h-4" />}
                    onClick={handleMessage}
                  >
                    Mensagem
                  </Button>
                  <Button
                    variant={isFollowing ? 'ghost' : 'primary'}
                    size="sm"
                    loading={followLoading}
                    icon={isFollowing ? <UserMinus className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                    onClick={handleFollow}
                  >
                    {isFollowing ? 'Seguindo' : 'Seguir'}
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {profile.full_name || profile.username}
            </h1>
            <p className="text-gray-400 text-sm">@{profile.username}</p>
            {profile.bio && (
              <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">{profile.bio}</p>
            )}
            {profile.favorite_team && (
              <p className="text-sm text-[#009739] font-medium">⚽ {profile.favorite_team}</p>
            )}
          </div>

          {/* Stats */}
          <div className="flex gap-6 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <div className="text-center">
              <p className="font-bold text-gray-900 dark:text-white">{posts.length}</p>
              <p className="text-xs text-gray-400">Publicações</p>
            </div>
            <Link
              to={`/perfil/${profile.username}/seguidores`}
              className="text-center hover:opacity-70 transition-opacity"
            >
              <p className="font-bold text-gray-900 dark:text-white">{stats.followers}</p>
              <p className="text-xs text-gray-400">Seguidores</p>
            </Link>
            <Link
              to={`/perfil/${profile.username}/seguindo`}
              className="text-center hover:opacity-70 transition-opacity"
            >
              <p className="font-bold text-gray-900 dark:text-white">{stats.following}</p>
              <p className="text-xs text-gray-400">Seguindo</p>
            </Link>
          </div>
        </div>
      </div>

      {/* Posts */}
      <div>
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100 dark:border-gray-800">
          <Grid className="w-4 h-4 text-[#009739]" />
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Publicações</h2>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <div className="text-4xl">📮</div>
            <p className="text-gray-500">Nenhuma publicação ainda.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                onUpdate={(id, updates) => setPosts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p))}
                onDelete={(id) => setPosts(prev => prev.filter(p => p.id !== id))}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
