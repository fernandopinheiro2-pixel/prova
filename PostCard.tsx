import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  Home, Search, Star, BookOpen, MessageCircle, Bell,
  Settings, LogOut, Moon, Sun, User, Menu, X
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Avatar } from '../ui/Avatar';
import { cn } from '../../utils/cn';

interface NavLinkProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
  onClick?: () => void;
}

function NavLink({ to, icon, label, badge, onClick }: NavLinkProps) {
  const location = useLocation();
  const active = location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative group',
        active
          ? 'bg-[#009739]/10 text-[#009739] dark:bg-[#009739]/20 font-semibold'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
      )}
    >
      <span className="relative">
        {icon}
        {badge && badge > 0 ? (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#009739] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {badge > 9 ? '9+' : badge}
          </span>
        ) : null}
      </span>
      <span className="text-sm hidden lg:block">{label}</span>
    </Link>
  );
}

interface NavbarProps {
  notifCount?: number;
  msgCount?: number;
}

export function Navbar({ notifCount = 0, msgCount = 0 }: NavbarProps) {
  const { profile, signOut } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const navLinks = [
    { to: '/feed', icon: <Home className="w-5 h-5" />, label: 'Feed' },
    { to: '/pesquisar', icon: <Search className="w-5 h-5" />, label: 'Pesquisar' },
    { to: '/figurinhas', icon: <Star className="w-5 h-5" />, label: 'Figurinhas' },
    { to: '/colecao', icon: <BookOpen className="w-5 h-5" />, label: 'Coleção' },
    { to: '/mensagens', icon: <MessageCircle className="w-5 h-5" />, label: 'Mensagens', badge: msgCount },
    { to: '/notificacoes', icon: <Bell className="w-5 h-5" />, label: 'Notificações', badge: notifCount },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-16 lg:w-64 fixed left-0 top-0 h-screen bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 z-40 py-4 px-2 lg:px-3">
        {/* Logo */}
        <Link to="/feed" className="flex items-center gap-2 px-2 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#009739] via-[#FEDD00] to-[#012169] flex items-center justify-center flex-shrink-0">
            <Star className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-xl text-[#009739] hidden lg:block tracking-tight">
            FiguCopa
          </span>
        </Link>

        {/* Nav Links */}
        <nav className="flex-1 space-y-1">
          {navLinks.map(link => (
            <NavLink key={link.to} {...link} />
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="space-y-1 border-t border-gray-100 dark:border-gray-800 pt-3">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span className="text-sm hidden lg:block">{isDark ? 'Modo Claro' : 'Modo Escuro'}</span>
          </button>

          <NavLink to="/configuracoes" icon={<Settings className="w-5 h-5" />} label="Configurações" />

          {profile && (
            <Link
              to={`/perfil/${profile.username}`}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
            >
              <Avatar src={profile.avatar_url} name={profile.full_name || profile.username} size="sm" />
              <div className="hidden lg:block min-w-0">
                <p className="text-sm font-medium truncate">{profile.full_name || profile.username}</p>
                <p className="text-xs text-gray-400 truncate">@{profile.username}</p>
              </div>
            </Link>
          )}

          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm hidden lg:block">Sair</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3 flex items-center justify-between">
        <Link to="/feed" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#009739] via-[#FEDD00] to-[#012169] flex items-center justify-center">
            <Star className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-lg text-[#009739]">FiguCopa</span>
        </Link>
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800">
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800">
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-30 pt-16">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} />
          <div className="absolute top-16 right-0 w-72 bg-white dark:bg-gray-900 border-l border-gray-100 dark:border-gray-800 h-full p-4 space-y-2">
            {profile && (
              <Link
                to={`/perfil/${profile.username}`}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 mb-4"
              >
                <Avatar src={profile.avatar_url} name={profile.full_name || profile.username} size="md" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{profile.full_name || profile.username}</p>
                  <p className="text-xs text-gray-400">@{profile.username}</p>
                </div>
              </Link>
            )}
            {navLinks.map(link => (
              <NavLink key={link.to} {...link} onClick={() => setMenuOpen(false)} />
            ))}
            <div className="border-t border-gray-100 dark:border-gray-800 pt-2 mt-2 space-y-1">
              <NavLink to="/configuracoes" icon={<Settings className="w-5 h-5" />} label="Configurações" onClick={() => setMenuOpen(false)} />
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-sm">Sair</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex items-center justify-around px-2 py-2">
        {navLinks.slice(0, 5).map(link => {
          const isActive = window.location.pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                'flex flex-col items-center gap-0.5 p-2 rounded-xl relative transition-colors',
                isActive ? 'text-[#009739]' : 'text-gray-400'
              )}
            >
              <span className="relative">
                {link.icon}
                {link.badge && link.badge > 0 ? (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#009739] text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                    {link.badge > 9 ? '9+' : link.badge}
                  </span>
                ) : null}
              </span>
              <span className="text-[9px]">{link.label}</span>
            </Link>
          );
        })}
        <Link
          to="/perfil"
          className="flex flex-col items-center gap-0.5 p-2 rounded-xl text-gray-400"
        >
          <User className="w-5 h-5" />
          <span className="text-[9px]">Perfil</span>
        </Link>
      </nav>
    </>
  );
}
