/**
 * Hook para notificações em tempo real
 */

import { useState, useEffect } from 'react';
import { notificationService } from '../services/notificationService';
import type { NotificationWithActor } from '../types/database';

export function useNotifications(userId?: string) {
  const [notifications, setNotifications] = useState<NotificationWithActor[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const load = async () => {
      setLoading(true);
      try {
        const [data, count] = await Promise.all([
          notificationService.getNotifications(userId),
          notificationService.getUnreadCount(userId),
        ]);
        setNotifications(data);
        setUnreadCount(count);
      } finally {
        setLoading(false);
      }
    };

    load();

    const channel = notificationService.subscribeToNotifications(userId, () => {
      setUnreadCount(prev => prev + 1);
      load();
    });

    return () => {
      channel.unsubscribe();
    };
  }, [userId]);

  const markAllRead = async () => {
    if (!userId) return;
    await notificationService.markAllAsRead(userId);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return { notifications, unreadCount, loading, markAllRead };
}
