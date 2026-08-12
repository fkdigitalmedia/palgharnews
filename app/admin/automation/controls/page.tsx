'use client';

import React, { useEffect, useState } from 'react';
import { Power, Save, CheckCircle2, ShieldAlert, AlertTriangle, DollarSign, Sliders } from 'lucide-react';
import { getAutomationSettings, updateAutomationSettings } from '@/lib/db/automationStore';
import { AutomationSettings } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function AutomationControlsPage() {
  const [settings, setSettings] = useState<AutomationSettings | null>(null);
  const [globalAutomationEnabled, setGlobalAutomationEnabled] = useState<boolean>(false);
  const [autoAiProcessing, setAutoAiProcessing] = useState<boolean>(false);
  const [autoPublish, setAutoPublish] = useState<boolean>(false);
  const [maxArticlesPerHour, setMaxArticlesPerHour] = useState<number>(5);
  const [maxArticlesPerDay, setMaxArticlesPerDay] = useState<number>(20);
  const [dailyAiBudget, setDailyAiBudget] = useState<number>(10.00);
  const [monthlyAiBudget, setMonthlyAiBudget] = useState<number>(100.00);

  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      const res = await getAutomationSettings();
      setSettings(res);
      setGlobalAutomationEnabled(res.global_automation_enabled);
      setAutoAiProcessing(res.auto_ai_processing);
      setAutoPublish(res.auto_publish);
      setMaxArticlesPerHour(res.max_articles_per_hour);
      setMaxArticlesPerDay(res.max_articles_per_day);
      setDailyAiBudget(res.daily_ai_budget);
      setMonthlyAiBudget(res.monthly_ai_budget);
    }
    loadData();
  }, []);

  if (!settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading automation controls...
      </div>
    );
  }

  const handleSave = async (toggleGlobal?: boolean) => {
    setSaving(true);
    setSuccessMsg('');
    const shouldEnableGlobal = toggleGlobal !== undefined ? toggleGlobal : globalAutomationEnabled;

    try {
      const updated = await updateAutomationSettings({
        global_automation_enabled: shouldEnableGlobal,
        auto_ai_processing: autoAiProcessing,
        auto_publish: autoPublish,
        max_articles_per_hour: Number(maxArticlesPerHour),
        max_articles_per_day: Number(maxArticlesPerDay),
        daily_ai_budget: Number(dailyAiBudget),
        monthly_ai_budget: Number(monthlyAiBudget),
      });

      setSettings(updated);
      setGlobalAutomationEnabled(updated.global_automation_enabled);
      setSuccessMsg('Automation controls & budget limits updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed to update automation controls:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      {/* Global Master Kill Switch Card (Section 43) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <span>Global Automation Kill Switch</span>
          </h2>
          <p className="text-xs text-slate-400">
            Instantly enable or disable all background automation rules, AI queueing, and distribution site-wide.
          </p>
        </div>

        <div className={`p-6 rounded-2xl border-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
          globalAutomationEnabled
            ? 'bg-amber-950/40 border-amber-800'
            : 'bg-slate-950 border-slate-800'
        }`}>
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Automation Engine Status
            </span>
            <div className="flex items-center gap-2">
              <span className={`text-2xl font-serif font-extrabold ${globalAutomationEnabled ? 'text-amber-400' : 'text-slate-400'}`}>
                {globalAutomationEnabled ? 'AUTOMATION IS ACTIVE' : 'AUTOMATION IS DISABLED (OFF BY DEFAULT)'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {globalAutomationEnabled
                ? 'Automated background tasks and rules are active.'
                : 'No automatic AI processing, automated publishing, or social posting will occur.'}
            </p>
          </div>

          <button
            onClick={() => handleSave(!globalAutomationEnabled)}
            disabled={saving}
            className={`px-6 py-3 rounded-2xl text-xs font-mono font-bold flex items-center gap-2 shadow-xl transition-all ${
              globalAutomationEnabled
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                : 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/30'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{globalAutomationEnabled ? 'KILL ALL AUTOMATION' : 'ENABLE AUTOMATION'}</span>
          </button>
        </div>
      </div>

      {/* Auto-Publish Warning & Toggles (Section 7) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-white">Automated Pipeline Switches</h2>
          <p className="text-xs text-slate-400">
            Configure pipeline stages. Automatic publishing requires explicit admin enablement.
          </p>
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={autoAiProcessing}
              onChange={(e) => setAutoAiProcessing(e.target.checked)}
              className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4"
            />
            <div>
              <span className="text-xs text-white font-bold block">Auto AI Processing (Section 5)</span>
              <span className="text-[11px] text-slate-400">Automatically queue imported news from trusted sources into AI draft pipeline</span>
            </div>
          </label>

          <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/80 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={autoPublish}
                onChange={(e) => {
                  if (e.target.checked) {
                    if (!confirm('WARNING: Enabling Automatic Publishing allows trusted articles to go live without human editorial review. Are you sure you want to proceed?')) {
                      return;
                    }
                  }
                  setAutoPublish(e.target.checked);
                }}
                className="rounded text-rose-600 focus:ring-rose-500 w-4 h-4"
              />
              <div>
                <span className="text-xs text-rose-300 font-bold block">Automatic Publishing (Section 7 - DANGEROUS)</span>
                <span className="text-[11px] text-rose-200/80">Allows trusted articles passing all Content Quality Gates to publish automatically.</span>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Safety & Cost Budget Limits (Section 8 & 44) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-emerald-400" />
            <span>Auto-Publish Safety & AI Budget Limits</span>
          </h2>
          <p className="text-xs text-slate-400">
            Prevent runaway publishing and control API token costs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Max Auto-Articles / Hour</label>
            <input
              type="number"
              min={1}
              max={20}
              value={maxArticlesPerHour}
              onChange={(e) => setMaxArticlesPerHour(parseInt(e.target.value, 10) || 1)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Max Auto-Articles / Day</label>
            <input
              type="number"
              min={1}
              max={100}
              value={maxArticlesPerDay}
              onChange={(e) => setMaxArticlesPerDay(parseInt(e.target.value, 10) || 1)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Daily AI Budget ($ USD)</label>
            <input
              type="number"
              step="0.5"
              min={1}
              max={500}
              value={dailyAiBudget}
              onChange={(e) => setDailyAiBudget(parseFloat(e.target.value) || 5.0)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Monthly AI Budget ($ USD)</label>
            <input
              type="number"
              step="5"
              min={10}
              max={5000}
              value={monthlyAiBudget}
              onChange={(e) => setMonthlyAiBudget(parseFloat(e.target.value) || 50.0)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          {successMsg ? (
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>{successMsg}</span>
            </div>
          ) : (
            <span className="text-xs text-slate-500 font-mono">Budget thresholds pause automatic AI processing if reached.</span>
          )}

          <Button onClick={() => handleSave()} disabled={saving} className="flex items-center gap-2 px-6">
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Controls & Budgets'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
