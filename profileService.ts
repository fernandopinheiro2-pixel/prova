import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, AtSign, Star, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

export function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('As senhas não coincidem.');
      return;
    }
    if (form.password.length < 6) {
      toast.error('A senha deve ter no mínimo 6 caracteres.');
      return;
    }
    if (!/^[a-z0-9_.]+$/.test(form.username)) {
      toast.error('Username: use apenas letras minúsculas, números, pontos e underscores.');
      return;
    }
    setLoading(true);
    const { error } = await signUp(form.email, form.password, form.username, form.fullName);
    setLoading(false);
    if (error) {
      toast.error(error);
    } else {
      toast.success('Conta criada! Verifique seu e-mail para ativar.');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#012169] via-[#001540] to-[#0F172A] flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-64 h-64 bg-[#009739]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-64 h-64 bg-[#FEDD00]/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#009739] via-[#FEDD00] to-[#012169] mb-4 shadow-2xl">
            <Star className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">FiguCopa</h1>
          <p className="text-white/60 mt-1 text-sm">Crie sua conta de colecionador</p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Criar conta</h2>
            <p className="text-gray-500 text-sm mt-1">Junte-se à maior rede de colecionadores</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nome completo"
              type="text"
              value={form.fullName}
              onChange={set('fullName')}
              placeholder="Seu nome"
              icon={<User className="w-4 h-4" />}
              required
            />
            <Input
              label="Username"
              type="text"
              value={form.username}
              onChange={e => setForm(prev => ({ ...prev, username: e.target.value.toLowerCase() }))}
              placeholder="seunome"
              icon={<AtSign className="w-4 h-4" />}
              required
            />
            <Input
              label="E-mail"
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="seu@email.com"
              icon={<Mail className="w-4 h-4" />}
              required
            />
            <Input
              label="Senha"
              type={showPass ? 'text' : 'password'}
              value={form.password}
              onChange={set('password')}
              placeholder="Mínimo 6 caracteres"
              icon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button type="button" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              required
            />
            <Input
              label="Confirmar senha"
              type={showPass ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={set('confirmPassword')}
              placeholder="Repita a senha"
              icon={<Lock className="w-4 h-4" />}
              required
            />

            <Button type="submit" loading={loading} size="lg" className="w-full">
              Criar conta
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500">
            Já tem conta?{' '}
            <Link to="/login" className="text-[#009739] font-semibold hover:underline">
              Entrar
            </Link>
          </p>
        </div>

        <div className="mt-6 h-1 rounded-full bg-gradient-to-r from-[#009739] via-[#FEDD00] to-[#012169]" />
      </div>
    </div>
  );
}
