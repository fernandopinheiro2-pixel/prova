import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Star, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await resetPassword(email);
    setLoading(false);
    if (error) {
      toast.error('Erro ao enviar e-mail. Verifique o endereço.');
    } else {
      setSent(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#012169] via-[#001540] to-[#0F172A] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#009739] via-[#FEDD00] to-[#012169] mb-4 shadow-2xl">
            <Star className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-white">FiguCopa</h1>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 space-y-6">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-[#009739]/10 rounded-full flex items-center justify-center mx-auto">
                <Mail className="w-8 h-8 text-[#009739]" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">E-mail enviado!</h2>
              <p className="text-gray-500 text-sm">
                Verifique sua caixa de entrada e clique no link para redefinir sua senha.
              </p>
              <Link to="/login" className="inline-flex items-center gap-2 text-[#009739] hover:underline text-sm font-medium">
                <ArrowLeft className="w-4 h-4" />
                Voltar ao login
              </Link>
            </div>
          ) : (
            <>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Esqueci a senha</h2>
                <p className="text-gray-500 text-sm mt-1">
                  Informe seu e-mail e enviaremos um link de recuperação.
                </p>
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
                <Button type="submit" loading={loading} size="lg" className="w-full">
                  Enviar link de recuperação
                </Button>
              </form>

              <Link
                to="/login"
                className="flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar ao login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
