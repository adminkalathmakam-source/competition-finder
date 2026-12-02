import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Cpu,
  Download,
  Flower2,
  Globe2,
  MapPin,
  Radio,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import Navbar from './components/Navbar';
import SakuraPetals from './components/SakuraPetals';
import EventCard from './components/EventCard';
import EventModal from './components/EventModal';
import DownloadModal from './components/DownloadModal';
import SourcesPanel from './components/SourcesPanel';
import SubmitEventModal from './components/SubmitEventModal';

const KERALA_DISTRICT_OPTIONS = [
  { id: 'All Kerala', label: 'All Kerala', aliases: [] },
  { id: 'Thiruvananthapuram', label: 'Thiruvananthapuram', aliases: ['thiruvananthapuram', 'trivandrum', 'cet'] },
  { id: 'Kochi', label: 'Kochi / Ernakulam', aliases: ['kochi', 'cochin', 'ernakulam', 'cusat'] },
  { id: 'Kozhikode', label: 'Kozhikode', aliases: ['kozhikode', 'calicut', 'nit calicut', 'tathva'] },
  { id: 'Thrissur', label: 'Thrissur', aliases: ['thrissur', 'trichur', 'dyuthi', 'gec thrissur'] },
  { id: 'Palakkad', label: 'Palakkad', aliases: ['palakkad', 'petrichor', 'iit palakkad'] },
  { id: 'Kollam', label: 'Kollam', aliases: ['kollam', 'tkm', 'hestia'] },
  { id: 'Kannur', label: 'Kannur', aliases: ['kannur', 'gcek', 'xplore'] },
  { id: 'Kottayam', label: 'Kottayam', aliases: ['kottayam', 'saintgits'] },
];

const CATEGORIES = [
  { id: 'all', label: 'All Robotics' },
  { id: 'robowars', label: 'RoboWars & Combat' },
  { id: 'autonomous', label: 'Autonomous & Line Follower' },
  { id: 'drone', label: 'Drones & UAV' },
  { id: 'olympiad', label: 'Robotics Olympiads' },
  { id: 'robotics', label: 'General Robotics' },
];

