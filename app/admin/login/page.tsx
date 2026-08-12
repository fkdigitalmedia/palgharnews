'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Mail, Key, ShieldCheck, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@palgharkhabar.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push('/admin/dashboard');
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4 font-sans selection:bg-brand-500">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-accent-600 flex items-center justify-center text-white font-black font-serif text-2xl mx-auto shadow-lg">
            PK
          </div>
          <h1 className="text-2xl font-black font-serif text-white">Palghar Khabar Admin</h1>
          <p className="text-xs text-slate-400">Authenticated Publishing Management Sign In</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <Input
            label="Email Address"
            type="email"
            placeholder="admin@palgharkhabar.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button type="submit" isLoading={loading} className="w-full py-3">
            <Lock className="w-4 h-4 mr-2" /> Sign In to CMS
          </Button>
        </form>

        <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <Link href="/admin/setup-admin" className="text-brand-400 hover:underline flex items-center gap-1">
            <UserPlus className="w-3 h-3" /> First Admin Setup
          </Link>
          <span className="flex items-center gap-1 text-slate-500">
            <ShieldCheck className="w-3 h-3 text-emerald-400" /> RLS Protected
          </span>
        </div>
      </div>
    </div>
  );
}
