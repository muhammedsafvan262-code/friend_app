'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { apiFetch, getSession, setSession } from '@/lib/api';
import {
  Radio,
  PhoneCall,
  PhoneOff,
  Mic,
  MicOff,
  MapPin,
  Calendar,
  Sparkles,
  Video,
  Headphones,
  Crown,
  Ticket,
  CheckCircle2,
} from 'lucide-react';

export default function UserHubPage() {
  const [tab, setTab] = useState<'connect' | 'events' | 'celebrities' | 'support'>('connect');
  const [session, setLocalSession] = useState<any>(null);
  const [city, setCity] = useState('All');
  const [events, setEvents] = useState<any[]>([]);
  const [celebrities, setCelebrities] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [matchState, setMatchState] = useState<'idle' | 'waiting' | 'connected'>('idle');
  const [activeCall, setActiveCall] = useState<any>(null);
  const [muted, setMuted] = useState(false);
  const [notice, setNotice] = useState('');
  const [bookingResult, setBookingResult] = useState<any>(null);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMsg, setSupportMsg] = useState('');

  useEffect(() => {
    const ensureSession = async () => {
      let s = getSession();
      if (!s) {
        try {
          const res = await apiFetch('/auth/demo-login', {
            method: 'POST',
            body: JSON.stringify({ role: 'NORMAL_USER' }),
          });
          s = { accessToken: res.accessToken, user: res.user };
          setSession(s);
        } catch {}
      }
      setLocalSession(s);
    };
    ensureSession();
    loadData('All');
  }, []);

  const loadData = async (selectedCity: string) => {
    try {
      const [ev, cel, pl] = await Promise.all([
        apiFetch(`/events?city=${encodeURIComponent(selectedCity)}`),
        apiFetch('/celebrities'),
        apiFetch('/celebrities/plans'),
      ]);
      setEvents(ev);
      setCelebrities(cel);
      setPlans(pl);
    } catch (e: any) {
      setNotice(e.message);
    }
  };

  const handleCityChange = (newCity: string) => {
    setCity(newCity);
    loadData(newCity);
  };

  const handleRandomConnect = async () => {
    setNotice('');
    setMatchState('waiting');
    try {
      const res = await apiFetch('/calls/random-match', { method: 'POST' });
      if (res.matched) {
        setActiveCall(res);
        setMatchState('connected');
      } else {
        setNotice(res.message);
        setMatchState('idle');
      }
    } catch (err: any) {
      setNotice(err.message);
      setMatchState('idle');
    }
  };

  const handleEndCall = async () => {
    if (activeCall?.session?.id) {
      await apiFetch(`/calls/${activeCall.session.id}/end`, { method: 'POST' }).catch(() => {});
    }
    setActiveCall(null);
    setMatchState('idle');
    setMuted(false);
  };

  const handleBookTicket = async (eventId: string, tierId: string) => {
    setNotice('');
    try {
      const res = await apiFetch(`/events/${eventId}/book`, {
        method: 'POST',
        body: JSON.stringify({ tierId, quantity: 1 }),
      });
      setBookingResult(res.booking);
      loadData(city);
    } catch (err: any) {
      setNotice(err.message);
    }
  };

  const handleSubscribe = async (planId: string) => {
    try {
      const res = await apiFetch('/celebrities/subscribe', {
        method: 'POST',
        body: JSON.stringify({ planId }),
      });
      const updated = { ...session, user: res.user };
      setSession(updated);
      setLocalSession(updated);
      setNotice(res.message);
    } catch (err: any) {
      setNotice(err.message);
    }
  };

  const handleCallCelebrity = async (celebrityId: string, mode: 'audio' | 'video') => {
    setNotice('');
    try {
      const res = await apiFetch('/calls/celebrity', {
        method: 'POST',
        body: JSON.stringify({ celebrityId, mode }),
      });
      if (!res.success) {
        setNotice(res.message);
        return;
      }
      setActiveCall({ ...res, partner: { name: res.session.calleeName, city: `${mode.toUpperCase()} Call` } });
      setMatchState('connected');
      setTab('connect');
    } catch (err: any) {
      setNotice(err.message);
    }
  };

  const handleCreateSupport = async (channel: 'text' | 'audio') => {
    try {
      const res = await apiFetch('/support/tickets', {
        method: 'POST',
        body: JSON.stringify({
          subject: supportSubject || (channel === 'audio' ? 'Audio Support Request' : 'Help Chat'),
          channel,
          initialMessage: supportMsg || undefined,
        }),
      });
      setNotice(
        channel === 'audio'
          ? `Audio call room ${res.rtc?.roomName} sent to Customer Care Desk!`
          : `Support chat ticket #${res.ticket.id} created!`,
      );
      setSupportSubject('');
      setSupportMsg('');
    } catch (err: any) {
      setNotice(err.message);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">Normal User Hub</h1>
            <p className="text-sm text-slate-400">
              {session?.user?.name || 'Guest'} •{' '}
              {session?.user?.isPremium ? (
                <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                  <Crown className="h-3.5 w-3.5" /> Premium Active
                </span>
              ) : (
                <span>Free Plan (Upgrade for Celebrity Calls)</span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'connect', label: 'Random Connect', icon: Radio },
              { id: 'events', label: 'Events Nearby', icon: Calendar },
              { id: 'celebrities', label: 'Celebrities', icon: Sparkles },
              { id: 'support', label: 'Customer Care', icon: Headphones },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id as any)}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition ${
                    tab === t.id
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {notice && (
          <div className="mt-5 rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-200">
            {notice}
          </div>
        )}

        {tab === 'connect' && (
          <section className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-slate-900/70 p-10 text-center">
              {matchState === 'idle' && (
                <>
                  <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-600 shadow-2xl shadow-indigo-500/30">
                    <Radio className="h-10 w-10 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Connect with a Random Friend</h2>
                  <p className="mt-2 max-w-sm text-sm text-slate-400">
                    Tap below to enter the live audio queue. You’ll be paired with an online friend for an instant voice call.
                  </p>
                  <button
                    onClick={handleRandomConnect}
                    className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 transition hover:bg-indigo-500"
                  >
                    <PhoneCall className="h-4 w-4" />
                    Connect Random Friend
                  </button>
                </>
              )}

              {matchState === 'waiting' && (
                <>
                  <div className="mb-5 flex h-24 w-24 animate-pulse items-center justify-center rounded-full bg-indigo-500/20 ring-4 ring-indigo-500/40">
                    <Radio className="h-10 w-10 text-indigo-300" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Searching for online friends...</h2>
                  <p className="mt-2 text-sm text-slate-400">Please wait while we match you.</p>
                </>
              )}

              {matchState === 'connected' && activeCall && (
                <>
                  <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500/20 ring-4 ring-emerald-500/40">
                    <PhoneCall className="h-10 w-10 text-emerald-300" />
                  </div>
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                    Live Room: {activeCall.rtc?.roomName}
                  </span>
                  <h2 className="mt-3 text-2xl font-bold text-white">
                    {activeCall.partner?.name}
                  </h2>
                  <p className="text-sm text-slate-400">{activeCall.partner?.city}</p>
                  <div className="mt-6 flex items-center gap-4">
                    <button
                      onClick={() => setMuted(!muted)}
                      className={`flex h-12 w-12 items-center justify-center rounded-full transition ${
                        muted ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                    </button>
                    <button
                      onClick={handleEndCall}
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 text-white hover:bg-rose-500"
                    >
                      <PhoneOff className="h-5 w-5" />
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <h3 className="text-lg font-bold text-white">How Real-Time Audio Works</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-300">
                <li className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  Mobile numbers are completely masked between random callers.
                </li>
                <li className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  Signaling runs over Socket.IO; audio streams use LiveKit WebRTC SFU.
                </li>
                <li className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  Block/Report controls prevent future rematching immediately.
                </li>
              </ul>
            </div>
          </section>
        )}

        {tab === 'events' && (
          <section className="mt-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-white">Location-Based Events</h2>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-indigo-300" />
                <select
                  value={city}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-sm text-white"
                >
                  <option value="All">All Cities (Sorted by Distance)</option>
                  <option value="Kochi">Kochi</option>
                  <option value="Kozhikode">Kozhikode</option>
                  <option value="Thiruvananthapuram">Thiruvananthapuram</option>
                </select>
              </div>
            </div>

            {bookingResult && (
              <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                <div className="flex items-center gap-2 font-bold text-emerald-300">
                  <Ticket className="h-5 w-5" /> Ticket Confirmed!
                </div>
                <p className="mt-1 text-sm text-slate-200">
                  {bookingResult.eventTitle} — {bookingResult.tierName} (₹{bookingResult.totalInr})
                </p>
                <p className="mt-1 font-mono text-xs text-emerald-200">
                  QR Code Pass: {bookingResult.qrCodeData}
                </p>
              </div>
            )}

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70"
                >
                  <img src={ev.bannerUrl} alt={ev.title} className="h-40 w-full object-cover" />
                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-indigo-300">
                      <span>{ev.city} • {ev.distanceKm} km away</span>
                      <span>{ev.category}</span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-white">{ev.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">{ev.description}</p>
                    <div className="mt-4 space-y-2">
                      {ev.tiers.map((tier: any) => (
                        <div
                          key={tier.id}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-white">{tier.name}</div>
                            <div className="text-slate-400">
                              ₹{tier.priceInr} • {tier.capacity - tier.bookedCount} left
                            </div>
                          </div>
                          <button
                            onClick={() => handleBookTicket(ev.id, tier.id)}
                            className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-500"
                          >
                            Book
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'celebrities' && (
          <section className="mt-8 space-y-8">
            {!session?.user?.isPremium && (
              <div className="grid gap-4 md:grid-cols-2">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-slate-900 p-6"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                      <span className="text-xl font-extrabold text-amber-300">₹{plan.priceInr}</span>
                    </div>
                    <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                      {plan.features.map((f: string) => (
                        <li key={f}>• {f}</li>
                      ))}
                    </ul>
                    <button
                      onClick={() => handleSubscribe(plan.id)}
                      className="mt-4 w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
                    >
                      Activate Premium Plan
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              {celebrities.map((celeb) => (
                <div
                  key={celeb.id}
                  className="rounded-2xl border border-white/10 bg-slate-900/70 p-6"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={celeb.avatarUrl}
                      alt={celeb.stageName}
                      className="h-16 w-16 rounded-2xl object-cover ring-2 ring-fuchsia-500/40"
                    />
                    <div>
                      <h3 className="text-lg font-bold text-white">{celeb.stageName}</h3>
                      <p className="text-xs text-fuchsia-300">{celeb.category} • ★ {celeb.rating}</p>
                      <p className="mt-1 text-xs text-slate-400">{celeb.bio}</p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {celeb.media.slice(0, 2).map((m: any) => (
                      <div key={m.id} className="relative overflow-hidden rounded-xl">
                        <img src={m.url} alt={m.caption} className="h-28 w-full object-cover" />
                        <span className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-2 py-0.5 text-[10px] uppercase text-white">
                          {m.mediaType}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={() => handleCallCelebrity(celeb.id, 'audio')}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                    >
                      <PhoneCall className="h-4 w-4" /> Audio Call
                    </button>
                    <button
                      onClick={() => handleCallCelebrity(celeb.id, 'video')}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-fuchsia-600 py-2.5 text-sm font-semibold text-white hover:bg-fuchsia-500"
                    >
                      <Video className="h-4 w-4" /> Video Call
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'support' && (
          <section className="mt-8 max-w-2xl rounded-2xl border border-white/10 bg-slate-900/70 p-6">
            <h2 className="text-xl font-bold text-white">24/7 Customer Care</h2>
            <p className="mt-1 text-sm text-slate-400">
              Reach our support team via instant Text Chat or live Audio Call.
            </p>
            <div className="mt-5 space-y-3">
              <input
                value={supportSubject}
                onChange={(e) => setSupportSubject(e.target.value)}
                placeholder="Subject (e.g., Ticket booking issue)"
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-white"
              />
              <textarea
                value={supportMsg}
                onChange={(e) => setSupportMsg(e.target.value)}
                rows={3}
                placeholder="Describe your issue..."
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-white"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => handleCreateSupport('text')}
                  className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  Start Text Chat
                </button>
                <button
                  onClick={() => handleCreateSupport('audio')}
                  className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
                >
                  Start Audio Call
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
