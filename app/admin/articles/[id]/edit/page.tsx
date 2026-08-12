'use client';

import React, { useEffect, useState, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import sanitizeHtml from 'sanitize-html';
import {
  ArrowLeft,
  Save,
  Send,
  Eye,
  Sparkles,
  History,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Clock,
  ExternalLink,
  Split,
  FileCode,
  ShieldCheck,
  RotateCcw,
  Bold,
  Italic,
  Underline,
  Heading1,
  Heading2,
  Heading3,
  List,
  Link as LinkIcon,
  Quote,
  Image as ImageIcon,
  Table as TableIcon,
  Minus,
  Code,
  XCircle,
} from 'lucide-react';
import {
  getArticleById,
  getCategories,
  getAuthors,
  getSources,
  saveArticle,
  approveArticle,
  rejectArticle,
  publishArticle,
  scheduleArticle,
  unpublishArticle,
  archiveArticle,
  generateUniqueSlug,
  getArticleVersions,
  restoreArticleVersion,
  logAuditAction,
  getPublishingSettings,
} from '@/lib/db/supabase';
import { Article, Category, Author, Source, ArticleStatus, ArticleVersion, PublishingSettings } from '@/lib/types';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

interface Props {
  params: Promise<{ id: string }>;
}

export default function ComprehensiveArticleEditorPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();

  // Reference & Data State
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [publishingSettings, setPublishingSettings] = useState<PublishingSettings | null>(null);
  const [versions, setVersions] = useState<ArticleVersion[]>([]);

  // Article State
  const [article, setArticle] = useState<Partial<Article>>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featured_image: '',
    image_alt_text: '',
    caption: '',
    category_id: '',
    author_id: '',
    source_attribution: '',
    status: 'PENDING_REVIEW',
    writing_mode: 'STANDARD',
    seo_title: '',
    meta_description: '',
    canonical_url: '',
    robots: 'index, follow',
    og_title: '',
    og_description: '',
    og_image: '',
    tags: [],
  });

  // Editor Tabs / Drawers
  const [activeTab, setActiveTab] = useState<'editor' | 'source' | 'ai' | 'compare' | 'versions' | 'seo' | 'timeline'>('editor');

  // Autosave & Versioning
  const [autosaveStatus, setAutosaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [isSavingManual, setIsSavingManual] = useState(false);

  // Modals & UI Flags
  const [showSlugConfirmModal, setShowSlugConfirmModal] = useState(false);
  const [pendingSlug, setPendingSlug] = useState('');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduledDateTime, setScheduledDateTime] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  // Review Checklist State
  const [checklist, setChecklist] = useState({
    headline: false,
    facts: false,
    attribution: true,
    image: false,
    category: false,
    tags: false,
    seo: false,
    content: false,
  });

  // HTML Editor Ref
  const editorRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    Promise.all([getCategories(), getAuthors(), getSources(), getPublishingSettings()]).then(
      ([cats, auts, srcs, settings]) => {
        setCategories(cats);
        setAuthors(auts);
        setSources(srcs);
        setPublishingSettings(settings);
      }
    );

    if (id && id !== 'new') {
      getArticleById(id).then((found) => {
        if (found) {
          setArticle(found);
          if (found.category_id) setChecklist((prev) => ({ ...prev, category: true }));
          if (found.featured_image) setChecklist((prev) => ({ ...prev, image: true }));
        }
      });
      getArticleVersions(id).then(setVersions);
    }
  }, [id]);

  // Debounced Client Autosave
  useEffect(() => {
    if (!article.title || id === 'new') return;

    const timer = setTimeout(async () => {
      setAutosaveStatus('saving');
      await saveArticle({ ...article, id }, false); // Do not create a heavy version on every keystroke
      setAutosaveStatus('saved');
      setLastSavedAt(new Date().toLocaleTimeString());
    }, 3000);

    return () => clearTimeout(timer);
  }, [article, id]);

  // Handle Slug Change Auto-Suggestion
  const handleTitleChange = async (newTitle: string) => {
    const suggestedSlug = await generateUniqueSlug(newTitle, article.id);
    setArticle((prev) => ({
      ...prev,
      title: newTitle,
      slug: prev.status === 'PUBLISHED' ? prev.slug : suggestedSlug,
      seo_title: prev.seo_title ? prev.seo_title : newTitle,
    }));
  };

  const handleSlugAttempt = async (desiredSlug: string) => {
    const safeSlug = await generateUniqueSlug(desiredSlug, article.id);

    if (article.status === 'PUBLISHED' && safeSlug !== article.slug) {
      setPendingSlug(safeSlug);
      setShowSlugConfirmModal(true);
    } else {
      setArticle((prev) => ({ ...prev, slug: safeSlug }));
    }
  };

  // Safe HTML Sanitization before state save
  const sanitizeContent = (rawHtml: string) => {
    return sanitizeHtml(rawHtml, {
      allowedTags: [
        'p', 'b', 'i', 'em', 'strong', 'u', 'h1', 'h2', 'h3', 'h4',
        'ul', 'ol', 'li', 'a', 'blockquote', 'img', 'table', 'thead',
        'tbody', 'tr', 'th', 'td', 'hr', 'iframe', 'span', 'div'
      ],
      allowedAttributes: {
        'a': ['href', 'title', 'target', 'rel'],
        'img': ['src', 'alt', 'title', 'width', 'height', 'class'],
        'iframe': ['src', 'width', 'height', 'frameborder', 'allowfullscreen'],
        '*': ['class', 'id', 'style']
      },
    });
  };

  // Rich Text Editor Helpers
  const insertFormatting = (tagStart: string, tagEnd = '') => {
    const textarea = editorRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = article.content || '';
    const selected = currentText.substring(start, end);
    const replacement = `${tagStart}${selected}${tagEnd}`;

    const newContent = currentText.substring(0, start) + replacement + currentText.substring(end);
    setArticle({ ...article, content: newContent });
  };

  // Explicit Save Function (Creates Version)
  const handleManualSave = async (statusOverride?: ArticleStatus) => {
    setIsSavingManual(true);
    const targetStatus = statusOverride || article.status || 'PENDING_REVIEW';
    const selectedCat = categories.find((c) => c.id === article.category_id);
    const selectedAuth = authors.find((a) => a.id === article.author_id);

    const sanitizedBody = sanitizeContent(article.content || '');

    const saved = await saveArticle(
      {
        ...article,
        id: id === 'new' ? undefined : id,
        content: sanitizedBody,
        status: targetStatus,
        category_name: selectedCat?.name || article.category_name,
        category_slug: selectedCat?.slug || article.category_slug,
        author_name: selectedAuth?.name || article.author_name,
      },
      true // Creates new ArticleVersion snapshot
    );

    if (id !== 'new') {
      const updatedVers = await getArticleVersions(saved.id);
      setVersions(updatedVers);
    }

    setIsSavingManual(false);
    setAutosaveStatus('saved');
    setLastSavedAt(new Date().toLocaleTimeString());
    alert(`Article saved as ${targetStatus}!`);

    if (id === 'new') {
      router.push(`/admin/articles/${saved.id}/edit`);
    }
  };

  // Workflow Handlers
  const handleApprove = async () => {
    if (id === 'new') return;
    const updated = await approveArticle(id);
    if (updated) {
      setArticle(updated);
      alert('Article APPROVED by News Desk!');
    }
  };

  const handleRejectSubmit = async () => {
    if (id === 'new') return;
    const updated = await rejectArticle(id, rejectionReason);
    if (updated) {
      setArticle(updated);
      setShowRejectModal(false);
      alert('Article REJECTED with feedback log.');
    }
  };

  const handlePublishNow = async () => {
    if (id === 'new') {
      await handleManualSave('PUBLISHED');
      return;
    }

    const res = await publishArticle(id, 'Admin Editor');
    if (res.success && res.article) {
      setArticle(res.article);
      alert('Article successfully PUBLISHED live!');
    } else {
      alert(`Publishing failed: ${res.error}`);
    }
  };

  const handleScheduleSubmit = async () => {
    if (!scheduledDateTime || id === 'new') return;
    const res = await scheduleArticle(id, scheduledDateTime);
    if (res.success) {
      setArticle((prev) => ({ ...prev, status: 'SCHEDULED', scheduled_at: scheduledDateTime }));
      setShowScheduleModal(false);
      alert(`Article SCHEDULED for ${new Date(scheduledDateTime).toLocaleString()}`);
    } else {
      alert(res.error);
    }
  };

  const handleRestoreVersion = async (verId: string) => {
    if (!confirm('Restore this historical version? This will append a new version snapshot.')) return;
    const restored = await restoreArticleVersion(id, verId);
    if (restored) {
      setArticle(restored);
      const updatedVers = await getArticleVersions(id);
      setVersions(updatedVers);
      alert('Version restored successfully!');
    }
  };

  // AI Panel Action Helpers
  const useAIHeadline = () => {
    if (article.ai_headline) {
      setArticle({ ...article, title: article.ai_headline });
    }
  };

  const useAISummary = () => {
    if (article.ai_summary) {
      setArticle({ ...article, excerpt: article.ai_summary, meta_description: article.ai_summary });
    }
  };

  const insertAIContent = () => {
    if (article.ai_content) {
      setArticle({ ...article, content: article.ai_content });
    }
  };

  const sourceData = sources.find((s) => s.id === article.source_id);
  const uncertainties = Array.isArray(article.ai_uncertainties) ? article.ai_uncertainties : [];

  return (
    <div className="space-y-6 font-sans max-w-7xl mx-auto pb-16">
      {/* Top Workflow Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/admin/articles')}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-serif font-bold text-white max-w-md truncate">
                {article.title || 'Untitled Article Editor'}
              </h1>
              <Badge variant={article.status === 'PUBLISHED' ? 'success' : article.status === 'APPROVED' ? 'brand' : 'warning'}>
                {article.status}
              </Badge>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-3 mt-0.5">
              <span>Autosave: {autosaveStatus === 'saving' ? 'Saving...' : `Saved at ${lastSavedAt || 'just now'}`}</span>
              <span>•</span>
              <span>Words: {article.word_count || 0}</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => handleManualSave()}
            disabled={isSavingManual}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <Save className="w-4 h-4 text-slate-400" /> Save Version
          </button>

          {article.status === 'PENDING_REVIEW' && (
            <>
              <button
                onClick={handleApprove}
                className="px-3 py-2 rounded-xl bg-emerald-950 border border-emerald-800 hover:bg-emerald-900 text-emerald-300 text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Approve
              </button>
              <button
                onClick={() => setShowRejectModal(true)}
                className="px-3 py-2 rounded-xl bg-rose-950 border border-rose-800 hover:bg-rose-900 text-rose-300 text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Reject
              </button>
            </>
          )}

          <button
            onClick={() => setShowScheduleModal(true)}
            className="px-3 py-2 rounded-xl bg-amber-950 border border-amber-800 hover:bg-amber-900 text-amber-300 text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <Calendar className="w-4 h-4" /> Schedule
          </button>

          <button
            onClick={handlePublishNow}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-lg"
          >
            <Send className="w-4 h-4" /> Publish Now
          </button>
        </div>
      </div>

      {/* Uncertainty Safety Warning Banner */}
      {uncertainties.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-950/60 border border-amber-800 text-amber-200 text-xs flex items-start gap-3 shadow-lg">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-amber-300 text-sm">
              AI Safety Warning: {uncertainties.length} Claims Require Editorial Verification
            </h4>
            <ul className="list-disc list-inside mt-1 space-y-1 text-amber-200/90">
              {uncertainties.map((u, i) => (
                <li key={i}>{u}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('editor')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === 'editor' ? 'bg-brand-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          Editorial Editor
        </button>

        <button
          onClick={() => setActiveTab('source')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === 'source' ? 'bg-brand-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          Original Source Panel
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
            activeTab === 'ai' ? 'bg-brand-600 text-white shadow' : 'bg-slate-900 text-purple-400 hover:text-purple-300'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> AI Draft & Prompts
        </button>

        <button
          onClick={() => setActiveTab('compare')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
            activeTab === 'compare' ? 'bg-brand-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Split className="w-3.5 h-3.5" /> Original vs AI
        </button>

        <button
          onClick={() => setActiveTab('versions')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
            activeTab === 'versions' ? 'bg-brand-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <History className="w-3.5 h-3.5" /> Version History ({versions.length})
        </button>

        <button
          onClick={() => setActiveTab('seo')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
            activeTab === 'seo' ? 'bg-brand-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <FileCode className="w-3.5 h-3.5" /> SEO Panel
        </button>
      </div>

      {/* TAB 1: MAIN EDITORIAL EDITOR */}
      {activeTab === 'editor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <Card className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Article Headline Title
                </label>
                <input
                  type="text"
                  value={article.title || ''}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter final editorial headline..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-white font-serif font-bold text-xl focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                  URL Slug (URL-Safe Protection)
                </label>
                <input
                  type="text"
                  value={article.slug || ''}
                  onChange={(e) => handleSlugAttempt(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-brand-400 focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Article Excerpt / Lead Summary
                </label>
                <textarea
                  rows={3}
                  value={article.excerpt || ''}
                  onChange={(e) => setArticle({ ...article, excerpt: e.target.value })}
                  placeholder="2-sentence engaging lead excerpt..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:border-brand-500 focus:outline-none"
                />
              </div>

              {/* Rich Text Editor Block */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Article HTML Content Editor
                  </label>
                  <span className="text-[10px] text-slate-500">Sanitized HTML enforced</span>
                </div>

                {/* Editor Toolbar */}
                <div className="p-2 rounded-t-xl bg-slate-950 border border-b-0 border-slate-800 flex items-center gap-1 flex-wrap text-slate-300">
                  <button onClick={() => insertFormatting('<p>', '</p>')} className="p-1.5 rounded hover:bg-slate-800 text-xs font-bold">P</button>
                  <button onClick={() => insertFormatting('<h1>', '</h1>')} className="p-1.5 rounded hover:bg-slate-800"><Heading1 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => insertFormatting('<h2>', '</h2>')} className="p-1.5 rounded hover:bg-slate-800"><Heading2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => insertFormatting('<h3>', '</h3>')} className="p-1.5 rounded hover:bg-slate-800"><Heading3 className="w-3.5 h-3.5" /></button>
                  <div className="h-4 w-px bg-slate-800 mx-1" />
                  <button onClick={() => insertFormatting('<strong>', '</strong>')} className="p-1.5 rounded hover:bg-slate-800"><Bold className="w-3.5 h-3.5" /></button>
                  <button onClick={() => insertFormatting('<em>', '</em>')} className="p-1.5 rounded hover:bg-slate-800"><Italic className="w-3.5 h-3.5" /></button>
                  <button onClick={() => insertFormatting('<u>', '</u>')} className="p-1.5 rounded hover:bg-slate-800"><Underline className="w-3.5 h-3.5" /></button>
                  <div className="h-4 w-px bg-slate-800 mx-1" />
                  <button onClick={() => insertFormatting('<ul>\n  <li>', '</li>\n</ul>')} className="p-1.5 rounded hover:bg-slate-800"><List className="w-3.5 h-3.5" /></button>
                  <button onClick={() => insertFormatting('<a href="https://">', '</a>')} className="p-1.5 rounded hover:bg-slate-800"><LinkIcon className="w-3.5 h-3.5" /></button>
                  <button onClick={() => insertFormatting('<blockquote class="border-l-4 border-brand-500 pl-4 my-4 italic">', '</blockquote>')} className="p-1.5 rounded hover:bg-slate-800"><Quote className="w-3.5 h-3.5" /></button>
                  <button onClick={() => insertFormatting('<img src="https://" alt="Image caption" class="rounded-xl my-4" />')} className="p-1.5 rounded hover:bg-slate-800"><ImageIcon className="w-3.5 h-3.5" /></button>
                  <button onClick={() => insertFormatting('<table class="w-full border my-4"><tr><td>', '</td></tr></table>')} className="p-1.5 rounded hover:bg-slate-800"><TableIcon className="w-3.5 h-3.5" /></button>
                  <button onClick={() => insertFormatting('<hr className="my-6 border-slate-800" />')} className="p-1.5 rounded hover:bg-slate-800"><Minus className="w-3.5 h-3.5" /></button>
                </div>

                <textarea
                  ref={editorRef}
                  rows={16}
                  value={article.content || ''}
                  onChange={(e) => setArticle({ ...article, content: e.target.value })}
                  placeholder="Enter HTML or text..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-b-xl p-4 text-xs font-mono text-slate-200 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </Card>

            {/* Featured Media Section */}
            <Card className="p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
                Featured Media & Imagery
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-400 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={article.featured_image || ''}
                    onChange={(e) => setArticle({ ...article, featured_image: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-400 mb-1">Alt Text</label>
                  <input
                    type="text"
                    value={article.image_alt_text || ''}
                    onChange={(e) => setArticle({ ...article, image_alt_text: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Image Caption</label>
                <input
                  type="text"
                  value={article.caption || ''}
                  onChange={(e) => setArticle({ ...article, caption: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white"
                />
              </div>
            </Card>
          </div>

          {/* Sidebar Controls */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-5 space-y-4 text-xs">
              <h3 className="font-bold text-white border-b border-slate-800 pb-2">Publishing Metadata</h3>

              <div>
                <label className="block font-semibold text-slate-400 mb-1">Category</label>
                <select
                  value={article.category_id || ''}
                  onChange={(e) => setArticle({ ...article, category_id: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-400 mb-1">Assigned Author</label>
                <select
                  value={article.author_id || ''}
                  onChange={(e) => setArticle({ ...article, author_id: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                >
                  <option value="">Select Author</option>
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>{a.name} ({a.role})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-400 mb-1">Source Attribution Text</label>
                <input
                  type="text"
                  value={article.source_attribution || ''}
                  onChange={(e) => setArticle({ ...article, source_attribution: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-400 mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={article.tags?.join(', ') || ''}
                  onChange={(e) =>
                    setArticle({
                      ...article,
                      tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>
            </Card>

            {/* Informational Review Checklist */}
            <Card className="p-5 space-y-3 text-xs">
              <h3 className="font-bold text-white border-b border-slate-800 pb-2">Pre-Publishing Review Checklist</h3>
              <div className="space-y-2 text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist.headline || Boolean(article.title)}
                    onChange={(e) => setChecklist({ ...checklist, headline: e.target.checked })}
                    className="rounded bg-slate-950 border-slate-800 text-brand-500"
                  />
                  <span>Headline Reviewed</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist.facts}
                    onChange={(e) => setChecklist({ ...checklist, facts: e.target.checked })}
                    className="rounded bg-slate-950 border-slate-800 text-brand-500"
                  />
                  <span>Facts Verified</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist.attribution || Boolean(article.source_attribution)}
                    onChange={(e) => setChecklist({ ...checklist, attribution: e.target.checked })}
                    className="rounded bg-slate-950 border-slate-800 text-brand-500"
                  />
                  <span>Source Attribution Present</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist.image || Boolean(article.featured_image)}
                    onChange={(e) => setChecklist({ ...checklist, image: e.target.checked })}
                    className="rounded bg-slate-950 border-slate-800 text-brand-500"
                  />
                  <span>Featured Image Reviewed</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist.category || Boolean(article.category_id)}
                    onChange={(e) => setChecklist({ ...checklist, category: e.target.checked })}
                    className="rounded bg-slate-950 border-slate-800 text-brand-500"
                  />
                  <span>Category Selected</span>
                </label>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: ORIGINAL SOURCE PANEL */}
      {activeTab === 'source' && (
        <Card className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white">Immutable Original Source Details</h3>
              <p className="text-xs text-slate-400">Original RSS/Atom imported content is permanently preserved.</p>
            </div>
            {article.source_url && (
              <a
                href={article.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold flex items-center gap-2"
              >
                Open Original Source <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-2">
              <span className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">Source Name</span>
              <p className="text-white font-semibold">{sourceData?.name || article.source_attribution || 'RSS Feed'}</p>
            </div>
            <div className="space-y-2">
              <span className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">Original Title</span>
              <p className="text-white font-semibold">{article.original_title || article.title}</p>
            </div>
            <div className="space-y-2">
              <span className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">Original Published Date</span>
              <p className="text-slate-300 font-mono">{article.original_pub_date || article.created_at}</p>
            </div>
            <div className="space-y-2">
              <span className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">Original Author</span>
              <p className="text-slate-300">{article.original_author || 'Feed Author'}</p>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-4 text-xs">
            <span className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">Original Raw Content</span>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono whitespace-pre-wrap max-h-96 overflow-y-auto">
              {article.original_content || article.content}
            </div>
          </div>
        </Card>
      )}

      {/* TAB 3: AI DRAFT & PROMPTS PANEL */}
      {activeTab === 'ai' && (
        <Card className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-purple-300 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400" /> Preserved AI Draft & Extractions
              </h3>
              <p className="text-xs text-slate-400">Apply AI suggested fields selectively without overwriting final editorial content.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <Card className="p-4 bg-slate-950 space-y-2">
              <span className="font-bold text-purple-300">AI Suggested Headline</span>
              <p className="text-slate-200 font-serif">{article.ai_headline || article.title}</p>
              <button
                onClick={useAIHeadline}
                className="w-full py-1.5 rounded bg-purple-900/60 hover:bg-purple-800 text-purple-200 font-bold transition-colors mt-2"
              >
                Use AI Headline
              </button>
            </Card>

            <Card className="p-4 bg-slate-950 space-y-2">
              <span className="font-bold text-purple-300">AI Suggested Summary</span>
              <p className="text-slate-300">{article.ai_summary || article.excerpt}</p>
              <button
                onClick={useAISummary}
                className="w-full py-1.5 rounded bg-purple-900/60 hover:bg-purple-800 text-purple-200 font-bold transition-colors mt-2"
              >
                Use AI Summary
              </button>
            </Card>

            <Card className="p-4 bg-slate-950 space-y-2">
              <span className="font-bold text-purple-300">AI Suggested Body</span>
              <p className="text-slate-400 line-clamp-3 font-mono">{article.ai_content || article.content}</p>
              <button
                onClick={insertAIContent}
                className="w-full py-1.5 rounded bg-purple-900/60 hover:bg-purple-800 text-purple-200 font-bold transition-colors mt-2"
              >
                Insert AI Content
              </button>
            </Card>
          </div>
        </Card>
      )}

      {/* TAB 4: ORIGINAL VS AI COMPARISON */}
      {activeTab === 'compare' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <Card className="p-5 space-y-4 border-slate-700">
            <h3 className="font-bold text-slate-300 border-b border-slate-800 pb-2 uppercase tracking-wider">
              Original Source Content
            </h3>
            <div>
              <span className="text-slate-500 font-bold">Original Title:</span>
              <h4 className="text-white font-serif font-bold mt-1 text-sm">{article.original_title || article.title}</h4>
            </div>
            <div>
              <span className="text-slate-500 font-bold">Original Content:</span>
              <div className="p-3 rounded-lg bg-slate-950 text-slate-300 font-mono mt-1 max-h-96 overflow-y-auto">
                {article.original_content || article.content}
              </div>
            </div>
          </Card>

          <Card className="p-5 space-y-4 border-purple-900/50">
            <h3 className="font-bold text-purple-300 border-b border-slate-800 pb-2 uppercase tracking-wider">
              AI Drafted Content
            </h3>
            <div>
              <span className="text-purple-400 font-bold">AI Headline:</span>
              <h4 className="text-white font-serif font-bold mt-1 text-sm">{article.ai_headline || article.title}</h4>
            </div>
            <div>
              <span className="text-purple-400 font-bold">AI Rewritten Body:</span>
              <div className="p-3 rounded-lg bg-slate-950 text-slate-300 font-mono mt-1 max-h-96 overflow-y-auto">
                {article.ai_content || article.content}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 5: VERSION HISTORY */}
      {activeTab === 'versions' && (
        <Card className="p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-white text-sm">Article Version History Timeline</h3>
            <span className="text-slate-400">Total Snapshots: {versions.length}</span>
          </div>

          <div className="space-y-3">
            {versions.map((ver) => (
              <div
                key={ver.id}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-brand-950 border border-brand-800 text-brand-300 font-bold">
                      Version #{ver.version_number}
                    </span>
                    <span className="text-white font-semibold">{ver.title}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-3 font-mono">
                    <span>By: {ver.created_by}</span>
                    <span>•</span>
                    <span>Source: {ver.source_type}</span>
                    <span>•</span>
                    <span>{new Date(ver.created_at).toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleRestoreVersion(ver.id)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-brand-400" /> Restore Version
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* TAB 6: SEO & METADATA PANEL */}
      {activeTab === 'seo' && (
        <Card className="p-6 space-y-5 text-xs">
          <h3 className="font-bold text-white text-sm uppercase tracking-wider border-b border-slate-800 pb-2">
            SEO, OpenGraph, & Google News Optimization
          </h3>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-400">SEO Meta Title</label>
                <span className="text-slate-500 font-mono">{article.seo_title?.length || 0} / 60 chars</span>
              </div>
              <input
                type="text"
                value={article.seo_title || ''}
                onChange={(e) => setArticle({ ...article, seo_title: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-400">Meta Description</label>
                <span className="text-slate-500 font-mono">{article.meta_description?.length || 0} / 160 chars</span>
              </div>
              <textarea
                rows={3}
                value={article.meta_description || ''}
                onChange={(e) => setArticle({ ...article, meta_description: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-400 mb-1">Canonical URL</label>
                <input
                  type="text"
                  value={article.canonical_url || ''}
                  onChange={(e) => setArticle({ ...article, canonical_url: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-400 mb-1">Robots Meta Tag</label>
                <select
                  value={article.robots || 'index, follow'}
                  onChange={(e) => setArticle({ ...article, robots: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                >
                  <option value="index, follow">index, follow</option>
                  <option value="noindex, follow">noindex, follow</option>
                  <option value="noindex, nofollow">noindex, nofollow</option>
                </select>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* SCHEDULE MODAL */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full space-y-4 text-xs">
            <h3 className="font-bold text-white text-base">Schedule Article Publishing</h3>
            <p className="text-slate-400">Select the date, time, and timezone for automated release.</p>
            <input
              type="datetime-local"
              value={scheduledDateTime}
              onChange={(e) => setScheduledDateTime(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white"
            />
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleScheduleSubmit}
                className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold"
              >
                Confirm Schedule
              </button>
            </div>
          </Card>
        </div>
      )}

      {/* REJECT MODAL */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full space-y-4 text-xs">
            <h3 className="font-bold text-rose-300 text-base">Reject Article Feedback</h3>
            <p className="text-slate-400">Provide rejection reason for the author/editor team.</p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Reason for rejection..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white"
            />
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectSubmit}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold"
              >
                Confirm Reject
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
