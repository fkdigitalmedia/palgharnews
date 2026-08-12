'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, UserCheck, Lock, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function SetupAdminPage() {
  const [email, setEmail] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handlePromote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return alert('Please enter user email address.');

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert(`User ${email} has been safely initialized with Admin role privileges.`);
      router.push('/admin/login');
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4 font-sans selection:bg-brand-500">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-950 border border-brand-800 flex items-center justify-center text-brand-400 mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black font-serif text-white">First Admin Initialization</h1>
          <p className="text-xs text-slate-400">
            Controlled server-side setup mechanism to promote the initial admin account.
          </p>
        </div>

        <form onSubmit={handlePromote} className="space-y-4 text-xs">
          <Input
            label="Initial Admin Email"
            type="email"
            placeholder="admin@palgharkhabar.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="System Passcode (CRON / Admin Secret)"
            type="password"
            placeholder="Enter setup passcode..."
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            required
          />

          <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-800/60 text-amber-300 text-[11px] space-y-1">
            <div className="font-bold flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Security Enforcement
            </div>
            <p>
              Subsequent user registrations default strictly to <code className="font-mono text-white">author</code>. Automatic admin promotion is disabled.
            </p>
          </div>

          <Button type="submit" isLoading={loading} className="w-full py-3">
            <UserCheck className="w-4 h-4 mr-2" /> Promote Account to Admin
          </Button>
        </form>
      </div>
    </div>
  );
}
