'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Globe, Menu, X, Lock, Flame, Clock, Layers } from 'lucide-react';
import { Category } from '@/lib/types';

import { LanguageSwitcher } from './LanguageSwitcher';

interface NavbarProps {
  categories: Category[];
}

export function Navbar({ categories }: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const activeCategories = categories.filter((c) => c.is_active);

  return (
    <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur border-b border-slate-800 font-sans">
      {/* Top Utility Bar */}
      <div className="border-b border-slate-900 bg-slate-900/60 py-1.5 px-4 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <span className="hidden sm:inline text-slate-600">|</span>
            <span className="hidden sm:inline text-slate-400">Google News Verified</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <Link href="/latest" className="hover:text-white transition-colors flex items-center gap-1">
              <Clock className="w-3 h-3 text-brand-400" /> Latest
            </Link>
            <Link href="/trending" className="hover:text-white transition-colors flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-400" /> Trending
            </Link>
            <Link href="/editorial-policy" className="hidden sm:inline hover:text-white transition-colors">
              Editorial Policy
            </Link>
            <Link
              href="/admin"
              className="text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1 bg-brand-950/80 px-2 py-0.5 rounded border border-brand-800/60"
            >
              <Lock className="w-3 h-3" /> CMS Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Main Branding Header */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform">
            PK
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black tracking-tight text-white font-serif flex items-center gap-2">
              <span>PALGHAR KHABAR</span>
              <span className="w-2 h-2 rounded-full bg-accent-500 animate-ping" />
            </div>
            <p className="text-[10px] uppercase tracking-widest text-brand-400 font-semibold">
              Independent Digital Journalism
            </p>
          </div>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center relative max-w-sm w-full">
          <input
            type="text"
            placeholder="Search headlines, topics, stories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-800 text-slate-100 text-xs rounded-full py-2.5 pl-4 pr-10 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all placeholder:text-slate-500"
          />
          <button
            type="submit"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-slate-300 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Database-Driven Navigation Bar */}
      <div className="hidden md:block bg-slate-900/40 border-t border-slate-900/80 px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto no-scrollbar py-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
          <Link
            href="/"
            className="px-3 py-1.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors shrink-0"
          >
            Home
          </Link>
          <Link
            href="/latest"
            className="px-3 py-1.5 rounded-lg hover:bg-slate-800 hover:text-brand-400 transition-colors shrink-0 flex items-center gap-1"
          >
            <Clock className="w-3.5 h-3.5" /> Latest
          </Link>
          <Link
            href="/trending"
            className="px-3 py-1.5 rounded-lg hover:bg-slate-800 hover:text-amber-400 transition-colors shrink-0 flex items-center gap-1"
          >
            <Flame className="w-3.5 h-3.5" /> Trending
          </Link>
          <div className="h-4 w-px bg-slate-800 mx-1 shrink-0" />
          {activeCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="px-3 py-1.5 rounded-lg hover:bg-slate-800 hover:text-brand-400 transition-colors shrink-0"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Clean Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950 border-b border-slate-800 p-4 space-y-4 shadow-2xl">
          <form onSubmit={handleSearch} className="flex items-center relative">
            <input
              type="text"
              placeholder="Search news..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 text-slate-100 text-xs rounded-lg py-2.5 pl-4 pr-10"
            />
            <button type="submit" className="absolute right-3 text-slate-400">
              <Search className="w-4 h-4" />
            </button>
          </form>

          <nav className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-300">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl bg-slate-900 text-white font-bold">
              Home
            </Link>
            <Link href="/latest" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl bg-slate-900 text-brand-400 font-bold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Latest
            </Link>
            <Link href="/trending" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl bg-slate-900 text-amber-400 font-bold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> Trending
            </Link>
            <Link href="/editorial-policy" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl bg-slate-900 text-slate-300">
              Editorial Policy
            </Link>
            {activeCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800 hover:text-brand-400"
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
