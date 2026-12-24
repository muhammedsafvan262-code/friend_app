'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { apiFetch, setSession, UserRole } from '@/lib/api';
import { Phone, KeyRound, Sparkles } from 'lucide-react';

const ROLE_REDIRECT: Record<UserRole, string> = {
  NORMAL_USER: '/user',
  ORGANIZATION: '/organization',
  CELEBRITY: '/celebrity',
  CUSTOMER_CARE: '/support',
  SUPER_ADMIN: '/admin',
};

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('+919876543210');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('NORMAL_USER');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('123456');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');
    try {
      const res = await apiFetch('/auth/request-otp', {
        method: 'POST',
        body: JSON.stringify({ phone }),
      });
      setOtpSent(true);
      setStatus(res.message);
    } catch (err: any) {
      setStatus(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');
    try {
      const res = await apiFetch('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ phone, otp, name: name || undefined, role }),
      });
      if (!res.success) {
        setStatus(res.message);
        return;
      }
      setSession({ accessToken: res.accessToken, user: res.user });
      router.push(ROLE_REDIRECT[res.user.role as UserRole] || '/user');
    } catch (err: any) {
      setStatus(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (demoRole: UserRole) => {
    setLoading(true);
    setStatus('');
    try {
      const res = await apiFetch('/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role: demoRole }),
      });
      setSession({ accessToken: res.accessToken, user: res.user });
      router.push(ROLE_REDIRECT[demoRole]);
    } catch (err: any) {
      setStatus(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2 sm:px-6">
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-2xl sm:p-8">
          <h1 className="text-2xl font-bold text-white">Mobile Number OTP Login</h1>
          <p className="mt-1 text-sm text-slate-400">
            Create an account or sign in securely. Dev OTP code is <code className="text-indigo-300">123456</code>.
          </p>

          <form onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Account Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
              >
                <option value="NORMAL_USER">Normal User</option>
                <option value="ORGANIZATION">Organization / Event Host</option>
                <option value="CELEBRITY">Celebrity Account</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Mobile Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  placeholder="+919876543210"
                  className="w-full rounded-xl border border-white/10 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Display Name (optional for new user)</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
              />
            </div>

            {otpSent && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">OTP Code</label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
            >
              {loading ? 'Please wait...' : otpSent ? 'Verify OTP & Sign In' : 'Send OTP'}
            </button>

            {status && (
              <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-200">
                {status}
              </div>
            )}
          </form>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2 text-indigo-300">
            <Sparkles className="h-5 w-5" />
            <h2 className="text-lg font-bold text-white">Quick Role Switch (Demo)</h2>
          </div>
          <p className="mb-5 text-sm text-slate-400">
            Jump directly into any of the 5 platform roles to preview the connected backend APIs.
          </p>
          <div className="grid gap-3">
            {[
              { role: 'NORMAL_USER' as UserRole, label: 'Normal User (Arjun Menon)', hint: 'Random Call, Events, Celebrities' },
              { role: 'ORGANIZATION' as UserRole, label: 'Organization (Malabar Events)', hint: 'Post Events & Ticket Bookings' },
              { role: 'CELEBRITY' as UserRole, label: 'Celebrity (Riya Varma)', hint: 'Photos, Videos & Call Status' },
              { role: 'CUSTOMER_CARE' as UserRole, label: 'Customer Care (Sneha)', hint: 'Support Chat & Audio Queue' },
              { role: 'SUPER_ADMIN' as UserRole, label: 'Super Admin', hint: 'Block/Restrict Users & KPIs' },
            ].map((item) => (
              <button
                key={item.role}
                onClick={() => handleQuickDemo(item.role)}
                disabled={loading}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-left transition hover:border-indigo-400/50 hover:bg-indigo-500/10"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{item.label}</div>
                  <div className="text-xs text-slate-400">{item.hint}</div>
                </div>
                <span className="text-xs font-semibold text-indigo-300">Enter →</span>
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
