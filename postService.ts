import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Star, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      toast.error('E-mail ou senha incorretos.');
    } else {
      toast.success('Bem-vindo de volta!');
      navigate('/feed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#012169] via-[#001540] to-[#0F172A] flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-[#009739]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-[#FEDD00]/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#009739] via-[#FEDD00] to-[#012169] mb-4 shadow-2xl">
            <Star className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">FiguCopa</h1>
          <p className="text-white/60 mt-1 text-sm">Rede social de colecionadores</p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Entrar</h2>
            <p className="text-gray-500 text-sm mt-1">Acesse sua conta de colecionador</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="E-mail"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="seu@email.com"
              icon={<Mail className="w-4 h-4" />}
              required
            />
            <Input
              label="Senha"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              icon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button type="button" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              required
            />

            <div className="text-right">
              <Link to="/esqueci-senha" className="text-sm text-[#009739] hover:underline">
                Esqueci minha senha
              </Link>
            </div>

            <Button type="submit" loading={loading} size="lg" className="w-full">
              Entrar
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500">
            Não tem conta?{' '}
            <Link to="/cadastro" className="text-[#009739] font-semibold hover:underline">
              Cadastre-se
            </Link>
          </p>
        </div>

        {/* Brazil colors bar */}
        <div className="mt-6 h-1 rounded-full bg-gradient-to-r from-[#009739] via-[#FEDD00] to-[#012169]" />
      </div>
    </div>
  );
}
