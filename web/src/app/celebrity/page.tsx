'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { apiFetch, getSession, setSession } from '@/lib/api';
import { Sparkles, ImagePlus, PhoneIncoming, Headphones } from 'lucide-react';

export default function CelebrityPage() {
  const [celeb, setCeleb] = useState<any>(null);
  const [mediaType, setMediaType] = useState<'photo' | 'video'>('photo');
  const [mediaUrl, setMediaUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [notice, setNotice] = useState('');

  const init = async () => {
    let s = getSession();
    if (!s || s.user.role !== 'CELEBRITY') {
      const res = await apiFetch('/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role: 'CELEBRITY' }),
      });
      s = { accessToken: res.accessToken, user: res.user };
      setSession(s);
    }
    const list = await apiFetch('/celebrities');
    const mine = list.find((c: any) => c.userId === s?.user?.id) || list[0];
    setCeleb(mine);
  };

  useEffect(() => {
    init();
  }, []);

  const toggleAvailability = async () => {
    if (!celeb) return;
    const res = await apiFetch('/celebrities/availability', {
      method: 'PATCH',
      body: JSON.stringify({ isAvailableForCalls: !celeb.isAvailableForCalls }),
    });
    setCeleb(res.celebrity);
    setNotice(
      res.celebrity.isAvailableForCalls
        ? 'You are now ONLINE to receive premium Audio/Video calls!'
        : 'Calls paused. You are marked offline.',
    );
  };

  const handleAddMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/celebrities/media', {
        method: 'POST',
        body: JSON.stringify({ mediaType, url: mediaUrl, caption }),
      });
      setMediaUrl('');
      setCaption('');
      setNotice('Media uploaded to your celebrity gallery!');
      init();
    } catch (err: any) {
      setNotice(err.message);
    }
  };

  const handleSupport = async () => {
    const res = await apiFetch('/support/tickets', {
      method: 'POST',
      body: JSON.stringify({
        subject: 'Celebrity Support Request',
        channel: 'audio',
        initialMessage: 'Need priority assistance from Customer Care.',
      }),
    });
    setNotice(`Priority support audio call sent (${res.rtc?.roomName})`);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {celeb?.avatarUrl && (
              <img
                src={celeb.avatarUrl}
                alt={celeb.stageName}
                className="h-14 w-14 rounded-2xl object-cover ring-2 ring-fuchsia-500/40"
              />
            )}
            <div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">
                {celeb?.stageName || 'Celebrity Portal'}
              </h1>
              <p className="text-sm text-fuchsia-300">
                {celeb?.category} • Verified Creator Account
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={toggleAvailability}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                celeb?.isAvailableForCalls
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                  : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
              }`}
            >
              <PhoneIncoming className="h-4 w-4" />
              {celeb?.isAvailableForCalls ? 'Receiving Calls: ON' : 'Receiving Calls: OFF'}
            </button>
            <button
              onClick={handleSupport}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
            >
              <Headphones className="h-4 w-4" /> Support
            </button>
          </div>
        </div>

        {notice && (
          <div className="mt-4 rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/10 px-4 py-2.5 text-sm text-fuchsia-200">
            {notice}
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleAddMedia}
            className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/70 p-6 lg:col-span-1"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <ImagePlus className="h-5 w-5 text-fuchsia-400" /> Add Photo / Video
            </h2>
            <select
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value as any)}
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="photo">Photo</option>
              <option value="video">Video</option>
            </select>
            <input
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="Media URL (optional demo image if blank)"
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              required
              placeholder="Caption for fans"
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-fuchsia-600 py-2.5 text-sm font-semibold text-white hover:bg-fuchsia-500"
            >
              Upload to Profile
            </button>
          </form>

          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 lg:col-span-2">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
              <Sparkles className="h-5 w-5 text-fuchsia-400" /> Published Media Gallery
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {celeb?.media?.map((m: any) => (
                <div
                  key={m.id}
                  className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]"
                >
                  <img src={m.url} alt={m.caption} className="h-44 w-full object-cover" />
                  <div className="p-3">
                    <span className="rounded bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-fuchsia-300">
                      {m.mediaType}
                    </span>
                    <p className="mt-1.5 text-xs text-slate-200">{m.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
