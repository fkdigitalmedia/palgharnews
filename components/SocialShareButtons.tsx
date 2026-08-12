'use client';

import React, { useState } from 'react';
import { Share2, Link as LinkIcon, Check, Facebook, Twitter, MessageCircle } from 'lucide-react';

interface SocialShareProps {
  title: string;
  url: string;
}

export function SocialShareButtons({ title, url }: SocialShareProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch (err) {
        // User cancelled or share failed
      }
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="flex items-center gap-2 flex-wrap text-xs">
      <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mr-1">Share Story:</span>

      {/* Web Share API on mobile */}
      {typeof typeof navigator !== 'undefined' && (
        <button
          onClick={handleNativeShare}
          className="sm:hidden p-2 rounded-xl bg-brand-600 text-white font-bold flex items-center gap-1.5"
        >
          <Share2 className="w-4 h-4" /> Share
        </button>
      )}

      {/* Facebook Share */}
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 rounded-xl bg-[#1877F2]/10 border border-[#1877F2]/30 text-[#1877F2] hover:bg-[#1877F2] hover:text-white font-semibold transition-colors inline-flex items-center gap-1.5"
      >
        <Facebook className="w-3.5 h-3.5" /> Facebook
      </a>

      {/* Twitter / X Share */}
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors inline-flex items-center gap-1.5"
      >
        <Twitter className="w-3.5 h-3.5" /> X
      </a>

      {/* WhatsApp Share */}
      <a
        href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 rounded-xl bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366] hover:text-slate-950 font-semibold transition-colors inline-flex items-center gap-1.5"
      >
        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
      </a>

      {/* Copy Link */}
      <button
        onClick={handleCopyLink}
        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors inline-flex items-center gap-1.5"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <LinkIcon className="w-3.5 h-3.5" />}
        <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
      </button>
    </div>
  );
}
