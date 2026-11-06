import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { apiUrl } from '../../lib/apiConfig';
import { X, Save, AlertTriangle, ShieldCheck } from 'lucide-react';

interface EditUserModalProps {
  user: any;
  onClose: () => void;
  onSave: () => void;
}

export function EditUserModal({ user, onClose, onSave }: EditUserModalProps) {
  const [plano, setPlano] = useState(user.plano || 'free');
  const [limite, setLimite] = useState(user.geracoes_limite ?? 1);
  const [creditosHw, setCreditosHw] = useState(user.creditos_hardware_limite ?? 0);
  const [creditosSw, setCreditosSw] = useState(user.creditos_software_limite ?? (user.geracoes_limite ?? 1));
  const [exportacoes, setExportacoes] = useState(user.exportacoes_limite ?? 0);
  const [expiraEm, setExpiraEm] = useState(user.plano_expira_em ? user.plano_expira_em.split('T')[0] : '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const limitesPadrao: Record<string, { gen: number; hw: number; sw: number; exp: number }> = {
    free: { gen: 1, hw: 0, sw: 1, exp: 0 },
    single_project: { gen: 6, hw: 3, sw: 3, exp: 1 },
    studio: { gen: 25, hw: 25, sw: 25, exp: 25 },
    corporate: { gen: 80, hw: 80, sw: 80, exp: 80 },
    enterprise: { gen: 250, hw: 250, sw: 250, exp: 250 },
    admin: { gen: 999999, hw: 999999, sw: 999999, exp: 999999 },
    // aliases retrocompatíveis
    pro: { gen: 25, hw: 25, sw: 25, exp: 25 },
    agency: { gen: 80, hw: 80, sw: 80, exp: 80 }
  };

  const handlePlanChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const novoPlano = e.target.value;
    setPlano(novoPlano);
    const def = limitesPadrao[novoPlano] || { gen: 25, hw: 25, sw: 25, exp: 25 };
    setLimite(def.gen);
    setCreditosHw(def.hw);
    setCreditosSw(def.sw);
    setExportacoes(def.exp);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const isMasterEmail = (user.email || '').trim().toLowerCase() === 'rehitutcontato@gmail.com';
    if (plano === 'admin' && !isMasterEmail) {
      setError('O papel de Administrador é exclusivo do e-mail oficial rehitutcontato@gmail.com.');
      setSaving(false);
      return;
    }

    try {
      let authHeaders: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          authHeaders['Authorization'] = `Bearer ${session.access_token}`;
        }
        if (session?.user?.id) authHeaders['x-user-id'] = session.user.id;
        if (session?.user?.email) authHeaders['x-user-email'] = session.user.email;
      }

      let updatedOnServer = false;
      let serverError = '';

      try {
        const res = await fetch(apiUrl('/api/admin/update-user'), {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            userId: user.id,
            plano,
            limite,
            creditos_hardware_limite: creditosHw,
            creditos_software_limite: creditosSw,
            exportacoes_limite: exportacoes,
            plano_expira_em: expiraEm ? new Date(expiraEm + 'T23:59:59').toISOString() : null,
            is_whitelabel: plano === 'corporate' || plano === 'enterprise' || plano === 'admin'
          })
        });

        const resData = await res.json().catch(() => null);
        if (res.ok && resData?.success) {
          updatedOnServer = true;
        } else {
          serverError = resData?.error || 'Falha na resposta do servidor.';
        }
      } catch (err: any) {
        serverError = err.message || 'Erro de rede ao conectar ao servidor.';
      }

      // Se o servidor não concluiu, executa fallback direto no Supabase (sessão Master Admin)
      if (!updatedOnServer && supabase) {
        const isMaster = plano === 'admin' && isMasterEmail;
        const baseUpdates: any = {
          plano,
          geracoes_limite: limite,
          creditos_hardware_limite: creditosHw,
          creditos_software_limite: creditosSw,
          exportacoes_limite: exportacoes,
          plano_expira_em: expiraEm ? new Date(expiraEm + 'T23:59:59').toISOString() : null,
          is_whitelabel: plano === 'corporate' || plano === 'enterprise' || isMaster,
          is_admin: isMaster,
          role: isMaster ? 'admin' : 'user',
          updated_at: new Date().toISOString()
        };

        let currentPayload = { ...baseUpdates };
        let updateSucceeded = false;

        for (let attempt = 0; attempt < 8; attempt++) {
          const { error: updErr } = await supabase.from('profiles').update(currentPayload).eq('id', user.id);
          if (!updErr) {
            updateSucceeded = true;
            break;
          }
          const msg = updErr.message || '';
          const colMatch = msg.match(/Could not find the '([^']+)' column/i) || msg.match(/column "([^"]+)" of relation "profiles" does not exist/i);
          if (colMatch && colMatch[1]) {
            delete currentPayload[colMatch[1]];
            continue;
          }
          if (attempt === 0) {
            currentPayload = {
              plano,
              geracoes_limite: limite,
              updated_at: new Date().toISOString()
            };
            continue;
          }
          break;
        }

        if (!updateSucceeded && serverError) {
          throw new Error(serverError);
        }
      }

      onSave();
    } catch (err: any) {
      setError(err.message || "Erro ao atualizar usuário");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay)] backdrop-blur-sm p-4">
      <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-[var(--fg-2)] hover:text-[var(--fg-1)] transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold text-[var(--fg-1)] mb-4 flex items-center gap-2">
          <ShieldCheck size={20} className="text-[var(--ok)]" />
          <span>Editar Permissões & Cotas</span>
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--fg-2)]  tracking-normal mb-1">Nome</label>
              <div className="text-[var(--fg-1)] bg-[var(--bg-1)] border border-[var(--line-1)] px-3 py-2 rounded-lg text-xs truncate">
                {user.nome || 'Sem nome'}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--fg-2)]  tracking-normal mb-1">Email / ID</label>
              <div className="text-[var(--fg-2)] bg-[var(--bg-1)] border border-[var(--line-1)] px-3 py-2 rounded-lg text-xs truncate" title={user.email || user.id}>
                {user.email || user.id}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--fg-2)]  tracking-normal mb-1">Plano Comercial</label>
            <select 
              value={plano} 
              onChange={handlePlanChange}
              className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg px-3 py-2.5 text-[var(--fg-1)] text-sm focus:outline-none focus:border-[var(--ok)]"
            >
              <option value="free">Plano Free (1 geração teste)</option>
              <option value="starter">Starter Mensal (4 gens, export .ZIP)</option>
              <option value="single_project">Starter Mensal [Legado] (4 gens, export .ZIP)</option>
              <option value="maker">Pro Builder (20 gens, 1 assento)</option>
              <option value="studio">Studio Lab (40 gens, White-Label, 3 assentos)</option>
              <option value="corporate">Corporate Squad (80 gens, White-Label, 5 assentos)</option>
              <option value="enterprise">Industrial Enterprise (250 gens, assentos ilimitados)</option>
              <option value="admin">Master Admin (∞)</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div>
              <label className="block text-xs font-semibold text-[var(--warn)]  tracking-normal mb-1">Cotas Hardware</label>
              <input 
                type="number" 
                value={creditosHw}
                onChange={(e) => setCreditosHw(Number(e.target.value))}
                min="0"
                className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg px-2.5 py-2 text-[var(--fg-1)] font-mono text-sm focus:outline-none focus:border-[var(--warn)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--fg-1)]  tracking-normal mb-1">Cotas Software</label>
              <input 
                type="number" 
                value={creditosSw}
                onChange={(e) => setCreditosSw(Number(e.target.value))}
                min="0"
                className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg px-2.5 py-2 text-[var(--fg-1)] font-mono text-sm focus:outline-none focus:border-[var(--line-3)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ok)]  tracking-normal mb-1">Exportações ZIP</label>
              <input 
                type="number" 
                value={exportacoes}
                onChange={(e) => setExportacoes(Number(e.target.value))}
                min="0"
                className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg px-2.5 py-2 text-[var(--fg-1)] font-mono text-sm focus:outline-none focus:border-[var(--ok)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-[var(--fg-2)]  tracking-normal mb-1">Limite Total Mensal</label>
              <input 
                type="number" 
                value={limite}
                onChange={(e) => setLimite(Number(e.target.value))}
                min="0"
                className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg px-3 py-2 text-[var(--fg-1)] font-mono text-sm focus:outline-none focus:border-[var(--ok)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--fg-2)]  tracking-normal mb-1">Expiração do Teste / Plano</label>
              <input 
                type="date" 
                value={expiraEm}
                onChange={(e) => setExpiraEm(e.target.value)}
                className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg px-3 py-2 text-[var(--fg-1)] text-xs focus:outline-none focus:border-[var(--ok)]"
              />
            </div>
          </div>

          {error && (
             <div className="bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)] p-3 rounded-lg text-xs flex gap-2 items-start">
               <AlertTriangle size={15} className="shrink-0 mt-0.5" />
               <span>{error}</span>
             </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--line-1)]">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-[var(--fg-2)] hover:text-[var(--fg-1)] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              disabled={saving}
              className="px-6 py-2 text-xs bg-[var(--ok)] text-black font-bold rounded-xl hover:opacity-90 transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Save size={14} />
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
