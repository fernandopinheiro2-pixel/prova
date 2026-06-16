import { useState, useRef } from 'react';
import { Settings, Camera, User, Globe, Lock, Loader2 } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Input, Textarea } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { profileService } from '../services/profileService';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const TEAMS = [
  'Brasil', 'Argentina', 'França', 'Alemanha', 'Espanha', 'Portugal',
  'Inglaterra', 'Itália', 'Holanda', 'Bélgica', 'Croácia', 'Uruguai',
  'México', 'Japão', 'Coreia do Sul', 'Senegal', 'Marrocos',
];

export function SettingsPage() {
  const { profile, refreshProfile, updatePassword } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    bio: profile?.bio || '',
    favorite_team: profile?.favorite_team || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [passwordForm, setPasswordForm] = useState({ newPassword: '', confirmPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async () => {
    if (!profile) return;
    setSavingProfile(true);
    try {
      await profileService.update(profile.id, form);
      await refreshProfile();
      toast.success('Perfil atualizado!');
    } catch {
      toast.error('Erro ao salvar perfil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    setUploadingAvatar(true);
    try {
      const url = await profileService.uploadAvatar(file, profile.id);
      await profileService.update(profile.id, { avatar_url: url });
      await refreshProfile();
      toast.success('Avatar atualizado!');
    } catch {
      toast.error('Erro ao enviar avatar.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('As senhas não coincidem.');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error('Mínimo 6 caracteres.');
      return;
    }
    setSavingPassword(true);
    const { error } = await updatePassword(passwordForm.newPassword);
    setSavingPassword(false);
    if (error) {
      toast.error('Erro ao atualizar senha.');
    } else {
      toast.success('Senha atualizada!');
      setPasswordForm({ newPassword: '', confirmPassword: '' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-[#009739]" />
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Configurações</h1>
      </div>

      {/* Avatar Section */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Camera className="w-4 h-4 text-[#009739]" />
          Foto de perfil
        </h2>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar
              src={profile?.avatar_url}
              name={profile?.full_name || profile?.username}
              size="xl"
            />
            {uploadingAvatar && (
              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-white animate-spin" />
              </div>
            )}
          </div>
          <div>
            <Button
              variant="outline"
              size="sm"
              icon={<Camera className="w-4 h-4" />}
              onClick={() => fileRef.current?.click()}
              disabled={uploadingAvatar}
            >
              Alterar foto
            </Button>
            <p className="text-xs text-gray-400 mt-1">JPG, PNG ou GIF. Máx 5MB.</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
        </div>
      </div>

      {/* Profile Info */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <User className="w-4 h-4 text-[#009739]" />
          Informações do perfil
        </h2>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
            <div className="px-4 py-2.5 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-400 text-sm">
              @{profile?.username}
              <span className="text-xs ml-2 text-gray-300">(não pode ser alterado)</span>
            </div>
          </div>

          <Input
            label="Nome completo"
            value={form.full_name}
            onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
            placeholder="Seu nome"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Biografia</label>
            <textarea
              value={form.bio}
              onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              placeholder="Conte um pouco sobre você..."
              rows={3}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#009739] resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              <Globe className="w-3.5 h-3.5 inline mr-1" />
              Seleção favorita
            </label>
            <select
              value={form.favorite_team}
              onChange={e => setForm(f => ({ ...f, favorite_team: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#009739]"
            >
              <option value="">Selecione uma seleção</option>
              {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <Button onClick={handleSaveProfile} loading={savingProfile} className="w-full">
          Salvar alterações
        </Button>
      </div>

      {/* Password */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#009739]" />
          Segurança
        </h2>

        <form onSubmit={handleUpdatePassword} className="space-y-3">
          <Input
            label="Nova senha"
            type="password"
            value={passwordForm.newPassword}
            onChange={e => setPasswordForm(f => ({ ...f, newPassword: e.target.value }))}
            placeholder="Mínimo 6 caracteres"
          />
          <Input
            label="Confirmar nova senha"
            type="password"
            value={passwordForm.confirmPassword}
            onChange={e => setPasswordForm(f => ({ ...f, confirmPassword: e.target.value }))}
            placeholder="Repita a nova senha"
          />
          <Button type="submit" variant="outline" loading={savingPassword} className="w-full">
            Atualizar senha
          </Button>
        </form>
      </div>
    </div>
  );
}
