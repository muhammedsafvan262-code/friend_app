import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Radio, Calendar, Sparkles, Headphones, Shield, Smartphone, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const portals = [
    {
      href: '/user',
      title: 'Normal User Hub',
      desc: 'OTP login, random friend audio connect, location-based events & ticket booking, and premium celebrity calling.',
      icon: Radio,
      accent: 'from-indigo-500 to-cyan-500',
    },
    {
      href: '/organization',
      title: 'Organization Portal',
      desc: 'Post and manage events, configure ticket tiers & capacity, and track attendee bookings in real time.',
      icon: Calendar,
      accent: 'from-emerald-500 to-teal-500',
    },
    {
      href: '/celebrity',
      title: 'Celebrity Portal',
      desc: 'Upload photos & videos, toggle audio/video call availability, and receive calls from premium fans.',
      icon: Sparkles,
      accent: 'from-fuchsia-500 to-pink-500',
    },
    {
      href: '/support',
      title: 'Customer Care Desk',
      desc: 'Unified support console for text chats and audio calls from Normal Users, Celebrities, and Organizations.',
      icon: Headphones,
      accent: 'from-amber-500 to-orange-500',
    },
    {
      href: '/admin',
      title: 'Super Admin Control',
      desc: 'Monitor platform KPIs, verify accounts, set call limits, and block or restrict users with full audit logs.',
      icon: Shield,
      accent: 'from-rose-500 to-red-500',
    },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300">
            <Smartphone className="h-3.5 w-3.5" />
            Web + Android Native (Kotlin) + iOS Native (SwiftUI)
          </div>
          <h1 className="bg-gradient-to-r from-white via-indigo-100 to-fuchsia-200 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl">
            Connect. Celebrate. Call.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            Random friend audio calling, location-based events with QR ticketing, premium celebrity
            audio/video calls, and 24/7 customer care across Web and native mobile apps.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-600/30 transition hover:bg-indigo-500"
            >
              Get Started with Mobile OTP
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/user"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Explore User Hub
            </Link>
          </div>
        </div>

        <section className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {portals.map((p) => {
            const Icon = p.icon;
            return (
              <Link
                key={p.href}
                href={p.href}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-indigo-400/40 hover:bg-white/[0.06]"
              >
                <div
                  className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${p.accent} text-white shadow-lg`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-white group-hover:text-indigo-300">
                  {p.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.desc}</p>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-300">
                  Open Portal <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </section>
      </main>
    </div>
  );
}
