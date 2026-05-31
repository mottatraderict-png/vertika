import Link from 'next/link';
import { fetchConversations, formatDate, STATUS_LABEL, STATUS_COLOR } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function ConversasPage({
  searchParams,
}: {
  searchParams: Record<string, string>;
}) {
  let conversations: any[] = [];
  let error = '';

  try {
    conversations = await fetchConversations(searchParams.status);
  } catch (e: any) {
    error = e.message;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Conversas</h1>
        <span className="text-sm text-gray-500">{conversations.length} conversas</span>
      </div>

      {/* Filtro de status */}
      <div className="mb-4 flex gap-2">
        {[['', 'Todas'], ['BOT', 'Bot'], ['HANDOFF', 'Corretor'], ['CLOSED', 'Encerradas']].map(([val, label]) => (
          <Link
            key={val}
            href={val ? `/conversas?status=${val}` : '/conversas'}
            className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
              (searchParams.status || '') === val
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      {error && <div className="bg-red-50 text-red-700 p-4 rounded mb-4">{error}</div>}

      <div className="space-y-2">
        {conversations.map((c) => (
          <Link
            key={c.id}
            href={`/conversas/${c.id}`}
            className="block bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-blue-200 transition-all"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm font-medium">{c.phone}</span>
                  {c.customerName && <span className="text-sm text-gray-500">({c.customerName})</span>}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[c.status]}`}>
                    {STATUS_LABEL[c.status]}
                  </span>
                </div>
                {c.messages?.[0] && (
                  <p className="text-sm text-gray-500 truncate">{c.messages[0].content}</p>
                )}
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-gray-400">{formatDate(c.lastMessageAt)}</p>
                <p className="text-xs text-gray-400 mt-0.5">{c._count?.messages ?? 0} msgs</p>
              </div>
            </div>
          </Link>
        ))}
        {conversations.length === 0 && !error && (
          <div className="text-center py-12 text-gray-400">Nenhuma conversa encontrada.</div>
        )}
      </div>
    </div>
  );
}
