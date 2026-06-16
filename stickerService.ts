import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Star } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

export function UpdatePasswordPage() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error('As senhas não coincidem.');
      return;
    }
    if (password.length < 6) {
      toast.error('Mínimo 6 caracteres.');
      return;
    }
    setLoading(true);
    const { error } = await updatePassword(password);
    setLoading(false);
    if (error) {
      toast.error('Erro ao atualizar senha.');
    } else {
      toast.success('Senha atualizada com sucesso!');
      navigate('/feed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#012169] via-[#001540] to-[#0F172A] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#009739] via-[#FEDD00] to-[#012169] mb-4">
            <Star className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-white">FiguCopa</h1>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Nova senha</h2>
            <p className="text-gray-500 text-sm mt-1">Digite sua nova senha de acesso.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nova senha"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              icon={<Lock className="w-4 h-4" />}
              required
            />
            <Input
              label="Confirmar senha"
              type="password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="Repita a nova senha"
              icon={<Lock className="w-4 h-4" />}
              required
            />
            <Button type="submit" loading={loading} size="lg" className="w-full">
              Atualizar senha
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
