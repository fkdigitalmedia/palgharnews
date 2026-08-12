'use client';

import React, { useEffect, useState } from 'react';
import { CornerUpRight, Plus, ShieldCheck, CheckCircle2, Save, X, AlertTriangle } from 'lucide-react';
import { getRedirectRules, saveRedirectRule } from '@/lib/db/growthStore';
import { RedirectRule } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function RedirectsPage() {
  const [redirects, setRedirects] = useState<RedirectRule[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingRule, setEditingRule] = useState<Partial<RedirectRule> | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getRedirectRules();
        setRedirects(data);
      } catch (err) {
        console.error('Failed to load redirect rules:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRule) return;
    setErrorMsg('');

    const res = await saveRedirectRule(editingRule);
    if (!res.success) {
      setErrorMsg(res.error || 'Failed to save redirect rule.');
      return;
    }

    if (res.rule) {
      setRedirects((prev) => [res.rule!, ...prev]);
    }
    setEditingRule(null);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading redirect manager...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CornerUpRight className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">HTTP Redirect Rule Engine</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 38: Manage 301/302 redirects with automatic loop and chain protection safeguards.
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingRule({
              old_path: '',
              new_path: '',
              status_code: 301,
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Redirect</span>
        </Button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Source Path (Old)</th>
                <th className="px-6 py-4">Target Path (New)</th>
                <th className="px-4 py-4">Status Code</th>
                <th className="px-4 py-4">Created By</th>
                <th className="px-6 py-4 text-right">Created Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {redirects.map((r) => (
                <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-rose-400">
                    {r.old_path}
                  </td>
                  <td className="px-6 py-4 font-bold text-emerald-400">
                    {r.new_path}
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                      HTTP {r.status_code}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-slate-400">
                    {r.created_by}
                  </td>
                  <td className="px-6 py-4 text-right text-slate-400 text-[11px]">
                    {new Date(r.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">Create Redirect Rule</h3>
              <button
                type="button"
                onClick={() => setEditingRule(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs font-mono flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-3 font-mono">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Old Request Path</label>
                <input
                  type="text"
                  value={editingRule.old_path || ''}
                  onChange={(e) => setEditingRule({ ...editingRule, old_path: e.target.value })}
                  placeholder="e.g. /news/old-headline-slug"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-rose-400 focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-300">New Target Path</label>
                <input
                  type="text"
                  value={editingRule.new_path || ''}
                  onChange={(e) => setEditingRule({ ...editingRule, new_path: e.target.value })}
                  placeholder="e.g. /news/new-headline-slug"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-300">HTTP Status Code</label>
                <select
                  value={editingRule.status_code || 301}
                  onChange={(e) => setEditingRule({ ...editingRule, status_code: parseInt(e.target.value, 10) })}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                >
                  <option value={301}>301 Permanent Redirect</option>
                  <option value={302}>302 Temporary Redirect</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingRule(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Redirect</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
