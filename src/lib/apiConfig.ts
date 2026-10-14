/**
 * Configuração central de URL do backend Parvus.
 *
 * Em arquitetura separada:
 * - Frontend na Vercel: VITE_API_URL aponta para a URL do Render (ex: https://meu-backend.onrender.com)
 * - Backend no Render: responde às requisições com CORS aberto para o domínio da Vercel.
 * - Localmente: VITE_API_URL fica vazio, usando caminhos relativos (/api/...) transparentemente.
 */

export function getApiBaseUrl(): string {
  const envUrl = (import.meta as any).env?.VITE_API_URL || '';
  if (typeof envUrl === 'string' && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, '');
  }
  return '';
}

export function apiUrl(path: string): string {
  const base = getApiBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return base ? `${base}${cleanPath}` : cleanPath;
}
