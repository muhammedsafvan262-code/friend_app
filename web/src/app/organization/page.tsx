'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { apiFetch, getSession, setSession } from '@/lib/api';
import { Calendar, PlusCircle, Ticket, Headphones } from 'lucide-react';

export default function OrganizationPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('Kochi');
  const [price, setPrice] = useState('499');
  const [capacity, setCapacity] = useState('200');
  const [notice, setNotice] = useState('');

  const init = async () => {
    let s = getSession();
    if (!s || s.user.role !== 'ORGANIZATION') {
      const res = await apiFetch('/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role: 'ORGANIZATION' }),
      });
      setSession({ accessToken: res.accessToken, user: res.user });
    }
    const [ev, bk] = await Promise.all([
      apiFetch('/events'),
      apiFetch('/events/bookings/all').catch(() => []),
    ]);
    setEvents(ev);
    setBookings(bk);
  };

  useEffect(() => {
    init();
  }, []);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    try {
      await apiFetch('/events', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          category: 'Live Event',
          venue,
          city,
          startsAt: new Date(Date.now() + 14 * 86400_000).toISOString(),
          tiers: [{ name: 'General Pass', priceInr: Number(price), capacity: Number(capacity) }],
        }),
      });
      setTitle('');
      setDescription('');
      setVenue('');
      setNotice('Event published successfully! Visible to nearby users.');
      init();
    } catch (err: any) {
      setNotice(err.message);
    }
  };

  const handleSupportCall = async () => {
    const res = await apiFetch('/support/tickets', {
      method: 'POST',
      body: JSON.stringify({
        subject: 'Organization Event Support',
        channel: 'audio',
        initialMessage: 'Organization requesting audio call support.',
      }),
    });
    setNotice(`Support audio call queued (${res.rtc?.roomName})`);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">Organization Portal</h1>
            <p className="text-sm text-slate-400">
              Post location-based events, manage tickets, and monitor bookings.
            </p>
          </div>
          <button
            onClick={handleSupportCall}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20"
          >
            <Headphones className="h-4 w-4" /> Call Customer Care
          </button>
        </div>

        {notice && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200">
            {notice}
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleCreateEvent}
            className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/70 p-6 lg:col-span-1"
          >
            <div className="flex items-center gap-2 text-lg font-bold text-white">
              <PlusCircle className="h-5 w-5 text-emerald-400" /> Post New Event
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Event Title"
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={3}
              placeholder="Event description..."
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <input
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              required
              placeholder="Venue address"
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option>Kochi</option>
              <option>Kozhikode</option>
              <option>Thiruvananthapuram</option>
              <option>Thrissur</option>
              <option>Bengaluru</option>
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                type="number"
                placeholder="Ticket Price ₹"
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                type="number"
                placeholder="Capacity"
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Publish Event
            </button>
          </form>

          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
                <Calendar className="h-5 w-5 text-indigo-400" /> Live Events ({events.length})
              </h2>
              <div className="space-y-3">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                  >
                    <div>
                      <div className="font-semibold text-white">{ev.title}</div>
                      <div className="text-xs text-slate-400">
                        {ev.venue}, {ev.city}
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                      {ev.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
                <Ticket className="h-5 w-5 text-amber-400" /> Recent Ticket Bookings ({bookings.length})
              </h2>
              {bookings.length === 0 ? (
                <p className="text-sm text-slate-400">No bookings yet. Book one from the User Hub to test!</p>
              ) : (
                <div className="space-y-2">
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm"
                    >
                      <span className="text-white">
                        {b.userName} • {b.eventTitle} ({b.tierName})
                      </span>
                      <span className="font-semibold text-emerald-300">₹{b.totalInr}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
