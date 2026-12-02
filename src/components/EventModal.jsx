import React from 'react';
import {
  Bookmark,
  Building2,
  Calendar,
  ExternalLink,
  Globe,
  MapPin,
  Search,
  Share2,
  Trophy,
  Users,
  X,
} from 'lucide-react';

export default function EventModal({ event, isSaved, onToggleSave, onClose }) {
  if (!event) return null;

  const qEncoded = encodeURIComponent(`${event.title} ${event.city || ''}`);
  const igTag = encodeURIComponent(
    (event.title || 'roboticsindia')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 24) || 'roboticsindia'
  );

  const handleShare = async () => {
    const shareData = {
      title: event.title,
      text: `${event.title} — ${event.city} (${event.dateLabel})`,
      url: event.registrationUrl,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled share
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${event.title} - ${event.registrationUrl}`);
      alert('Competition link copied to clipboard!');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-yellow-950/45 p-4 backdrop-blur-sm dark:bg-black/80"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-yellow-300 bg-[#fffef2] p-6 shadow-2xl dark:border-yellow-400/25 dark:bg-[#1b1504]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${
                event.region === 'kerala'
                  ? 'bg-yellow-400/50 text-yellow-950 ring-yellow-600/45 dark:bg-yellow-400/25 dark:text-yellow-200'
                  : 'bg-yellow-100 text-yellow-900 ring-yellow-400/45 dark:bg-amber-400/20 dark:text-amber-200'
              }`}
            >
              {event.region === 'kerala' ? 'Kerala Robotics' : 'All India Robotics'}
            </span>
            <span className="rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-900 dark:bg-[#2c2207] dark:text-yellow-200">
              {event.sourceName}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-yellow-700 hover:bg-yellow-100 hover:text-yellow-950 dark:text-yellow-300/70 dark:hover:bg-[#2e2407] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2 className="mt-4 text-xl font-extrabold text-[#271c02] dark:text-yellow-50 sm:text-2xl">
          {event.title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-yellow-950/80 dark:text-yellow-100/80">
          {event.summary}
        </p>

        {/* Detail Grid */}
        <div className="mt-6 grid gap-3 rounded-2xl border border-yellow-200 bg-yellow-50/90 p-4 dark:border-yellow-400/15 dark:bg-[#130f03]/90 sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-yellow-300" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-yellow-800/70 dark:text-yellow-300/60">
                Location
              </div>
              <div className="text-sm font-semibold text-[#271c02] dark:text-yellow-50">
                {event.city}
                {event.state && !String(event.city).includes(event.state) ? `, ${event.state}` : ''}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600 dark:text-yellow-300" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-yellow-800/70 dark:text-yellow-300/60">
                Dates / Schedule
              </div>
              <div className="text-sm font-semibold text-[#271c02] dark:text-yellow-50">
                {event.dateLabel}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-yellow-800/70 dark:text-yellow-300/60">
                Organizer
              </div>
              <div className="text-sm font-semibold text-[#271c02] dark:text-yellow-50">
                {event.organizer}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Users className="mt-0.5 h-4 w-4 shrink-0 text-yellow-700 dark:text-yellow-200" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-yellow-800/70 dark:text-yellow-300/60">
                Eligibility
              </div>
              <div className="text-sm font-semibold text-[#271c02] dark:text-yellow-50">
                {event.eligibility}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 sm:col-span-2">
            <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-amber-500 dark:text-yellow-300" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-yellow-800/70 dark:text-yellow-300/60">
                Prizes &amp; Recognition
              </div>
              <div className="text-sm font-semibold text-[#271c02] dark:text-yellow-50">
                {event.prizePool}
              </div>
            </div>
          </div>
        </div>

        {/* Tags */}
        {event.tags && event.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {event.tags.map((t) => (
              <span
                key={t}
                className="rounded-lg bg-yellow-100 px-2.5 py-1 text-xs font-semibold text-yellow-900 dark:bg-[#2c2207] dark:text-yellow-200"
              >
                #{t}
              </span>
            ))}
          </div>
        )}

        {/* Quick Search across Google / Facebook / Instagram */}
        <div className="mt-6 rounded-2xl border border-yellow-200 bg-yellow-50/75 p-3.5 dark:border-yellow-400/15 dark:bg-[#130f03]/75">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-yellow-900/80 dark:text-yellow-200/75">
            <Search className="h-3.5 w-3.5" />
            <span>Cross-check latest reels, posters &amp; updates across platforms:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://www.google.com/search?q=${qEncoded}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-yellow-300 bg-white px-3 py-1.5 text-xs font-semibold text-yellow-950 hover:bg-yellow-100 dark:border-yellow-400/20 dark:bg-[#2a2106] dark:text-yellow-100 dark:hover:bg-[#3a2d08]"
            >
              <Globe className="h-3.5 w-3.5 text-amber-600 dark:text-yellow-300" />
              Google Search
            </a>
            <a
              href={`https://www.instagram.com/explore/tags/${igTag}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-yellow-400 bg-yellow-200/70 px-3 py-1.5 text-xs font-semibold text-yellow-950 hover:bg-yellow-300/70 dark:border-yellow-400/30 dark:bg-yellow-400/15 dark:text-yellow-200"
            >
              Instagram Tag
            </a>
            <a
              href={`https://www.facebook.com/search/posts/?q=${qEncoded}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-200/70 px-3 py-1.5 text-xs font-semibold text-yellow-950 hover:bg-amber-300/70 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-200"
            >
              Facebook Posts
            </a>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-yellow-200 pt-4 dark:border-yellow-400/15">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(event.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                isSaved
                  ? 'border-yellow-500 bg-yellow-300/60 text-yellow-950 dark:bg-yellow-400/25 dark:text-yellow-200'
                  : 'border-yellow-300 bg-white text-yellow-950 hover:bg-yellow-100 dark:border-yellow-400/20 dark:bg-[#2a2106] dark:text-yellow-100'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-yellow-300 bg-white px-3.5 py-2 text-xs font-semibold text-yellow-950 hover:bg-yellow-100 dark:border-yellow-400/20 dark:bg-[#2a2106] dark:text-yellow-100"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
          </div>

          <a
            href={event.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 px-5 py-2.5 text-xs font-bold text-yellow-950 shadow-lg shadow-yellow-500/25 hover:brightness-105"
          >
            <span>Open Official Registration / Source</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
