'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { apiFetch, getSession, setSession } from '@/lib/api';
import { Headphones, MessageSquare, PhoneCall, Send, CheckCircle2 } from 'lucide-react';

export default function SupportPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState('');

  const loadTickets = async () => {
    let s = getSession();
    if (!s || (s.user.role !== 'CUSTOMER_CARE' && s.user.role !== 'SUPER_ADMIN')) {
      const res = await apiFetch('/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role: 'CUSTOMER_CARE' }),
      });
      setSession({ accessToken: res.accessToken, user: res.user });
    }
    const list = await apiFetch('/support/tickets');
    setTickets(list);
    if (!selectedId && list.length > 0) setSelectedId(list[0].id);
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const selected = tickets.find((t) => t.id === selectedId) || tickets[0];

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !reply.trim()) return;
    await apiFetch(`/support/tickets/${selected.id}/messages`, {
      method: 'POST',
      body: JSON.stringify({ body: reply }),
    });
    setReply('');
    loadTickets();
  };

  const handleResolve = async () => {
    if (!selected) return;
    await apiFetch(`/support/tickets/${selected.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'RESOLVED' }),
    });
    loadTickets();
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
            <Headphones className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Customer Care Support Console</h1>
            <p className="text-sm text-slate-400">
              Handle text chats & audio calls from Normal Users, Celebrities, and Organizations.
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2 rounded-2xl border border-white/10 bg-slate-900/70 p-4">
            <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Queue ({tickets.length})
            </div>
            {tickets.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedId(t.id)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  selected?.id === t.id
                    ? 'border-amber-400/50 bg-amber-500/10'
                    : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-300">{t.requesterRole}</span>
                  <span className="inline-flex items-center gap-1 uppercase text-slate-300">
                    {t.channel === 'audio' ? (
                      <PhoneCall className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <MessageSquare className="h-3 w-3 text-indigo-400" />
                    )}
                    {t.channel}
                  </span>
                </div>
                <div className="mt-1 text-sm font-semibold text-white">{t.requesterName}</div>
                <div className="line-clamp-1 text-xs text-slate-400">{t.subject}</div>
              </button>
            ))}
          </div>

          <div className="flex min-h-[420px] flex-col rounded-2xl border border-white/10 bg-slate-900/70 p-5 lg:col-span-2">
            {selected ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h2 className="text-lg font-bold text-white">{selected.subject}</h2>
                    <p className="text-xs text-slate-400">
                      {selected.requesterName} ({selected.requesterRole}) • Status: {selected.status}
                    </p>
                  </div>
                  <button
                    onClick={handleResolve}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mark Resolved
                  </button>
                </div>

                <div className="my-4 flex-1 space-y-3 overflow-y-auto">
                  {selected.messages.map((m: any) => (
                    <div
                      key={m.id}
                      className={`max-w-lg rounded-2xl px-4 py-2.5 text-sm ${
                        m.senderRole === 'CUSTOMER_CARE'
                          ? 'ml-auto bg-indigo-600 text-white'
                          : 'bg-white/10 text-slate-100'
                      }`}
                    >
                      <div className="mb-0.5 text-[10px] font-semibold opacity-75">
                        {m.senderName} • {m.senderRole}
                      </div>
                      {m.body}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleReply} className="flex gap-2 border-t border-white/10 pt-3">
                  <input
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Type reply to user / celebrity / organization..."
                    className="flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400"
                  >
                    <Send className="h-4 w-4" /> Send
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
                Select a ticket from the queue
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