export default function App() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState(null);
  const [socialLinks, setSocialLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Light / Dark Full Yellow Theme
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('yellow_radar_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('yellow_radar_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Navigation & Filters (default to Kerala-only view)
  const [activeTab, setActiveTab] = useState('kerala'); // 'kerala' | 'india' | 'saved' | 'sources'
  const [category, setCategory] = useState('all');
  const [keralaCity, setKeralaCity] = useState('All Kerala');
  const [searchQuery, setSearchQuery] = useState('');

  // Countdown to next 1-minute auto-update
  const [secondsLeft, setSecondsLeft] = useState(60);

  // Modals & PWA Install Prompt
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  // Saved Bookmarks
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('stem_radar_saved') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('stem_radar_saved', JSON.stringify(savedIds));
  }, [savedIds]);

  // Listen for browser PWA install prompt
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const fetchFeed = useCallback(async () => {
    try {
      const [evRes, socRes] = await Promise.all([
        fetch('/api/events', { cache: 'no-store' }),
        fetch('/api/social-links', { cache: 'no-store' }),
      ]);
      if (evRes.ok) {
        const data = await evRes.json();
        setEvents(data.events || []);
        setStatus(data.status || null);
      }
      if (socRes.ok) {
        const sData = await socRes.json();
        setSocialLinks(sData.links || []);
      }
    } catch (err) {
      console.error('Failed to load feed:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load + 1-minute live auto-polling
  useEffect(() => {
    fetchFeed();
    const poll = setInterval(() => {
      fetchFeed();
      setSecondsLeft(60);
    }, 60_000);

    const tick = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 60 : prev - 1));
    }, 1000);

    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, [fetchFeed]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetch('/api/refresh', { method: 'POST' });
      await fetchFeed();
      setSecondsLeft(60);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleTriggerPwaInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const keralaOnlyEvents = useMemo(
    () => events.filter((ev) => ev.region === 'kerala'),
    [events]
  );

  const indiaOnlyEvents = useMemo(
    () => events.filter((ev) => ev.region === 'india'),
    [events]
  );

  const keralaRobowarsCount = useMemo(
    () => keralaOnlyEvents.filter((ev) => ev.category === 'robowars').length,
    [keralaOnlyEvents]
  );

  const keralaAutonomousDroneCount = useMemo(
    () =>
      keralaOnlyEvents.filter((ev) => ev.category === 'autonomous' || ev.category === 'drone')
        .length,
    [keralaOnlyEvents]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const baseList =
      activeTab === 'kerala'
        ? keralaOnlyEvents
        : activeTab === 'saved'
          ? events.filter((ev) => savedIds.includes(ev.id))
          : indiaOnlyEvents;

    return baseList.filter((ev) => {
      if (activeTab === 'kerala' && keralaCity !== 'All Kerala') {
        const distCfg = KERALA_DISTRICT_OPTIONS.find((d) => d.id === keralaCity);
        const aliases = distCfg?.aliases || [keralaCity.toLowerCase()];
        const locHay = `${ev.city} ${ev.title} ${ev.summary} ${ev.organizer}`.toLowerCase();
        if (!aliases.some((a) => locHay.includes(a))) return false;
      }

      if (category !== 'all' && ev.category !== category) return false;

      if (q) {
        const hay = `${ev.title} ${ev.summary} ${ev.city} ${ev.state} ${ev.organizer} ${(ev.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, indiaOnlyEvents, keralaOnlyEvents, activeTab, keralaCity, category, searchQuery, savedIds]);

  const lastSyncFormatted = status?.lastRefreshAt
    ? new Date(status.lastRefreshAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : 'Syncing…';

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#fefce8] via-[#fef9c3] to-[#fef08a]/55 text-[#271c02] transition-colors duration-300 dark:from-[#120e02] dark:via-[#191403] dark:to-[#241b04] dark:text-yellow-50">
      <SakuraPetals />

      <div className="relative z-10">
        <Navbar
          secondsLeft={secondsLeft}
          isRefreshing={isRefreshing || Boolean(status?.isRefreshing)}
          onRefresh={handleManualRefresh}
          onOpenDownload={() => setDownloadOpen(true)}
          onOpenSubmit={() => setSubmitOpen(true)}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        />

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          {/* Golden Blossom Hero Banner */}
          <section className="relative overflow-hidden rounded-3xl border border-yellow-300/90 bg-gradient-to-br from-[#fffef5]/95 via-yellow-100/90 to-amber-200/80 p-6 shadow-xl shadow-yellow-500/15 backdrop-blur-md dark:border-yellow-400/25 dark:from-[#211a05]/95 dark:via-[#2a2106]/90 dark:to-[#382a07]/85 sm:p-8">
            <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-yellow-300/35 blur-3xl dark:bg-yellow-400/20" />
            <div className="pointer-events-none absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-amber-300/25 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-yellow-400/80 bg-yellow-200/75 px-3 py-1 text-xs font-bold text-yellow-950 dark:border-yellow-400/35 dark:bg-yellow-400/20 dark:text-yellow-200">
                  <Radio className="h-3.5 w-3.5 animate-pulse text-amber-700 dark:text-yellow-300" />
                  Auto-updating every 60s • Last sync: {lastSyncFormatted}
                </div>
                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#271c02] dark:text-yellow-50 sm:text-3xl">
                  {activeTab === 'kerala' ? (
                    <>
                      Upcoming Robotics Competitions in{' '}
                      <span className="text-amber-700 underline decoration-yellow-400 decoration-4 underline-offset-4 dark:text-yellow-300 dark:decoration-yellow-500/60">
                        Kerala
                      </span>
                    </>
                  ) : (
                    <>
                      Upcoming Robotics Competitions in{' '}
                      <span className="text-amber-700 underline decoration-yellow-400 decoration-4 underline-offset-4 dark:text-yellow-300 dark:decoration-yellow-500/60">
                        India &amp; Kerala
                      </span>
                    </>
                  )}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-yellow-950/80 dark:text-yellow-100/80">
                  {activeTab === 'kerala'
                    ? 'Kerala-only robotics competition feed across Thiruvananthapuram, Kochi, Kozhikode, Thrissur, Palakkad, Kollam, Kannur & Kottayam, auto-updating every 60 seconds.'
                    : 'Golden Yellow Blossom robotics tracker scanning RoboWars, autonomous bots, drone racing, Unstop, Devpost, Google News RSS, KSUM Kerala, and optional Web Search & Instagram/Facebook APIs every 60 seconds.'}
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  {activeTab !== 'kerala' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('kerala');
                        setKeralaCity('All Kerala');
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 px-4 py-2.5 text-xs font-bold text-yellow-950 shadow-lg shadow-yellow-500/25 ring-1 ring-yellow-600/30 transition hover:brightness-105"
                    >
                      <MapPin className="h-4 w-4" />
                      Explore Kerala Robotics ({keralaOnlyEvents.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDownloadOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-yellow-400/80 bg-[#fffef2] px-4 py-2.5 text-xs font-bold text-yellow-950 transition hover:bg-yellow-100 dark:border-yellow-400/30 dark:bg-[#2a2106] dark:text-yellow-100 dark:hover:bg-[#3a2d08]"
                  >
                    <Download className="h-4 w-4 text-amber-700 dark:text-yellow-300" />
                    Download Mobile / Desktop App
                  </button>
                </div>
              </div>

              {/* Live Stat Pills */}
              {activeTab === 'kerala' ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
                  <div className="rounded-2xl border border-yellow-400/80 bg-yellow-300/45 p-3.5 dark:border-yellow-400/35 dark:bg-yellow-400/15">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-yellow-950 dark:text-yellow-200">
                      <Flower2 className="h-3.5 w-3.5" />
                      Kerala Robotics
                    </div>
                    <div className="mt-1 text-2xl font-bold text-yellow-950 dark:text-yellow-200">
                      {keralaOnlyEvents.length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-yellow-300/80 bg-[#fffef4]/90 p-3.5 dark:border-yellow-400/20 dark:bg-[#171203]/85">
                    <div className="flex items-center gap-1.5 text-xs text-yellow-900/75 dark:text-yellow-200/70">
                      <MapPin className="h-3.5 w-3.5 text-amber-600 dark:text-yellow-300" />
                      Showing Now
                    </div>
                    <div className="mt-1 text-2xl font-bold text-[#271c02] dark:text-yellow-50">
                      {filteredEvents.length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-yellow-300/80 bg-[#fffef4]/90 p-3.5 dark:border-yellow-400/20 dark:bg-[#171203]/85">
                    <div className="flex items-center gap-1.5 text-xs text-yellow-900/75 dark:text-yellow-200/70">
                      <Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-yellow-300" />
                      Kerala RoboWars
                    </div>
                    <div className="mt-1 text-2xl font-bold text-[#271c02] dark:text-yellow-50">
                      {keralaRobowarsCount}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-yellow-300/80 bg-[#fffef4]/90 p-3.5 dark:border-yellow-400/20 dark:bg-[#171203]/85">
                    <div className="flex items-center gap-1.5 text-xs text-yellow-900/75 dark:text-yellow-200/70">
                      <Cpu className="h-3.5 w-3.5 text-amber-600 dark:text-yellow-300" />
                      Autonomous / UAV
                    </div>
                    <div className="mt-1 text-2xl font-bold text-[#271c02] dark:text-yellow-50">
                      {keralaAutonomousDroneCount}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
                  <div className="rounded-2xl border border-yellow-300/80 bg-[#fffef4]/90 p-3.5 dark:border-yellow-400/20 dark:bg-[#171203]/85">
                    <div className="flex items-center gap-1.5 text-xs text-yellow-900/75 dark:text-yellow-200/70">
                      <Globe2 className="h-3.5 w-3.5 text-amber-600 dark:text-yellow-300" />
                      India National
                    </div>
                    <div className="mt-1 text-2xl font-bold text-[#271c02] dark:text-yellow-50">
                      {indiaOnlyEvents.length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-yellow-400/80 bg-yellow-300/45 p-3.5 dark:border-yellow-400/35 dark:bg-yellow-400/15">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-yellow-950 dark:text-yellow-200">
                      <Flower2 className="h-3.5 w-3.5" />
                      Kerala Only
                    </div>
                    <div className="mt-1 text-2xl font-bold text-yellow-950 dark:text-yellow-200">
                      {keralaOnlyEvents.length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-yellow-300/80 bg-[#fffef4]/90 p-3.5 dark:border-yellow-400/20 dark:bg-[#171203]/85">
                    <div className="flex items-center gap-1.5 text-xs text-yellow-900/75 dark:text-yellow-200/70">
                      <Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-yellow-300" />
                      RoboWars / Combat
                    </div>
                    <div className="mt-1 text-2xl font-bold text-[#271c02] dark:text-yellow-50">
                      {status?.robowarsEvents ?? 0}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-yellow-300/80 bg-[#fffef4]/90 p-3.5 dark:border-yellow-400/20 dark:bg-[#171203]/85">
                    <div className="flex items-center gap-1.5 text-xs text-yellow-900/75 dark:text-yellow-200/70">
                      <Cpu className="h-3.5 w-3.5 text-amber-600 dark:text-yellow-300" />
                      Autonomous / UAV
                    </div>
                    <div className="mt-1 text-2xl font-bold text-[#271c02] dark:text-yellow-50">
                      {(status?.autonomousEvents ?? 0) + (status?.droneEvents ?? 0)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Primary View Switcher */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-yellow-300/80 pb-3 dark:border-yellow-400/20">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('kerala');
                  setKeralaCity('All Kerala');
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  activeTab === 'kerala'
                    ? 'bg-yellow-400 text-yellow-950 shadow-sm ring-1 ring-yellow-600/40 dark:bg-yellow-400/25 dark:text-yellow-100'
                    : 'text-yellow-950/75 hover:bg-yellow-200/70 dark:text-yellow-200/70 dark:hover:bg-[#2a2106]'
                }`}
              >
                <MapPin className="h-4 w-4" />
                Kerala Only ({keralaOnlyEvents.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('india')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  activeTab === 'india'
                    ? 'bg-yellow-400 text-yellow-950 shadow-sm ring-1 ring-yellow-600/40 dark:bg-yellow-400/25 dark:text-yellow-100'
                    : 'text-yellow-950/75 hover:bg-yellow-200/70 dark:text-yellow-200/70 dark:hover:bg-[#2a2106]'
                }`}
              >
                <Globe2 className="h-4 w-4" />
                India ({indiaOnlyEvents.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('saved')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  activeTab === 'saved'
                    ? 'bg-yellow-400 text-yellow-950 shadow-sm ring-1 ring-yellow-600/40 dark:bg-yellow-400/25 dark:text-yellow-100'
                    : 'text-yellow-950/75 hover:bg-yellow-200/70 dark:text-yellow-200/70 dark:hover:bg-[#2a2106]'
                }`}
              >
                <Bookmark className="h-4 w-4" />
                Saved ({savedIds.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('sources')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  activeTab === 'sources'
                    ? 'bg-yellow-400 text-yellow-950 shadow-sm ring-1 ring-yellow-600/40 dark:bg-yellow-400/25 dark:text-yellow-100'
                    : 'text-yellow-950/75 hover:bg-yellow-200/70 dark:text-yellow-200/70 dark:hover:bg-[#2a2106]'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                Sources, IG/FB &amp; APIs
              </button>
            </div>

            {activeTab !== 'sources' && (
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-600 dark:text-yellow-300" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search robowars, Kerala, IIT, drone..."
                  className="w-full rounded-xl border border-yellow-300 bg-[#fffef4] py-2 pl-9 pr-3 text-xs text-[#271c02] placeholder:text-yellow-700/60 focus:border-amber-500 focus:outline-none dark:border-yellow-400/25 dark:bg-[#1c1604] dark:text-yellow-50 dark:placeholder:text-yellow-300/45"
                />
              </div>
            )}
          </div>

          {/* Content */}
          {activeTab === 'sources' ? (
            <div className="mt-6">
              <SourcesPanel
                status={status}
                socialLinks={socialLinks}
                onSavedIntegrations={() => {
                  fetchFeed();
                  setSecondsLeft(60);
                }}
              />
            </div>
          ) : (
            <>
              {/* Category & Kerala District Filters */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        category === c.id
                          ? 'bg-gradient-to-r from-yellow-400 to-amber-400 text-yellow-950 shadow-sm shadow-yellow-500/25 ring-1 ring-yellow-600/30'
                          : 'border border-yellow-300 bg-[#fffef2] text-yellow-950 hover:border-yellow-500 dark:border-yellow-400/20 dark:bg-[#1c1604] dark:text-yellow-100'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                {activeTab === 'kerala' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {KERALA_DISTRICT_OPTIONS.map((dist) => (
                      <button
                        key={dist.id}
                        type="button"
                        onClick={() => setKeralaCity(dist.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          keralaCity === dist.id
                            ? 'bg-yellow-400 text-yellow-950 ring-1 ring-yellow-600/40 dark:bg-yellow-400/30 dark:text-yellow-100'
                            : 'bg-yellow-100/90 text-yellow-950/75 hover:bg-yellow-200 dark:bg-[#1c1604] dark:text-yellow-200/75 dark:hover:text-yellow-100'
                        }`}
                      >
                        {dist.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Active Kerala Scope Banner (Kerala-only, no India buttons) */}
              {activeTab === 'kerala' && (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-yellow-300/80 bg-yellow-200/50 px-4 py-2 text-xs font-medium text-yellow-950 dark:border-yellow-400/20 dark:bg-yellow-400/10 dark:text-yellow-200">
                  <span>
                    Kerala Spotlight: showing <strong>only Kerala</strong> robotics competitions
                    {keralaCity !== 'All Kerala' ? ` in ${keralaCity}` : ''} ({filteredEvents.length}{' '}
                    found)
                  </span>
                </div>
              )}

              {/* Event Grid */}
              {loading ? (
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div
                      key={n}
                      className="h-56 animate-pulse rounded-2xl border border-yellow-300/60 bg-yellow-100/60 dark:border-yellow-400/15 dark:bg-[#1c1604]/60"
                    />
                  ))}
                </div>
              ) : filteredEvents.length === 0 ? (
                <div className="mt-10 rounded-3xl border border-dashed border-yellow-400 bg-yellow-100/50 p-10 text-center dark:border-yellow-400/25 dark:bg-[#1c1604]/60">
                  <p className="text-sm font-semibold text-[#271c02] dark:text-yellow-50">
                    No matching robotics competitions found for these filters.
                  </p>
                  <p className="mt-1 text-xs text-yellow-900/75 dark:text-yellow-200/65">
                    Try switching to All Kerala / All Robotics, clearing search, or adding a competition link.
                  </p>
                </div>
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredEvents.map((ev) => (
                    <EventCard
                      key={ev.id}
                      event={ev}
                      isSaved={savedIds.includes(ev.id)}
                      onToggleSave={toggleSave}
                      onSelect={setSelectedEvent}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </main>

        {/* Modals */}
        <EventModal
          event={selectedEvent}
          isSaved={selectedEvent ? savedIds.includes(selectedEvent.id) : false}
          onToggleSave={toggleSave}
          onClose={() => setSelectedEvent(null)}
        />

        <DownloadModal
          isOpen={downloadOpen}
          onClose={() => setDownloadOpen(false)}
          canInstallPwa={Boolean(deferredPrompt)}
          isInstalled={isInstalled}
          onTriggerPwaInstall={handleTriggerPwaInstall}
        />

        <SubmitEventModal
          isOpen={submitOpen}
          onClose={() => setSubmitOpen(false)}
          onCreated={() => fetchFeed()}
        />
      </div>
    </div>
  );
}
