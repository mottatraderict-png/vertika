const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function fetchProperties(params?: Record<string, string>) {
  const qs = params ? '?' + new URLSearchParams(params).toString() : '';
  const res = await fetch(`${API_URL}/api/properties${qs}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Erro ao buscar imóveis');
  return res.json();
}

export async function fetchProperty(id: string) {
  const res = await fetch(`${API_URL}/api/properties/${id}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Imóvel não encontrado');
  return res.json();
}

export async function fetchConversations(status?: string) {
  const qs = status ? `?status=${status}` : '';
  const res = await fetch(`${API_URL}/api/conversations${qs}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Erro ao buscar conversas');
  return res.json();
}

export async function fetchConversation(id: string) {
  const res = await fetch(`${API_URL}/api/conversations/${id}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Conversa não encontrada');
  return res.json();
}

export async function takeoverConversation(id: string) {
  const res = await fetch(`${API_URL}/api/conversations/${id}/takeover`, { method: 'POST' });
  if (!res.ok) throw new Error('Erro ao assumir conversa');
  return res.json();
}

export function formatPrice(value: number, operation: string) {
  const formatted = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
  return operation === 'RENT' ? `${formatted}/mês` : formatted;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export const PROPERTY_TYPE_LABEL: Record<string, string> = {
  APARTMENT: 'Apartamento',
  HOUSE: 'Casa',
  STUDIO: 'Studio',
  COMMERCIAL: 'Comercial',
  LAND: 'Terreno',
};

export const OPERATION_LABEL: Record<string, string> = {
  SALE: 'Venda',
  RENT: 'Aluguel',
};

export const STATUS_LABEL: Record<string, string> = {
  BOT: 'Bot',
  HANDOFF: 'Corretor',
  CLOSED: 'Encerrado',
};

export const STATUS_COLOR: Record<string, string> = {
  BOT: 'bg-blue-100 text-blue-700',
  HANDOFF: 'bg-yellow-100 text-yellow-700',
  CLOSED: 'bg-gray-100 text-gray-600',
};
