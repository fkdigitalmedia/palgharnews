import React from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans py-4">
      <header className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 space-y-4">
        <div className="flex items-center gap-2 text-brand-400 font-bold uppercase tracking-wider text-xs">
          <Mail className="w-4 h-4" /> Editorial Contact
        </div>
        <h1 className="text-3xl sm:text-4xl font-black font-serif text-white">Contact Palghar Khabar</h1>
        <p className="text-slate-300 text-sm leading-relaxed">
          Have a news tip, correction request, or advertising inquiry? Reach out directly to our newsroom desk.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center gap-3 text-brand-400 font-bold text-sm">
              <Mail className="w-5 h-5" /> Editorial Desk Email
            </div>
            <p className="text-xs text-slate-300">editorial@palgharkhabar.com</p>
          </div>

          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center gap-3 text-emerald-400 font-bold text-sm">
              <Phone className="w-5 h-5" /> Media Inquiries
            </div>
            <p className="text-xs text-slate-300">+91 22 8800 9900 (Mon-Fri 9:00 - 18:00 IST)</p>
          </div>

          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center gap-3 text-amber-400 font-bold text-sm">
              <MapPin className="w-5 h-5" /> Main Newsroom
            </div>
            <p className="text-xs text-slate-300">
              Palghar Digital Media Center, Station Road, Palghar, Maharashtra - 401404, India
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <form className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold font-serif text-white">Send Direct Message</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Your Name</label>
            <input type="text" placeholder="John Doe" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address</label>
            <input type="email" placeholder="john@example.com" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Message / News Tip</label>
            <textarea rows={4} placeholder="Describe your tip or inquiry..." className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white" />
          </div>
          <button type="button" className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-2.5 rounded-lg text-xs flex items-center justify-center gap-2 transition-colors">
            <Send className="w-4 h-4" /> Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
