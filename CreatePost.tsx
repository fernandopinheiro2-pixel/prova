import React from 'react';
import { Navbar } from './Navbar';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../contexts/AuthContext';
import { messageService } from '../../services/messageService';
import { useState, useEffect } from 'react';

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user } = useAuth();
  const { unreadCount } = useNotifications(user?.id);
  const [msgCount, setMsgCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    messageService.getUnreadCount(user.id).then(setMsgCount).catch(() => {});
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar notifCount={unreadCount} msgCount={msgCount} />

      {/* Main Content */}
      <main className="md:ml-16 lg:ml-64 pt-16 md:pt-0 pb-20 md:pb-0 min-h-screen">
        <div className="max-w-2xl mx-auto px-4 py-4 md:py-6">
          {children}
        </div>
      </main>
    </div>
  );
}
