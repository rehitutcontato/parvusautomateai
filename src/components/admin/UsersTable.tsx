import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { apiUrl } from '../../lib/apiConfig';
import { Search, Edit2 } from 'lucide-react';
import { EditUserModal } from './EditUserModal';
import { getBadgePlano } from '../../lib/permissions';

export function UsersTable() {
  const [users, setUsers] = useState<any[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState<any>(null);

  const getAuthHeaders = async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (supabase) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) headers['Authorization'] = `Bearer ${session.access_token}`;
      if (session?.user?.id) headers['x-user-id'] = session.user.id;
      if (session?.user?.email) headers['x-user-email'] = session.user.email;
    }
    return headers;
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      let loadedUsers: any[] = [];

      // 1. Consulta prioritária na rota administrativa segura do servidor via Service Role / JWT
      try {
        const res = await fetch(apiUrl('/api/admin/users'), { headers });
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.users) && data.users.length > 0) {
            loadedUsers = data.users.filter((u: any) => !String(u.id || '').startsWith('user_demo_'));
          }
        }
      } catch (e) {
        console.warn("Aviso ao carregar usuários da rota admin:", e);
      }

      // 2. Fallback direto no Supabase se o backend não retornou dados (usando a sessão oficial do Master Admin)
      if (loadedUsers.length === 0 && supabase) {
        try {
          const { data: dbProfiles, error: profErr } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });

          if (!profErr && Array.isArray(dbProfiles) && dbProfiles.length > 0) {
            loadedUsers = dbProfiles.filter((u: any) => !String(u.id || '').startsWith('user_demo_'));
          } else {
            // Tenta sem ordenação caso o banco não tenha índice em created_at
            const { data: rawProfiles } = await supabase.from('profiles').select('*');
            if (Array.isArray(rawProfiles) && rawProfiles.length > 0) {
              loadedUsers = rawProfiles.filter((u: any) => !String(u.id || '').startsWith('user_demo_'));
            }
          }
        } catch (e) {
          console.warn("Aviso no fallback direto do Supabase:", e);
        }
      }

      // 3. Fallback em ambiente local/offline se nenhum usuário do Supabase foi obtido
      if (loadedUsers.length === 0 && !supabase) {
        try {
          const raw = localStorage.getItem('parvus_registered_users');
          if (raw) {
            const localUsers = JSON.parse(raw);
            if (Array.isArray(localUsers)) {
              loadedUsers = localUsers.map((u: any) => ({
                id: u.id,
                email: u.email,
                nome: u.name || u.nome || u.email?.split('@')[0],
                plano: u.plano || (u.email?.trim().toLowerCase() === 'rehitutcontato@gmail.com' ? 'admin' : 'free'),
                geracoes_limite: u.geracoes_limite || (u.email?.trim().toLowerCase() === 'rehitutcontato@gmail.com' ? 999999 : 1),
                geracoes_usadas_mes: u.geracoes_usadas_mes || 0,
                whatsapp_contato: u.whatsapp_contato || '',
                is_admin: u.email?.trim().toLowerCase() === 'rehitutcontato@gmail.com'
              }));
            }
          }
        } catch {}
      }

      setUsers(loadedUsers);
      setFilteredUsers(loadedUsers);
    } catch (e) {
      console.warn("Aviso geral ao carregar usuários admin:", e);
      setUsers([]);
      setFilteredUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const q = searchQuery.toLowerCase();
    setFilteredUsers(users.filter(u => 
      String(u.nome || '').toLowerCase().includes(q) || 
      String(u.email || '').toLowerCase().includes(q) || 
      String(u.whatsapp_contato || '').toLowerCase().includes(q) || 
      String(u.id || '').toLowerCase().includes(q)
    ));
  }, [searchQuery, users]);

  const handleQuickAction = async (targetUserId: string, action: 'add_quota_3' | 'unlock_export' | 'trial_30d_studio' | 'trial_30d_squad') => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(apiUrl('/api/admin/users/quick-action'), {
        method: 'POST',
        headers,
        body: JSON.stringify({ userId: targetUserId, action })
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        await fetchUsers();
      } else {
        alert(data?.error || 'Erro ao executar ação rápida.');
      }
    } catch (e: any) {
      console.error('Erro na ação rápida:', e);
      alert(e.message || 'Falha ao conectar com o servidor.');
    }
  };

  return (
    <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-6">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--fg-1)]">Gestão de Usuários & Reuniões Comerciais</h2>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">Ações instantâneas de 1-clique para conceder cotas e períodos de teste ao vivo</p>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-2)]" size={16} />
          <input 
            type="text" 
            placeholder="Buscar por nome, email ou ID..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg pl-10 pr-4 py-2 text-sm text-[var(--fg-1)] focus:outline-none focus:border-[var(--ok)]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--line-1)] text-xs  tracking-normal text-[var(--fg-3)] font-mono">
              <th className="p-3 font-medium">Nome / ID</th>
              <th className="p-3 font-medium">Contato</th>
              <th className="p-3 font-medium">Plano</th>
              <th className="p-3 font-medium">Saldos (HW / SW / Exp)</th>
              <th className="p-3 font-medium text-right">Ações 1-Clique em Reunião</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {loading ? (
              <tr><td colSpan={5} className="p-4 text-center text-[var(--fg-3)]">Carregando usuários reais do banco de produção...</td></tr>
            ) : filteredUsers.length === 0 ? (
              <tr><td colSpan={5} className="p-4 text-center text-[var(--fg-3)]">Nenhum usuário cadastrado encontrado no banco de dados.</td></tr>
            ) : (
              filteredUsers.map(user => {
                const isAdmin = user.plano === 'admin' || user.is_admin || (user.email || '').trim().toLowerCase() === 'rehitutcontato@gmail.com';
                const hwRemaining = isAdmin ? '∞' : Math.max(0, (user.creditos_hardware_limite || 0) - (user.creditos_hardware_usados || 0));
                const swRemaining = isAdmin ? '∞' : Math.max(0, (user.creditos_software_limite !== undefined ? user.creditos_software_limite : (user.geracoes_limite || 1)) - (user.creditos_software_usados || user.geracoes_usadas_mes || 0));
                const expRemaining = isAdmin ? '∞' : Math.max(0, (user.exportacoes_limite || 0) - (user.exportacoes_usadas || 0));

                return (
                  <tr key={user.id} className="border-b border-[var(--line-1)] hover:bg-[var(--bg-2)] transition-colors">
                    <td className="p-3">
                      <div className="font-medium text-[var(--fg-1)]">{user.nome || 'Sem nome'}</div>
                      <div className="text-xs text-[var(--fg-2)] truncate max-w-[180px]" title={user.email || user.id}>
                        {user.email || user.id}
                      </div>
                    </td>
                    <td className="p-3 text-[var(--fg-2)] text-xs">
                      {user.whatsapp_contato || 'Sem contato'}
                    </td>
                    <td className="p-3">
                      <span 
                        className="px-2 py-1 rounded text-[11px] font-semibold "
                        style={{ 
                          color: getBadgePlano(user.plano).cor, 
                          backgroundColor: getBadgePlano(user.plano).bg 
                        }}
                      >
                        {getBadgePlano(user.plano).label}
                      </span>
                    </td>
                    <td className="p-3 text-xs font-mono">
                      <div className="flex items-center gap-1.5 text-[var(--fg-2)]">
                        <span className="text-[var(--warn)]" title="Saldo de Gerações Hardware">HW: <strong>{hwRemaining}</strong></span>
                        <span className="text-[var(--fg-3)]">|</span>
                        <span className="text-[var(--fg-1)]" title="Saldo de Gerações Software">SW: <strong>{swRemaining}</strong></span>
                        <span className="text-[var(--fg-3)]">|</span>
                        <span className="text-[var(--ok)]" title="Exportações ZIP Liberadas">Exp: <strong>{expRemaining}</strong></span>
                      </div>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <button
                          onClick={() => handleQuickAction(user.id, 'add_quota_3')}
                          className="px-2 py-1 rounded bg-[var(--ok)]/15 hover:bg-[var(--ok)]/30 text-[var(--ok)] text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap"
                          title="Adicionar 3 cotas de HW + 3 SW + 3 Exportações grátis"
                        >
                          ⚡ +3 Cotas
                        </button>
                        <button
                          onClick={() => handleQuickAction(user.id, 'unlock_export')}
                          className="px-2 py-1 rounded bg-[var(--bg-2)] hover:bg-[var(--bg-2)] text-[var(--fg-1)] text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap"
                          title="Liberar 1 Cota de Exportação ZIP completa"
                        >
                          🔓 Export
                        </button>
                        <button
                          onClick={() => handleQuickAction(user.id, 'trial_30d_studio')}
                          className="px-2 py-1 rounded bg-[var(--bg-2)] hover:bg-[var(--bg-2)] text-[var(--fg-1)] text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap"
                          title="Conceder 30 dias de Plano Studio Integrador"
                        >
                          🎁 30d Studio
                        </button>
                        <button
                          onClick={() => handleQuickAction(user.id, 'trial_30d_squad')}
                          className="px-2 py-1 rounded bg-[var(--bg-2)] hover:bg-[var(--bg-2)] text-[var(--fg-2)] text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap"
                          title="Conceder 30 dias de Plano Corporate Squad (White-Label)"
                        >
                          🎁 30d Squad
                        </button>
                        <button 
                          onClick={() => setEditingUser(user)}
                          className="text-[var(--fg-2)] hover:text-[var(--fg-1)] transition-colors p-1 ml-1"
                          title="Editar permissões customizadas"
                        >
                          <Edit2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {editingUser && (
        <EditUserModal 
          user={editingUser} 
          onClose={() => setEditingUser(null)} 
          onSave={() => {
            setEditingUser(null);
            fetchUsers();
          }} 
        />
      )}
    </div>
  );
}
