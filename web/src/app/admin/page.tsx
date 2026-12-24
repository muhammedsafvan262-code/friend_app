'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { apiFetch, getSession, setSession } from '@/lib/api';
import { Shield, Users, Ban, CheckCircle, AlertTriangle } from 'lucide-react';

export default function AdminPage() {
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [notice, setNotice] = useState('');

  const loadAdmin = async () => {
    let s = getSession();
    if (!s || s.user.role !== 'SUPER_ADMIN') {
      const res = await apiFetch('/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role: 'SUPER_ADMIN' }),
      });
      setSession({ accessToken: res.accessToken, user: res.user });
    }
    const [ov, us] = await Promise.all([apiFetch('/admin/overview'), apiFetch('/admin/users')]);
    setOverview(ov);
    setUsers(us);
  };

  useEffect(() => {
    loadAdmin();
  }, []);

  const updateUserStatus = async (userId: string, status: string, dailyRandomCallLimit?: number) => {
    await apiFetch(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({
        status,
        reason: `Super Admin set status to ${status}`,
        dailyRandomCallLimit,
      }),
    });
    setNotice(`Updated user status to ${status}.`);
    loadAdmin();
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Super Admin Platform Control</h1>
            <p className="text-sm text-slate-400">
              Monitor KPIs, enforce call limits, restrict, block, or unblock any user account.
            </p>
          </div>
        </div>

        {notice && (
          <div className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
            {notice}
          </div>
        )}

        {overview && (
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Total Users', value: overview.totalUsers },
              { label: 'Online Now', value: overview.onlineUsers },
              { label: 'Open Support Tickets', value: overview.openSupportTickets },
              { label: 'Est. Revenue (₹)', value: `₹${overview.totalRevenueInr}` },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"
              >
                <div className="text-xs font-medium text-slate-400">{kpi.label}</div>
                <div className="mt-1 text-2xl font-extrabold text-white">{kpi.value}</div>
              </div>
            ))}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70">
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4 text-sm font-bold text-white">
            <Users className="h-4 w-4 text-indigo-400" /> User Moderation & Restrictions
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Daily Call Limit</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-white">{u.name}</div>
                      <div className="text-xs text-slate-400">{u.phone}</div>
                    </td>
                    <td className="px-5 py-3 text-xs text-indigo-300">{u.role}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.status === 'ACTIVE'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : u.status === 'RESTRICTED'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-300">{u.dailyRandomCallLimit}/day</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        {u.role !== 'SUPER_ADMIN' && (
                          <>
                            <button
                              onClick={() => updateUserStatus(u.id, 'RESTRICTED', 5)}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                            >
                              <AlertTriangle className="h-3 w-3" /> Limit
                            </button>
                            <button
                              onClick={() => updateUserStatus(u.id, 'BLOCKED', 0)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                            >
                              <Ban className="h-3 w-3" /> Block
                            </button>
                            <button
                              onClick={() => updateUserStatus(u.id, 'ACTIVE', 20)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                            >
                              <CheckCircle className="h-3 w-3" /> Unblock
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
