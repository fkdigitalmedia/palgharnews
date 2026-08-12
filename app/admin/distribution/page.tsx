'use client';

import React, { useEffect, useState } from 'react';
import { Share2, Send, CheckCircle2, AlertTriangle, Plus, Bot, Clock, ShieldCheck } from 'lucide-react';
import { getPublishedArticles } from '@/lib/db/supabase';
import { getSocialPosts, saveSocialPost, generateSocialPostDraft, canDistributeArticle } from '@/lib/db/automationStore';
import { Article, SocialPost, SocialPlatformType } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function SocialDistributionPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedArticleId, setSelectedArticleId] = useState<string>('');
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatformType>('X');
  const [generatedDraft, setGeneratedDraft] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [arts, sps] = await Promise.all([getPublishedArticles(), getSocialPosts()]);
        setArticles(arts);
        setPosts(sps);
        if (arts.length > 0) {
          setSelectedArticleId(arts[0].id);
          const draft = generateSocialPostDraft(arts[0], 'X');
          setGeneratedDraft(draft);
        }
      } catch (err) {
        console.error('Failed to load social distribution:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleArticleOrPlatformChange = (artId: string, plat: SocialPlatformType) => {
    setSelectedArticleId(artId);
    setSelectedPlatform(plat);
    const art = articles.find((a) => a.id === artId);
    if (art) {
      setGeneratedDraft(generateSocialPostDraft(art, plat));
    }
  };

  const handleCreatePost = async () => {
    if (!selectedArticleId || !generatedDraft) return;

    if (!canDistributeArticle(selectedArticleId, selectedPlatform)) {
      alert(`Idempotency Check: Article has already been distributed to ${selectedPlatform}!`);
      return;
    }

    const newPost = await saveSocialPost({
      article_id: selectedArticleId,
      platform: selectedPlatform,
      content: generatedDraft,
      status: 'PENDING_APPROVAL',
    });

    setPosts((prev) => [newPost, ...prev]);
    alert(`Social post draft queued for ${selectedPlatform}! Requires admin approval.`);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading distribution hub...
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans max-w-5xl">
      {/* Top Banner */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <Share2 className="w-5 h-5 text-brand-400" />
          <h2 className="text-xl font-serif font-bold text-white">Social Media Distribution Hub</h2>
        </div>
        <p className="text-xs text-slate-400">
          Section 20–25: Generate promotional copy for X, Facebook, Telegram, WhatsApp, and LinkedIn with idempotency protection.
        </p>
      </div>

      {/* AI Post Generator Box */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
          <Bot className="w-5 h-5 text-emerald-400" />
          <span>AI Social Promotional Copy Generator</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="space-y-1">
            <label className="text-slate-300 font-bold">Select Article</label>
            <select
              value={selectedArticleId}
              onChange={(e) => handleArticleOrPlatformChange(e.target.value, selectedPlatform)}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
            >
              {articles.map((art) => (
                <option key={art.id} value={art.id}>
                  {art.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-slate-300 font-bold">Target Platform</label>
            <select
              value={selectedPlatform}
              onChange={(e) => handleArticleOrPlatformChange(selectedArticleId, e.target.value as SocialPlatformType)}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-bold focus:outline-none"
            >
              <option value="X">X (Twitter)</option>
              <option value="TELEGRAM">Telegram Channel</option>
              <option value="FACEBOOK">Facebook Page</option>
              <option value="LINKEDIN">LinkedIn Company</option>
              <option value="WHATSAPP">WhatsApp Official Broadcast</option>
            </select>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <label className="font-mono font-bold text-slate-300">Generated Copy Preview</label>
          <textarea
            rows={4}
            value={generatedDraft}
            onChange={(e) => setGeneratedDraft(e.target.value)}
            className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 font-mono focus:outline-none focus:border-brand-500 leading-relaxed"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] font-mono text-slate-500">Idempotency checks prevent duplicate posts.</span>
          <Button onClick={handleCreatePost} className="flex items-center gap-2 px-6">
            <Send className="w-4 h-4" />
            <span>Queue Social Post</span>
          </Button>
        </div>
      </div>

      {/* Social Queue Table */}
      <div className="space-y-4">
        <h3 className="text-lg font-serif font-bold text-white">Queued & Distributed Social Posts</h3>
        <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-6 py-4">Platform</th>
                  <th className="px-6 py-4">Promotional Content</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {posts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-bold text-emerald-400">
                      {p.platform}
                    </td>
                    <td className="px-6 py-4 max-w-md">
                      <div className="line-clamp-2 text-slate-300 font-sans">{p.content}</div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        p.status === 'PUBLISHED'
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border-amber-800'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-400 text-[11px]">
                      {new Date(p.created_at || '').toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
