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

  const handleQuickVipPromote = async (targetUserId: string, novoPlano: 'pro' | 'agency') => {
    try {
      const headers = await getAuthHeaders();
      let promotedOnServer = false;

      try {
        const res = await fetch(apiUrl('/api/admin/vip-unlock'), {
          method: 'POST',
          headers,
          body: JSON.stringify({ userId: targetUserId, plano: novoPlano })
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.success) {
          promotedOnServer = true;
        }
      } catch (e) {
        console.warn('Falha na chamada de vip-unlock no servidor:', e);
      }

      // Se o servidor não concluiu ou não retornou sucesso, executa fallback direto no Supabase
      if (!promotedOnServer && supabase) {
        const limits: Record<string, number> = { pro: 25, agency: 75 };
        await supabase
          .from('profiles')
          .update({
            plano: novoPlano,
            geracoes_limite: limits[novoPlano] || 25,
            is_admin: false,
            role: 'user',
            updated_at: new Date().toISOString()
          })
          .eq('id', targetUserId);
      } else if (!promotedOnServer && !supabase) {
        // Fallback local
        const registeredUsersKey = 'parvus_registered_users';
        try {
          const raw = localStorage.getItem(registeredUsersKey);
          if (raw) {
            const list = JSON.parse(raw);
            const idx = list.findIndex((u: any) => u.id === targetUserId);
            if (idx !== -1) {
              const limits: Record<string, number> = { pro: 25, agency: 75 };
              list[idx].plano = novoPlano;
              list[idx].geracoes_limite = limits[novoPlano] || 25;
              localStorage.setItem(registeredUsersKey, JSON.stringify(list));
            }
          }
        } catch {}
      }

      await fetchUsers();
    } catch (e) {
      console.error('Erro ao promover usuário:', e);
    }
  };

  return (
    <div className="bg-[#111111] border border-white/5 rounded-xl p-6">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-xl font-bold text-white">Gestão de Usuários (Produção)</h2>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text" 
            placeholder="Buscar por nome, email ou ID..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-[#00ff88]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-widest text-gray-500">
              <th className="p-3 font-medium">Nome / ID</th>
              <th className="p-3 font-medium">Contato</th>
              <th className="p-3 font-medium">Plano</th>
              <th className="p-3 font-medium">Gerações</th>
              <th className="p-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {loading ? (
              <tr><td colSpan={5} className="p-4 text-center text-gray-500">Carregando usuários reais do banco de produção...</td></tr>
            ) : filteredUsers.length === 0 ? (
              <tr><td colSpan={5} className="p-4 text-center text-gray-500">Nenhum usuário cadastrado encontrado no banco de dados.</td></tr>
            ) : (
              filteredUsers.map(user => (
                <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-3">
                    <div className="font-medium text-white">{user.nome || 'Sem nome'}</div>
                    <div className="text-xs text-gray-400 truncate max-w-[200px]" title={user.email || user.id}>
                      {user.email || user.id}
                    </div>
                  </td>
                  <td className="p-3 text-gray-400">
                    {user.whatsapp_contato || 'Sem contato'}
                  </td>
                  <td className="p-3">
                    <span 
                      className="px-2 py-1 rounded text-xs font-semibold uppercase"
                      style={{ 
                        color: getBadgePlano(user.plano).cor, 
                        backgroundColor: getBadgePlano(user.plano).bg 
                      }}
                    >
                      {getBadgePlano(user.plano).label}
                    </span>
                  </td>
                  <td className="p-3 text-gray-300 font-mono">
                    {user.plano === 'admin' || user.is_admin || (user.geracoes_limite && user.geracoes_limite >= 99999)
                      ? `${user.geracoes_usadas_mes || 0} / ∞`
                      : `${user.geracoes_usadas_mes || 0} / ${user.geracoes_limite ?? 1}`}
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleQuickVipPromote(user.id, 'pro')}
                        className="px-2 py-1 rounded bg-[#00ff88]/15 hover:bg-[#00ff88]/30 text-[#00ff88] text-[10px] font-mono font-bold transition-all cursor-pointer whitespace-nowrap"
                        title="Liberação VIP Pro em 1-clique (25 gerações)"
                      >
                        ⚡ Pro (1-clique)
                      </button>
                      <button
                        onClick={() => handleQuickVipPromote(user.id, 'agency')}
                        className="px-2 py-1 rounded bg-[#f1c40f]/15 hover:bg-[#f1c40f]/30 text-[#f1c40f] text-[10px] font-mono font-bold transition-all cursor-pointer whitespace-nowrap"
                        title="Liberação VIP Agency em 1-clique (75 gerações)"
                      >
                        ⚡ Agency
                      </button>
                      <button 
                        onClick={() => setEditingUser(user)}
                        className="text-gray-400 hover:text-white transition-colors p-1 ml-1"
                        title="Editar plano customizado"
                      >
                        <Edit2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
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
