'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { takeoverConversation } from '@/lib/api';

export function TakeoverButton({ conversationId }: { conversationId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleTakeover() {
    if (!confirm('Assumir essa conversa? O bot vai parar de responder.')) return;
    setLoading(true);
    try {
      await takeoverConversation(conversationId);
      router.refresh();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleTakeover}
      disabled={loading}
      className="bg-yellow-500 hover:bg-yellow-600 text-white text-sm px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
    >
      {loading ? 'Assumindo...' : 'Assumir conversa'}
    </button>
  );
}
