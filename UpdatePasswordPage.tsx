import { Link } from 'react-router-dom';
import { Bell, Heart, MessageCircle, UserPlus, Mail } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { useNotifications } from '../hooks/useNotifications';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { NotificationWithActor } from '../types/database';

const typeConfig = {
  like: { icon: Heart, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20', label: 'curtiu sua publicação' },
  comment: { icon: MessageCircle, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20', label: 'comentou na sua publicação' },
  follow: { icon: UserPlus, color: 'text-[#009739]', bg: 'bg-green-50 dark:bg-green-900/20', label: 'começou a te seguir' },
  message: { icon: Mail, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20', label: 'te enviou uma mensagem' },
};

function NotificationItem({ n }: { n: NotificationWithActor }) {
  const config = typeConfig[n.type];
  const Icon = config.icon;

  const getLink = () => {
    if (n.type === 'follow' && n.actor) return `/perfil/${n.actor.username}`;
    if (n.post_id) return `/post/${n.post_id}`;
    if (n.type === 'message') return '/mensagens';
    return '#';
  };

  return (
    <Link to={getLink()} className={`flex items-center gap-3 p-4 rounded-2xl transition-colors ${n.read ? '' : 'bg-[#009739]/5 dark:bg-[#009739]/10'} hover:bg-gray-50 dark:hover:bg-gray-800`}>
      <div className="relative">
        {n.actor ? (
          <Avatar src={n.actor.avatar_url} name={n.actor.full_name || n.actor.username} size="md" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700" />
        )}
        <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${config.bg}`}>
          <Icon className={`w-3 h-3 ${config.color}`} />
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-800 dark:text-gray-200">
          {n.actor && (
            <span className="font-semibold">{n.actor.full_name || n.actor.username} </span>
          )}
          {config.label}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">
          {formatDistanceToNow(new Date(n.created_at), { addSuffix: true, locale: ptBR })}
        </p>
      </div>

      {!n.read && (
        <div className="w-2 h-2 rounded-full bg-[#009739] flex-shrink-0" />
      )}
    </Link>
  );
}

export function NotificationsPage() {
  const { user } = useAuth();
  const { notifications, loading, markAllRead } = useNotifications(user?.id);

  const unread = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#009739]" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Notificações</h1>
          {unread > 0 && (
            <span className="w-5 h-5 bg-[#009739] text-white text-xs font-bold rounded-full flex items-center justify-center">
              {unread}
            </span>
          )}
        </div>
        {unread > 0 && (
          <Button variant="ghost" size="sm" onClick={markAllRead}>
            Marcar tudo como lido
          </Button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 divide-y divide-gray-50 dark:divide-gray-800 overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-4">
            {[1,2,3,4].map(i => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <Bell className="w-12 h-12 text-gray-200 dark:text-gray-700 mb-3" />
            <p className="text-gray-400 font-medium">Nenhuma notificação</p>
            <p className="text-gray-300 text-sm dark:text-gray-600 mt-1">
              Quando alguém interagir com você, você verá aqui.
            </p>
          </div>
        ) : (
          notifications.map(n => <NotificationItem key={n.id} n={n} />)
        )}
      </div>
    </div>
  );
}
