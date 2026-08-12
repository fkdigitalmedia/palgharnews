'use client';

import React, { useEffect, useState } from 'react';
import { Sliders, Plus, Edit2, Trash2, CheckCircle2, Save, X } from 'lucide-react';
import { getAutomationRules, saveAutomationRule } from '@/lib/db/automationStore';
import { AutomationRule } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function AutomationRulesPage() {
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingRule, setEditingRule] = useState<Partial<AutomationRule> | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getAutomationRules();
        setRules(data);
      } catch (err) {
        console.error('Failed to load automation rules:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleToggleEnable = async (rule: AutomationRule) => {
    const updated = await saveAutomationRule({
      ...rule,
      is_enabled: !rule.is_enabled,
    });
    setRules((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRule) return;
    try {
      const saved = await saveAutomationRule(editingRule);
      setRules((prev) => {
        const idx = prev.findIndex((r) => r.id === saved.id);
        if (idx !== -1) {
          const copy = [...prev];
          copy[idx] = saved;
          return copy;
        }
        return [...prev, saved];
      });
      setEditingRule(null);
    } catch (err) {
      console.error('Failed to save rule:', err);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading automation rule engine...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Top Bar */}
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Automation Rule Engine</h2>
          </div>
          <p className="text-xs text-slate-400">
            Define deterministic WHEN / THEN conditional logic rules for content routing.
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingRule({
              name: '',
              rule_type: 'PROCESSING',
              conditions: [{ field: 'duplicate_status', operator: 'equals', value: 'UNIQUE' }],
              actions: [{ action_type: 'queue_ai' }],
              is_enabled: true,
              priority: rules.length + 1,
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create Rule</span>
        </Button>
      </div>

      {/* Rules Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Rule Name</th>
                <th className="px-4 py-4">Type</th>
                <th className="px-4 py-4">Conditions (WHEN)</th>
                <th className="px-4 py-4">Actions (THEN)</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {rules.map((rule) => (
                <tr key={rule.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {rule.name}
                  </td>
                  <td className="px-4 py-4 font-bold text-emerald-400">
                    {rule.rule_type}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {rule.conditions?.map((c, i) => (
                      <div key={i} className="text-[11px]">
                        WHEN {c.field} {c.operator} &quot;{String(c.value)}&quot;
                      </div>
                    ))}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {rule.actions?.map((a, i) => (
                      <div key={i} className="text-[11px] text-sky-400 font-bold">
                        THEN {a.action_type}
                      </div>
                    ))}
                  </td>
                  <td className="px-4 py-4">
                    <button
                      onClick={() => handleToggleEnable(rule)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                        rule.is_enabled
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {rule.is_enabled ? 'ENABLED' : 'DISABLED'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setEditingRule(rule)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Create Rule Modal */}
      {editingRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-serif font-bold text-white">
                {editingRule.id ? 'Edit Automation Rule' : 'Create Automation Rule'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingRule(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-mono font-bold text-slate-300">Rule Name</label>
                <input
                  type="text"
                  value={editingRule.name || ''}
                  onChange={(e) => setEditingRule({ ...editingRule, name: e.target.value })}
                  placeholder="e.g. Auto-Process Trusted RSS Ingestion"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono font-bold text-slate-300">Condition (WHEN)</label>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-emerald-400">
                  WHEN duplicate_status equals UNIQUE AND source IS TRUSTED
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-mono font-bold text-slate-300">Action (THEN)</label>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-sky-400">
                  THEN queue_ai AND send_to_review
                </div>
              </div>

              <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingRule.is_enabled ?? true}
                  onChange={(e) => setEditingRule({ ...editingRule, is_enabled: e.target.checked })}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span className="text-white font-bold">Enable this Rule</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingRule(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs hover:bg-slate-700"
              >
                Cancel
              </button>

              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Rule</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
