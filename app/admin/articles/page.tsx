'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  Search,
  Filter,
  Eye,
  ChevronLeft,
  ChevronRight,
  Edit,
  Sparkles,
  CheckCircle2,
  Calendar,
  Send,
  Archive,
  Trash2,
  XCircle,
  Clock,
  Layers,
  UserCheck,
  Tag as TagIcon,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  getPaginatedArticlesAdmin,
  getSources,
  getCategories,
  getAuthors,
  approveArticle,
  publishArticle,
  unpublishArticle,
  archiveArticle,
  softDeleteArticle,
  bulkArticleAction,
} from '@/lib/db/supabase';
import { Article, Source, Category, Author, ArticleStatus } from '@/lib/types';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export default function ArticlesManagementPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [authorFilter, setAuthorFilter] = useState('ALL');
  const [duplicateFilter, setDuplicateFilter] = useState('ALL');
  const [aiStatusFilter, setAiStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'recently_updated' | 'recently_imported' | 'scheduled' | 'most_viewed'>('newest');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  // Bulk Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState('');
  const [bulkPayloadValue, setBulkPayloadValue] = useState('');

  const fetchArticles = async () => {
    setLoading(true);
    const result = await getPaginatedArticlesAdmin({
      search: searchQuery,
      status: statusFilter,
      source_id: sourceFilter,
      category_id: categoryFilter,
      author_id: authorFilter,
      duplicate_status: duplicateFilter,
      ai_status: aiStatusFilter,
      sort_by: sortBy,
      page: currentPage,
      page_size: pageSize,
    });

    setArticles(result.articles);
    setTotalPages(result.totalPages);
    setTotalCount(result.totalCount);
    setLoading(false);
  };

  useEffect(() => {
    Promise.all([getSources(), getCategories(), getAuthors()]).then(([srcs, cats, auts]) => {
      setSources(srcs);
      setCategories(cats);
      setAuthors(auts);
    });
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [
    searchQuery,
    statusFilter,
    sourceFilter,
    categoryFilter,
    authorFilter,
    duplicateFilter,
    aiStatusFilter,
    sortBy,
    currentPage,
  ]);

  const toggleSelectAll = () => {
    if (selectedIds.length === articles.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(articles.map((a) => a.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSingleAction = async (action: string, article: Article) => {
    if (action === 'approve') {
      await approveArticle(article.id);
    } else if (action === 'publish') {
      const res = await publishArticle(article.id);
      if (!res.success) alert(res.error);
    } else if (action === 'unpublish') {
      await unpublishArticle(article.id);
    } else if (action === 'archive') {
      if (confirm(`Archive article "${article.title}"?`)) {
        await archiveArticle(article.id);
      }
    } else if (action === 'delete') {
      if (confirm(`Soft delete article "${article.title}"? History will be preserved.`)) {
        await softDeleteArticle(article.id);
      }
    }
    fetchArticles();
  };

  const handleExecuteBulk = async () => {
    if (!bulkAction || selectedIds.length === 0) return;

    if (bulkAction === 'ARCHIVE' || bulkAction === 'REJECT') {
      if (!confirm(`Are you sure you want to ${bulkAction.toLowerCase()} ${selectedIds.length} article(s)?`)) {
        return;
      }
    }

    let payload: any = {};
    if (bulkAction === 'ASSIGN_CATEGORY') payload = { category_id: bulkPayloadValue };
    if (bulkAction === 'ASSIGN_AUTHOR') payload = { author_id: bulkPayloadValue };
    if (bulkAction === 'ADD_TAG' || bulkAction === 'REMOVE_TAG') payload = { tag: bulkPayloadValue };

    await bulkArticleAction(bulkAction as any, selectedIds, payload);
    setSelectedIds([]);
    setBulkAction('');
    setBulkPayloadValue('');
    fetchArticles();
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-brand-400" /> Article Publishing & Editorial Management
          </h1>
          <p className="text-xs text-slate-400">
            Complete management control over raw feeds, AI drafts, review queue, versions, and published news.
          </p>
        </div>

        <Link
          href="/admin/articles/new/edit"
          className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-bold transition-all shadow-lg flex items-center gap-2"
        >
          + Create New Article
        </Link>
      </div>

      {/* Advanced Filter Bar */}
      <Card className="p-4 space-y-4">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 text-xs">
          <div className="relative w-full lg:w-72">
            <input
              type="text"
              placeholder="Search title, slug, or URL..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-3 pr-8 text-white focus:border-brand-500 focus:outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5" />
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="IMPORTED">IMPORTED</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="AI_DRAFT">AI_DRAFT</option>
              <option value="PENDING_REVIEW">PENDING_REVIEW</option>
              <option value="APPROVED">APPROVED</option>
              <option value="SCHEDULED">SCHEDULED</option>
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>

            <select
              value={sourceFilter}
              onChange={(e) => { setSourceFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
            >
              <option value="ALL">All Sources</option>
              {sources.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <select
              value={authorFilter}
              onChange={(e) => { setAuthorFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
            >
              <option value="ALL">All Authors</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>

            <select
              value={duplicateFilter}
              onChange={(e) => { setDuplicateFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
            >
              <option value="ALL">Duplicate: All</option>
              <option value="UNIQUE">UNIQUE</option>
              <option value="POSSIBLE_DUPLICATE">POSSIBLE_DUPLICATE</option>
              <option value="DUPLICATE">DUPLICATE</option>
            </select>

            <select
              value={aiStatusFilter}
              onChange={(e) => { setAiStatusFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
            >
              <option value="ALL">AI State: All</option>
              <option value="HAS_AI">Has AI Draft</option>
              <option value="NO_AI">No AI Draft</option>
            </select>

            <select
              value={sortBy}
              onChange={(e: any) => { setSortBy(e.target.value); setCurrentPage(1); }}
              className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-brand-400 font-semibold"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="recently_updated">Recently Updated</option>
              <option value="recently_imported">Recently Imported</option>
              <option value="scheduled">Scheduled Date</option>
              <option value="most_viewed">Most Viewed</option>
            </select>
          </div>
        </div>

        {/* Bulk Action Controls */}
        {selectedIds.length > 0 && (
          <div className="p-3 rounded-xl bg-slate-950 border border-brand-500/40 flex items-center justify-between gap-4 text-xs">
            <span className="font-bold text-brand-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {selectedIds.length} Article(s) Selected
            </span>

            <div className="flex items-center gap-2">
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-white"
              >
                <option value="">Select Bulk Action</option>
                <option value="ARCHIVE">Bulk Archive</option>
                <option value="REJECT">Bulk Reject</option>
                <option value="ASSIGN_CATEGORY">Assign Category</option>
                <option value="ASSIGN_AUTHOR">Assign Author</option>
                <option value="ADD_TAG">Add Tag</option>
                <option value="REMOVE_TAG">Remove Tag</option>
              </select>

              {bulkAction === 'ASSIGN_CATEGORY' && (
                <select
                  value={bulkPayloadValue}
                  onChange={(e) => setBulkPayloadValue(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-white"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              )}

              {bulkAction === 'ASSIGN_AUTHOR' && (
                <select
                  value={bulkPayloadValue}
                  onChange={(e) => setBulkPayloadValue(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-white"
                >
                  <option value="">Select Author</option>
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              )}

              {(bulkAction === 'ADD_TAG' || bulkAction === 'REMOVE_TAG') && (
                <input
                  type="text"
                  placeholder="Tag name..."
                  value={bulkPayloadValue}
                  onChange={(e) => setBulkPayloadValue(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-white w-32"
                />
              )}

              <button
                onClick={handleExecuteBulk}
                className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-bold transition-colors"
              >
                Apply Bulk
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Production Articles Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-x-auto shadow-xl">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="p-3 text-center">
                <input
                  type="checkbox"
                  checked={articles.length > 0 && selectedIds.length === articles.length}
                  onChange={toggleSelectAll}
                  className="rounded border-slate-700 bg-slate-900 text-brand-500"
                />
              </th>
              <th className="p-3">Title</th>
              <th className="p-3">Source</th>
              <th className="p-3">Category</th>
              <th className="p-3">Status</th>
              <th className="p-3">Duplicate</th>
              <th className="p-3">Author</th>
              <th className="p-3">AI Status</th>
              <th className="p-3 text-right">Words</th>
              <th className="p-3">Dates</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {articles.map((art) => {
              const hasAI = Boolean(art.ai_headline || art.ai_content || art.status === 'AI_DRAFT');
              return (
                <tr key={art.id} className="hover:bg-slate-800/40">
                  <td className="p-3 text-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(art.id)}
                      onChange={() => toggleSelectOne(art.id)}
                      className="rounded border-slate-700 bg-slate-900 text-brand-500"
                    />
                  </td>
                  <td className="p-3 font-bold text-white max-w-xs truncate">
                    <Link href={`/admin/articles/${art.id}/edit`} className="hover:text-brand-400">
                      {art.title}
                    </Link>
                  </td>
                  <td className="p-3 text-brand-400 font-medium whitespace-nowrap">
                    {art.source_attribution || 'Feed'}
                  </td>
                  <td className="p-3 text-slate-300 font-medium whitespace-nowrap">
                    {art.category_name || 'Uncategorized'}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <Badge
                      variant={
                        art.status === 'PUBLISHED'
                          ? 'success'
                          : art.status === 'APPROVED'
                          ? 'brand'
                          : art.status === 'REJECTED'
                          ? 'danger'
                          : art.status === 'SCHEDULED'
                          ? 'warning'
                          : 'neutral'
                      }
                    >
                      {art.status}
                    </Badge>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <Badge variant={art.duplicate_status === 'UNIQUE' ? 'success' : 'warning'}>
                      {art.duplicate_status}
                    </Badge>
                  </td>
                  <td className="p-3 text-slate-300 whitespace-nowrap">
                    {art.author_name || 'News Desk'}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {hasAI ? (
                      <span className="px-2 py-0.5 rounded bg-purple-950/80 border border-purple-800 text-purple-300 text-[10px] font-semibold flex items-center gap-1 w-fit">
                        <Sparkles className="w-3 h-3 text-purple-400" /> AI Drafted
                      </span>
                    ) : (
                      <span className="text-slate-500 font-mono text-[10px]">Manual</span>
                    )}
                  </td>
                  <td className="p-3 text-right font-mono text-slate-400">
                    {art.word_count || 0}
                  </td>
                  <td className="p-3 text-[11px] text-slate-400 font-mono whitespace-nowrap space-y-0.5">
                    <div>Imp: {new Date(art.created_at).toLocaleDateString()}</div>
                    {art.published_at && (
                      <div className="text-emerald-400">Pub: {new Date(art.published_at).toLocaleDateString()}</div>
                    )}
                    {art.scheduled_at && (
                      <div className="text-amber-400">Sch: {new Date(art.scheduled_at).toLocaleDateString()}</div>
                    )}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap space-x-1">
                    <Link
                      href={`/admin/articles/${art.id}/preview`}
                      className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 inline-flex items-center"
                      title="Preview Article"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </Link>

                    <Link
                      href={`/admin/articles/${art.id}/edit`}
                      className="p-1.5 rounded bg-brand-900/60 hover:bg-brand-800 text-brand-300 inline-flex items-center"
                      title="Edit Article"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </Link>

                    {/* Conditional Status Actions */}
                    {art.status === 'PENDING_REVIEW' && (
                      <button
                        onClick={() => handleSingleAction('approve', art)}
                        className="p-1.5 rounded bg-emerald-950 border border-emerald-800 hover:bg-emerald-900 text-emerald-300 inline-flex items-center"
                        title="Approve Article"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {(art.status === 'APPROVED' || art.status === 'PENDING_REVIEW') && (
                      <button
                        onClick={() => handleSingleAction('publish', art)}
                        className="p-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center"
                        title="Publish Now"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {art.status === 'PUBLISHED' && (
                      <button
                        onClick={() => handleSingleAction('unpublish', art)}
                        className="p-1.5 rounded bg-amber-950 border border-amber-800 hover:bg-amber-900 text-amber-300 inline-flex items-center"
                        title="Unpublish"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {art.status !== 'ARCHIVED' && (
                      <button
                        onClick={() => handleSingleAction('archive', art)}
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 inline-flex items-center"
                        title="Archive"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => handleSingleAction('delete', art)}
                      className="p-1.5 rounded bg-rose-950/60 border border-rose-900 hover:bg-rose-900 text-rose-300 inline-flex items-center"
                      title="Soft Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Pagination Controls */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>
            Showing page {currentPage} of {totalPages} ({totalCount} items total)
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="p-1.5 rounded bg-slate-900 border border-slate-800 disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="p-1.5 rounded bg-slate-900 border border-slate-800 disabled:opacity-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
