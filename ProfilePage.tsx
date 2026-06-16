/**
 * Configuração do cliente Supabase
 *
 * Para conectar ao Supabase:
 * 1. Acesse https://supabase.com/dashboard
 * 2. Crie ou selecione um projeto
 * 3. Vá em Project Settings > API
 * 4. Copie a "Project URL" e cole em VITE_SUPABASE_URL no arquivo .env
 * 5. Copie a "anon public" key e cole em VITE_SUPABASE_ANON_KEY no arquivo .env
 * 6. Execute o arquivo database.sql no SQL Editor do Supabase
 * 7. Reinicie o servidor de desenvolvimento com: npm run dev
 */

import { createClient } from '@supabase/supabase-js';

// Variáveis de ambiente - configure no arquivo .env
const supabaseUrl: string = (import.meta as any).env.VITE_SUPABASE_URL ?? '';
const supabaseAnonKey: string = (import.meta as any).env.VITE_SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '⚠️  Variáveis de ambiente do Supabase não configuradas.\n' +
    'Crie um arquivo .env baseado no .env.example e preencha as credenciais.'
  );
}

/**
 * Cliente Supabase pronto para uso.
 * Use este cliente em todos os serviços da aplicação.
 */
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      // Persistir sessão no localStorage
      persistSession: true,
      // Detectar sessão na URL (para magic links e OAuth)
      detectSessionInUrl: true,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  }
);

export default supabase;
