'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Radio, Calendar, Sparkles, Headphones, Shield, LogOut } from 'lucide-react';
import { getSession, setSession } from '@/lib/api';
import { useEffect, useState } from 'react';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [name, setName] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const s = getSession();
    setName(s?.user?.name || null);
    setRole(s?.user?.role || null);
  }, [pathname]);

  const links = [
    { href: '/user', label: 'User Hub', icon: Radio },
    { href: '/organization', label: 'Organizations', icon: Calendar },
    { href: '/celebrity', label: 'Celebrities', icon: Sparkles },
    { href: '/support', label: 'Support Desk', icon: Headphones },
    { href: '/admin', label: 'Super Admin', icon: Shield },
  ];

  const handleLogout = () => {
    setSession(null);
    setName(null);
    setRole(null);
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-black shadow-lg shadow-indigo-500/30">
            FC
          </span>
          <span className="text-base sm:text-lg">FriendsConnect</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {name ? (
            <>
              <div className="hidden text-right sm:block">
                <div className="text-xs font-semibold text-white">{name}</div>
                <div className="text-[10px] uppercase tracking-wider text-indigo-300">{role}</div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500"
            >
              OTP Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
