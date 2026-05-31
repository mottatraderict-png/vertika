import Link from 'next/link';
import { fetchConversation, formatDate, STATUS_LABEL, STATUS_COLOR } from '@/lib/api';
import { TakeoverButton } from './TakeoverButton';

export const dynamic = 'force-dynamic';

export default async function ConversaPage({ params }: { params: { id: string } }) {
  let conversation: any = null;
  let error = '';

  try {
    conversation = await fetchConversation(params.id);
  } catch (e: any) {
    error = e.message;
  }

  if (error || !conversation) {
    return (
      <div>
        <Link href="/conversas" className="text-sm text-blue-600 hover:underline mb-4 block">← Voltar</Link>
        <div className="bg-red-50 text-red-700 p-4 rounded">{error || 'Conversa não encontrada'}</div>
      </div>
    );
  }

  return (
    <div>
      <Link href="/conversas" className="text-sm text-blue-600 hover:underline mb-4 block">← Voltar</Link>

      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono font-semibold">{conversation.phone}</span>
            {conversation.customerName && (
              <span className="text-gray-500 text-sm">{conversation.customerName}</span>
            )}
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[conversation.status]}`}>
              {STATUS_LABEL[conversation.status]}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Iniciada em {formatDate(conversation.createdAt)} • {conversation.messages?.length ?? 0} mensagens
          </p>
        </div>
        {conversation.status === 'BOT' && (
          <TakeoverButton conversationId={conversation.id} />
        )}
      </div>

      {/* Timeline de mensagens */}
      <div className="space-y-3">
        {conversation.messages?.map((msg: any) => (
          <div
            key={msg.id}
            className={`flex ${msg.direction === 'INBOUND' ? 'justify-start' : 'justify-end'}`}
          >
            <div
              className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                msg.direction === 'INBOUND'
                  ? 'bg-white border border-gray-200 text-gray-800'
                  : 'bg-blue-600 text-white'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              <p className={`text-xs mt-1 ${msg.direction === 'INBOUND' ? 'text-gray-400' : 'text-blue-200'}`}>
                {formatDate(msg.createdAt)}
              </p>
            </div>
          </div>
        ))}
        {!conversation.messages?.length && (
          <div className="text-center py-12 text-gray-400">Sem mensagens.</div>
        )}
      </div>
    </div>
  );
}
