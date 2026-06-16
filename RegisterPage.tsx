import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Send, MessageCircle, Search } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { messageService } from '../services/messageService';
import { profileService } from '../services/profileService';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import toast from 'react-hot-toast';
import type { ConversationWithProfile, Message, Profile } from '../types/database';

export function MessagesPage() {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [conversations, setConversations] = useState<ConversationWithProfile[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeConv, setActiveConv] = useState<ConversationWithProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [searchUser, setSearchUser] = useState('');
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadConversations = async () => {
    if (!user) return;
    try {
      const data = await messageService.getUserConversations(user.id);
      setConversations(data);
      if (conversationId) {
        const conv = data.find(c => c.id === conversationId);
        if (conv) setActiveConv(conv);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadConversations(); }, [user?.id]);

  useEffect(() => {
    if (!activeConv || !user) return;
    const load = async () => {
      const msgs = await messageService.getMessages(activeConv.id);
      setMessages(msgs);
      await messageService.markAsRead(activeConv.id, user.id);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    };
    load();

    const channel = messageService.subscribeToMessages(activeConv.id, (msg) => {
      setMessages(prev => [...prev, msg]);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    });

    return () => { channel.unsubscribe(); };
  }, [activeConv?.id, user?.id]);

  const handleSend = async () => {
    if (!user || !activeConv || !text.trim()) return;
    setSending(true);
    try {
      await messageService.sendMessage(activeConv.id, user.id, text.trim());
      setText('');
      await loadConversations();
    } catch {
      toast.error('Erro ao enviar mensagem.');
    } finally {
      setSending(false);
    }
  };

  const handleSearchUser = async (q: string) => {
    setSearchUser(q);
    if (q.trim().length > 1) {
      const results = await profileService.search(q);
      setSearchResults(results.filter(p => p.id !== user?.id));
    } else {
      setSearchResults([]);
    }
  };

  const handleStartConversation = async (profile: Profile) => {
    if (!user) return;
    try {
      const convId = await messageService.getOrCreateConversation(user.id, profile.id);
      navigate(`/mensagens/${convId}`);
      setSearchUser('');
      setSearchResults([]);
      await loadConversations();
    } catch {
      toast.error('Erro ao iniciar conversa.');
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-2rem)] flex bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
      {/* Sidebar */}
      <div className={`w-full md:w-80 border-r border-gray-100 dark:border-gray-800 flex flex-col ${activeConv ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 mb-3">
            <MessageCircle className="w-5 h-5 text-[#009739]" />
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Mensagens</h1>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={searchUser}
              onChange={e => handleSearchUser(e.target.value)}
              placeholder="Nova conversa..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#009739]"
            />
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 z-10">
                {searchResults.map(profile => (
                  <button
                    key={profile.id}
                    onClick={() => handleStartConversation(profile)}
                    className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Avatar src={profile.avatar_url} name={profile.full_name || profile.username} size="sm" />
                    <div className="text-left">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{profile.full_name || profile.username}</p>
                      <p className="text-xs text-gray-400">@{profile.username}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="space-y-2 p-2">
              {[1,2,3].map(i => (
                <div key={i} className="flex gap-3 p-3 animate-pulse">
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center px-4">
              <MessageCircle className="w-10 h-10 text-gray-300 mb-3" />
              <p className="text-gray-400 text-sm">Nenhuma conversa ainda.</p>
              <p className="text-gray-300 text-xs mt-1">Pesquise um usuário acima.</p>
            </div>
          ) : (
            conversations.map(conv => (
              <button
                key={conv.id}
                onClick={() => { setActiveConv(conv); navigate(`/mensagens/${conv.id}`); }}
                className={`w-full flex items-center gap-3 p-3 transition-colors text-left ${
                  activeConv?.id === conv.id
                    ? 'bg-[#009739]/10 dark:bg-[#009739]/20'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <Avatar
                  src={conv.other_user.avatar_url}
                  name={conv.other_user.full_name || conv.other_user.username}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {conv.other_user.full_name || conv.other_user.username}
                    </p>
                    {conv.last_message_at && (
                      <p className="text-[10px] text-gray-400 flex-shrink-0 ml-2">
                        {formatDistanceToNow(new Date(conv.last_message_at), { addSuffix: false, locale: ptBR })}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-400 truncate">{conv.last_message || 'Nenhuma mensagem'}</p>
                    {conv.unread_count > 0 && (
                      <span className="ml-2 w-5 h-5 bg-[#009739] text-white text-[10px] font-bold rounded-full flex items-center justify-center flex-shrink-0">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      {activeConv ? (
        <div className={`flex-1 flex flex-col ${activeConv ? 'flex' : 'hidden md:flex'}`}>
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
            <button
              onClick={() => { setActiveConv(null); navigate('/mensagens'); }}
              className="md:hidden text-gray-400 hover:text-gray-600 mr-1"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <Avatar
              src={activeConv.other_user.avatar_url}
              name={activeConv.other_user.full_name || activeConv.other_user.username}
              size="sm"
            />
            <div>
              <Link
                to={`/perfil/${activeConv.other_user.username}`}
                className="text-sm font-semibold text-gray-900 dark:text-white hover:text-[#009739] transition-colors"
              >
                {activeConv.other_user.full_name || activeConv.other_user.username}
              </Link>
              <p className="text-xs text-gray-400">@{activeConv.other_user.username}</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map(msg => {
              const isMe = msg.sender_id === user?.id;
              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                      isMe
                        ? 'bg-[#009739] text-white rounded-tr-sm'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-sm'
                    }`}
                  >
                    <p>{msg.content}</p>
                    <p className={`text-[10px] mt-1 ${isMe ? 'text-white/60' : 'text-gray-400'}`}>
                      {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true, locale: ptBR })}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-100 dark:border-gray-800">
            <form
              onSubmit={e => { e.preventDefault(); handleSend(); }}
              className="flex items-center gap-2"
            >
              <input
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Digite uma mensagem..."
                className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-full px-4 py-2.5 text-sm text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#009739]"
              />
              <button
                type="submit"
                disabled={!text.trim() || sending}
                className="w-10 h-10 rounded-full bg-[#009739] text-white flex items-center justify-center disabled:opacity-50 hover:bg-[#007a2e] transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center flex-col gap-3 text-center">
          <MessageCircle className="w-14 h-14 text-gray-200 dark:text-gray-700" />
          <p className="text-gray-400 font-medium">Selecione uma conversa</p>
          <p className="text-gray-300 text-sm dark:text-gray-600">ou pesquise um usuário para iniciar uma nova</p>
        </div>
      )}
    </div>
  );
}
