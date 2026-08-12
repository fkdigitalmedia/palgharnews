'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, LogOut, Shield, User } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { UserSession } from '@/lib/auth/session';

import { AdminNotificationBell } from '@/components/AdminNotificationBell';

interface HeaderProps {
  onToggleMobileSidebar: () => void;
  title?: string;
  session?: UserSession | null;
}

export function AdminHeader({ onToggleMobileSidebar, title = 'Dashboard', session }: HeaderProps) {
  const router = useRouter();

  const handleLogout = () => {
    // In production: await supabase.auth.signOut();
    router.push('/admin/login');
  };

  const displayName = session?.displayName || 'Palghar Admin';
  const role = session?.role || 'admin';

  return (
    <header className="h-16 bg-slate-900/80 border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between font-sans shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="md:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base sm:text-lg font-bold font-serif text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Admin Notification Center Bell */}
        <AdminNotificationBell />

        {/* User Profile Summary */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white font-bold text-xs shadow">
            {displayName.charAt(0)}
          </div>
          <div className="hidden sm:block text-left">
            <span className="text-xs font-bold text-white block leading-tight">{displayName}</span>
            <span className="text-[10px] text-brand-400 font-mono uppercase font-semibold">{role}</span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          title="Sign Out"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
