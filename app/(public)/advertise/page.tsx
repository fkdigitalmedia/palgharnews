'use client';

import React, { useState } from 'react';
import { DollarSign, CheckCircle2, Send, ShieldCheck, HelpCircle } from 'lucide-react';
import { submitAdvertiserLead } from '@/lib/db/monetizationStore';
import { Button } from '@/components/ui/Button';

export default function PublicAdvertisePage() {
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    website: '',
    placement_interest: 'Homepage Hero Top Leaderboard',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitAdvertiserLead(formData);
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 font-sans">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-3 text-center sm:text-left">
        <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
          <DollarSign className="w-4 h-4" />
          <span>Direct Advertising Opportunities</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-serif font-black text-white">
          Advertise with Palghar Khabar
        </h1>
        <p className="text-sm text-slate-300 font-serif max-w-2xl leading-relaxed">
          Reach thousands of decision-makers, transit commuter audiences, and regional residents across Palghar district and Maharashtra.
        </p>
      </div>

      {/* Available Placements Showcase */}
      <div className="space-y-4">
        <h2 className="text-xl font-serif font-bold text-white border-b border-slate-800 pb-3">
          Premium Advertising Placements
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
            <span className="font-bold text-white block text-sm font-sans">Homepage Hero Leaderboard</span>
            <span className="text-slate-400 text-[11px]">728x90 Desktop Top Position</span>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
            <span className="font-bold text-white block text-sm font-sans">Article Top & Middle Banners</span>
            <span className="text-slate-400 text-[11px]">300x250 In-Article Responsive</span>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
            <span className="font-bold text-white block text-sm font-sans">Sponsored Content Coverage</span>
            <span className="text-slate-400 text-[11px]">Editorial Review & Disclosure Label</span>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
            <span className="font-bold text-white block text-sm font-sans">Newsletter Sponsorships</span>
            <span className="text-slate-400 text-[11px]">Weekly Subscriber Header Banner</span>
          </div>
        </div>
      </div>

      {/* Advertiser Inquiry Form */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <h2 className="text-xl font-serif font-bold text-white">
          Request Advertising Information
        </h2>

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 space-y-2 text-center font-mono">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <h3 className="text-lg font-bold text-white font-serif">Inquiry Submitted Successfully</h3>
            <p className="text-xs text-slate-300 font-sans">
              Thank you for your interest! Our publisher ad operations team will review your message and contact you shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Contact Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Vikram Samant"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-300">Company / Organization *</label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="e.g. Palghar Infrastructure Ltd"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Work Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@company.com"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-300">Placement Interest</label>
                <select
                  value={formData.placement_interest}
                  onChange={(e) => setFormData({ ...formData, placement_interest: e.target.value })}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                >
                  <option value="Homepage Hero Top Leaderboard">Homepage Hero Top Leaderboard</option>
                  <option value="Article Top & Middle Banners">Article Top & Middle Banners</option>
                  <option value="Sponsored Content Coverage">Sponsored Content Coverage</option>
                  <option value="Newsletter Sponsorships">Newsletter Sponsorships</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-300">Campaign Details & Goals</label>
              <textarea
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Specify target dates, budget, or custom campaign requirements..."
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none"
              />
            </div>

            <Button type="submit" className="w-full py-4 text-sm font-bold flex items-center justify-center gap-2">
              <Send className="w-4 h-4" />
              <span>Submit Advertising Inquiry</span>
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
