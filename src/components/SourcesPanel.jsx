import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Globe,
  KeyRound,
  Save,
  Share2,
} from 'lucide-react';

export default function SourcesPanel({ status, socialLinks, onSavedIntegrations }) {
  const [configured, setConfigured] = useState({});
  const [form, setForm] = useState({
    SERPER_API_KEY: '',
    TAVILY_API_KEY: '',
    GOOGLE_CSE_API_KEY: '',
    GOOGLE_CSE_CX: '',
    META_GRAPH_ACCESS_TOKEN: '',
    META_FB_PAGE_IDS: '',
    META_IG_BUSINESS_ID: '',
    META_IG_USERNAMES: '',
    APIFY_API_TOKEN: '',
  });
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    fetch('/api/integrations')
      .then((r) => r.json())
      .then((d) => setConfigured(d.configured || {}))
      .catch(() => {});
  }, [status?.refreshCount]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage('');
    try {
      const payload = {};
      for (const [k, v] of Object.entries(form)) {
        if (v.trim()) payload[k] = v.trim();
      }
      const res = await fetch('/api/integrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to save keys');
      const data = await res.json();
      setSaveMessage('API keys saved locally to .env and live sync triggered!');
      setForm((prev) => Object.fromEntries(Object.keys(prev).map((k) => [k, ''])));
      onSavedIntegrations?.(data.status);
    } catch (err) {
      setSaveMessage(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const logs = status?.sourceLogs || [];

  const inputClass =
    'w-full rounded-xl border border-yellow-300 bg-white px-3 py-2 text-xs text-[#271c02] placeholder:text-yellow-700/50 focus:border-amber-500 focus:outline-none dark:border-yellow-400/20 dark:bg-[#130f03] dark:text-yellow-50 dark:placeholder:text-yellow-300/40';

  return (
    <div className="space-y-6">
      {/* Live Source Telemetry */}
      <div className="rounded-3xl border border-yellow-300/80 bg-[#fffef2]/95 p-5 shadow-sm backdrop-blur-md dark:border-yellow-400/20 dark:bg-[#1c1604]/90">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-amber-600 dark:text-yellow-300" />
            <h2 className="text-base font-bold text-[#271c02] dark:text-yellow-50">
              1-Minute Live Robotics Scraper &amp; API Telemetry
            </h2>
          </div>
          <span className="text-xs text-yellow-900/75 dark:text-yellow-200/70">
            Total cycles:{' '}
            <strong className="text-[#271c02] dark:text-yellow-50">{status?.refreshCount || 0}</strong>{' '}
            • Last new items:{' '}
            <strong className="text-amber-700 dark:text-yellow-300">
              +{status?.lastNewCount || 0}
            </strong>
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {logs.map((src) => (
            <div
              key={src.id}
              className="rounded-2xl border border-yellow-200 bg-yellow-50/75 p-3.5 text-xs dark:border-yellow-400/15 dark:bg-[#130f03]/85"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-[#271c02] dark:text-yellow-50">{src.name}</div>
                  <div className="mt-0.5 text-[11px] text-yellow-800/65 dark:text-yellow-200/55">
                    {src.type}
                  </div>
                </div>
                {src.status === 'ok' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-yellow-300/70 px-2 py-0.5 text-[10px] font-bold text-yellow-950 dark:bg-yellow-400/20 dark:text-yellow-200">
                    <CheckCircle2 className="h-3 w-3" /> OK ({src.count})
                  </span>
                )}
                {src.status === 'error' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/60 px-2 py-0.5 text-[10px] font-bold text-amber-950 dark:bg-amber-500/20 dark:text-amber-300">
                    <AlertCircle className="h-3 w-3" /> Error
                  </span>
                )}
                {src.status === 'unconfigured' && (
                  <span className="rounded-full bg-yellow-200 px-2 py-0.5 text-[10px] font-semibold text-yellow-900 dark:bg-yellow-500/15 dark:text-yellow-300">
                    Token Needed
                  </span>
                )}
              </div>
              {src.error && (
                <p className="mt-2 text-[11px] text-amber-800 dark:text-amber-300">{src.error}</p>
              )}
              {src.note && (
                <p className="mt-2 text-[11px] text-yellow-900/75 dark:text-yellow-200/70">
                  {src.note}
                </p>
              )}
              {src.latencyMs != null && (
                <p className="mt-2 text-[10px] text-yellow-800/55 dark:text-yellow-200/45">
                  Latency: {src.latencyMs}ms
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Direct Instagram & Facebook Discovery Links */}
      <div className="rounded-3xl border border-yellow-300/80 bg-[#fffef2]/95 p-5 shadow-sm backdrop-blur-md dark:border-yellow-400/20 dark:bg-[#1c1604]/90">
        <div className="flex items-center gap-2">
          <Share2 className="h-5 w-5 text-amber-600 dark:text-yellow-300" />
          <h2 className="text-base font-bold text-[#271c02] dark:text-yellow-50">
            Instagram &amp; Facebook Robotics Discovery Channels
          </h2>
        </div>
        <p className="mt-1 text-xs text-yellow-900/75 dark:text-yellow-200/70">
          Meta blocks unauthenticated scraping behind login walls. Use these one-tap discovery feeds
          or connect your Meta Graph API / Apify token below to auto-pull posts every minute.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {socialLinks.map((item) => (
            <a
              key={item.label}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-yellow-200 bg-yellow-50/70 p-3.5 transition hover:border-yellow-500 dark:border-yellow-400/15 dark:bg-[#130f03]/85 dark:hover:border-yellow-400/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-yellow-300/70 px-2 py-0.5 text-[10px] font-bold text-yellow-950 dark:bg-yellow-400/20 dark:text-yellow-200">
                    {item.platform}
                  </span>
                  <span className="text-[10px] uppercase text-yellow-800/65 dark:text-yellow-200/55">
                    {item.region}
                  </span>
                </div>
                <div className="mt-2 text-sm font-semibold text-[#271c02] group-hover:text-amber-700 dark:text-yellow-50 dark:group-hover:text-yellow-300">
                  {item.label}
                </div>
                <p className="mt-1 text-xs text-yellow-900/75 dark:text-yellow-200/70">
                  {item.description}
                </p>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-yellow-300">
                Open Live Feed <ExternalLink className="h-3 w-3" />
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* API Keys Integration Form */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-yellow-300/80 bg-[#fffef2]/95 p-5 shadow-sm backdrop-blur-md dark:border-yellow-400/20 dark:bg-[#1c1604]/90"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-amber-600 dark:text-yellow-300" />
          <h2 className="text-base font-bold text-[#271c02] dark:text-yellow-50">
            Connect Broad Web Search &amp; Social APIs (Optional)
          </h2>
        </div>
        <p className="mt-1 text-xs text-yellow-900/75 dark:text-yellow-200/70">
          Keys are saved only to your local <code className="font-semibold">.env</code> file on this
          server and polled every 60 seconds.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-medium text-yellow-950 dark:text-yellow-100">
              <span>Serper API Key (Google Web Search)</span>
              {configured.SERPER_API_KEY && (
                <span className="text-[10px] font-bold text-amber-700 dark:text-yellow-300">
                  ● Configured
                </span>
              )}
            </label>
            <input
              type="password"
              value={form.SERPER_API_KEY}
              onChange={(e) => setForm({ ...form, SERPER_API_KEY: e.target.value })}
              placeholder="Paste SERPER_API_KEY..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-medium text-yellow-950 dark:text-yellow-100">
              <span>Tavily API Key (Web Search)</span>
              {configured.TAVILY_API_KEY && (
                <span className="text-[10px] font-bold text-amber-700 dark:text-yellow-300">
                  ● Configured
                </span>
              )}
            </label>
            <input
              type="password"
              value={form.TAVILY_API_KEY}
              onChange={(e) => setForm({ ...form, TAVILY_API_KEY: e.target.value })}
              placeholder="Paste TAVILY_API_KEY..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-medium text-yellow-950 dark:text-yellow-100">
              <span>Meta Graph Access Token (FB &amp; IG)</span>
              {configured.META_GRAPH_ACCESS_TOKEN && (
                <span className="text-[10px] font-bold text-amber-700 dark:text-yellow-300">
                  ● Configured
                </span>
              )}
            </label>
            <input
              type="password"
              value={form.META_GRAPH_ACCESS_TOKEN}
              onChange={(e) => setForm({ ...form, META_GRAPH_ACCESS_TOKEN: e.target.value })}
              placeholder="Paste META_GRAPH_ACCESS_TOKEN..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-medium text-yellow-950 dark:text-yellow-100">
              <span>Apify API Token (IG/FB Hashtag Scraper)</span>
              {configured.APIFY_API_TOKEN && (
                <span className="text-[10px] font-bold text-amber-700 dark:text-yellow-300">
                  ● Configured
                </span>
              )}
            </label>
            <input
              type="password"
              value={form.APIFY_API_TOKEN}
              onChange={(e) => setForm({ ...form, APIFY_API_TOKEN: e.target.value })}
              placeholder="Paste APIFY_API_TOKEN..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-yellow-950 dark:text-yellow-100">
              Facebook Page IDs (comma-separated)
            </label>
            <input
              type="text"
              value={form.META_FB_PAGE_IDS}
              onChange={(e) => setForm({ ...form, META_FB_PAGE_IDS: e.target.value })}
              placeholder="e.g. keralastartupmission, techfest.iitb"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-yellow-950 dark:text-yellow-100">
              Instagram Usernames (for Meta Business Discovery)
            </label>
            <input
              type="text"
              value={form.META_IG_USERNAMES}
              onChange={(e) => setForm({ ...form, META_IG_USERNAMES: e.target.value })}
              placeholder="e.g. tathva_nitc, techfest_iitb"
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs text-yellow-900/75 dark:text-yellow-200/70">
            <Globe className="h-3.5 w-3.5" />
            <span>
              Public RSS, Unstop, Devpost &amp; KSUM robotics scrapers already run automatically.
            </span>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-400 px-4 py-2 text-xs font-bold text-yellow-950 shadow-md shadow-yellow-500/20 hover:brightness-105 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving & Syncing…' : 'Save API Hooks & Sync Now'}
          </button>
        </div>

        {saveMessage && (
          <p className="mt-3 text-xs font-semibold text-amber-700 dark:text-yellow-300">
            {saveMessage}
          </p>
        )}
      </form>
    </div>
  );
}
