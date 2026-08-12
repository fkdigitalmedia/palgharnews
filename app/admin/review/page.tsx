'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FileCheck,
  CheckCircle2,
  XCircle,
  Eye,
  Edit,
  AlertTriangle,
  Sparkles,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { getPaginatedArticlesAdmin, approveArticle, rejectArticle } from '@/lib/db/supabase';
import { Article } from '@/lib/types';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export default function NewsroomReviewQueuePage() {
  const [pendingArticles, setPendingArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  // Reject Modal
  const [rejectingArticleId, setRejectingArticleId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchQueue = async () => {
    setLoading(true);
    const res = await getPaginatedArticlesAdmin({ status: 'PENDING_REVIEW', page_size: 100 });
    setPendingArticles(res.articles);
    setLoading(false);
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleApprove = async (id: string) => {
    await approveArticle(id);
    fetchQueue();
  };

  const handleConfirmReject = async () => {
    if (!rejectingArticleId) return;
    await rejectArticle(rejectingArticleId, rejectionReason);
    setRejectingArticleId(null);
    setRejectionReason('');
    fetchQueue();
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-brand-400" /> Newsroom Editorial Review Queue
          </h1>
          <p className="text-xs text-slate-400">
            Pending articles awaiting editorial verification, fact checking, and approval before publishing.
          </p>
        </div>

        <Badge variant="warning">{pendingArticles.length} Pending Review</Badge>
      </div>

      <div className="space-y-4">
        {pendingArticles.length === 0 ? (
          <Card className="p-12 text-center text-slate-400 text-xs">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="font-bold text-white text-sm">Review Queue Clear!</p>
            <p>No articles are currently pending editorial review.</p>
          </Card>
        ) : (
          pendingArticles.map((art) => {
            const hasAI = Boolean(art.ai_headline || art.ai_content || art.status === 'AI_DRAFT');
            const uncertainties = Array.isArray(art.ai_uncertainties) ? art.ai_uncertainties : [];

            return (
              <Card key={art.id} className="p-5 space-y-4 text-xs hover:border-slate-700 transition-colors">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="brand">{art.category_name || 'Technology'}</Badge>
                      <Badge variant={art.duplicate_status === 'UNIQUE' ? 'success' : 'warning'}>
                        {art.duplicate_status}
                      </Badge>
                      {hasAI && (
                        <span className="px-2 py-0.5 rounded bg-purple-950 border border-purple-800 text-purple-300 text-[10px] font-bold flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-purple-400" /> AI Drafted
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-serif font-bold text-white">{art.title}</h2>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/admin/articles/${art.id}/preview`}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </Link>

                    <Link
                      href={`/admin/articles/${art.id}/edit`}
                      className="px-3 py-1.5 rounded-lg bg-brand-900 border border-brand-700 text-brand-200 font-bold flex items-center gap-1.5"
                    >
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </Link>

                    <button
                      onClick={() => handleApprove(art.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>

                    <button
                      onClick={() => setRejectingArticleId(art.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-950 border border-rose-800 text-rose-300 hover:bg-rose-900 font-bold flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>

                {/* Details Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[11px] text-slate-400 font-mono">
                  <div>
                    <span className="text-slate-500 block text-[10px]">Source Attribution</span>
                    <span className="text-brand-400 font-semibold">{art.source_attribution || 'RSS Feed'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Word Count</span>
                    <span className="text-white font-semibold">{art.word_count || 0} Words</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Imported Date</span>
                    <span className="text-slate-300">{new Date(art.created_at).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Author Desk</span>
                    <span className="text-slate-300">{art.author_name || 'Palghar News Desk'}</span>
                  </div>
                </div>

                {/* Uncertainty Alert Warning */}
                {uncertainties.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-800/80 text-amber-200 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>AI identified {uncertainties.length} claim(s) requiring manual fact verification before approval.</span>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>

      {/* REJECT REASON MODAL */}
      {rejectingArticleId && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full space-y-4 text-xs">
            <h3 className="font-bold text-rose-300 text-base">Reject Article</h3>
            <p className="text-slate-300">Enter feedback or rejection reason for the author/AI pipeline.</p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Rejection reason..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white"
            />
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setRejectingArticleId(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold"
              >
                Confirm Rejection
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
