import React from 'react';
import {
  Bookmark,
  Calendar,
  Cpu,
  ExternalLink,
  Flower2,
  MapPin,
  Sparkles,
  Trophy,
} from 'lucide-react';

const CATEGORY_META = {
  robowars: {
    label: 'RoboWars / Combat',
    icon: Trophy,
    pill: 'bg-amber-300/45 text-yellow-950 ring-amber-500/40 dark:bg-amber-400/20 dark:text-yellow-200 dark:ring-yellow-400/35',
  },
  autonomous: {
    label: 'Autonomous / Line',
    icon: Cpu,
    pill: 'bg-yellow-300/55 text-yellow-950 ring-yellow-500/45 dark:bg-yellow-400/20 dark:text-yellow-100 dark:ring-yellow-400/35',
  },
  drone: {
    label: 'Drones / UAV',
    icon: Sparkles,
    pill: 'bg-yellow-200/80 text-yellow-950 ring-yellow-500/45 dark:bg-yellow-500/20 dark:text-yellow-200 dark:ring-yellow-400/35',
  },
  olympiad: {
    label: 'Robotics Olympiad',
    icon: Flower2,
    pill: 'bg-amber-200/80 text-yellow-950 ring-amber-500/45 dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-400/35',
  },
  robotics: {
    label: 'Robotics',
    icon: Cpu,
    pill: 'bg-yellow-300/50 text-yellow-950 ring-yellow-500/45 dark:bg-yellow-400/20 dark:text-yellow-200 dark:ring-yellow-400/35',
  },
};

const SOURCE_LABELS = {
  'live-rss': {
    text: 'Live News Feed',
    color: 'bg-yellow-200/80 text-yellow-950 dark:bg-yellow-400/15 dark:text-yellow-200',
  },
  'live-api': {
    text: 'Live Portal API',
    color: 'bg-amber-200/80 text-yellow-950 dark:bg-amber-400/15 dark:text-amber-200',
  },
  'live-scrape': {
    text: 'Live Web Scrape',
    color: 'bg-yellow-300/70 text-yellow-950 dark:bg-yellow-500/20 dark:text-yellow-100',
  },
  'web-search': {
    text: 'Web Search API',
    color: 'bg-amber-300/70 text-yellow-950 dark:bg-amber-500/20 dark:text-amber-100',
  },
  'social-api': {
    text: 'Social API',
    color: 'bg-yellow-200 text-yellow-950 dark:bg-yellow-400/20 dark:text-yellow-200',
  },
  'user-submitted': {
    text: 'Community Link',
    color: 'bg-yellow-300 text-yellow-950 dark:bg-yellow-400/25 dark:text-yellow-100',
  },
  'curated-portal': {
    text: 'Official Portal',
    color: 'bg-yellow-100 text-yellow-900 dark:bg-[#2d2307] dark:text-yellow-200',
  },
};

export default function EventCard({ event, isSaved, onToggleSave, onSelect }) {
  const cat = CATEGORY_META[event.category] || CATEGORY_META.robotics;
  const CatIcon = cat.icon;
  const srcMeta = SOURCE_LABELS[event.sourceType] || SOURCE_LABELS['live-rss'];
  const isKerala = event.region === 'kerala';

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-yellow-300/80 bg-[#fffef2]/95 p-5 shadow-sm shadow-yellow-500/10 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-yellow-500 hover:shadow-md hover:shadow-yellow-500/20 dark:border-yellow-400/20 dark:bg-[#1c1604]/90 dark:hover:border-yellow-400/55">
      <div>
        {/* Top Badges */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                isKerala
                  ? 'bg-yellow-400/60 text-yellow-950 ring-yellow-600/50 dark:bg-yellow-400/25 dark:text-yellow-200 dark:ring-yellow-400/45'
                  : 'bg-yellow-100 text-yellow-900 ring-yellow-400/50 dark:bg-amber-400/15 dark:text-amber-200 dark:ring-amber-400/35'
              }`}
            >
              <MapPin className="h-3 w-3" />
              {isKerala ? 'Kerala' : 'All India'}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ${cat.pill}`}
            >
              <CatIcon className="h-3 w-3" />
              {cat.label}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(event.id);
            }}
            aria-label={isSaved ? 'Remove bookmark' : 'Save event'}
            className={`rounded-lg p-1.5 transition ${
              isSaved
                ? 'bg-yellow-400/40 text-yellow-950 dark:text-yellow-200'
                : 'text-yellow-700/60 hover:bg-yellow-200/70 hover:text-yellow-950 dark:text-yellow-300/60 dark:hover:bg-[#2e2407] dark:hover:text-yellow-200'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Title & Summary */}
        <h3
          onClick={() => onSelect(event)}
          className="cursor-pointer text-base font-bold leading-snug text-[#271c02] transition group-hover:text-amber-700 dark:text-yellow-50 dark:group-hover:text-yellow-300"
        >
          {event.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-yellow-950/75 dark:text-yellow-100/70">
          {event.summary}
        </p>

        {/* Metadata */}
        <div className="mt-4 space-y-1.5 text-xs text-yellow-950/85 dark:text-yellow-100/85">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-yellow-300" />
            <span className="truncate">
              {event.city}
              {event.state && !String(event.city).includes(event.state) ? `, ${event.state}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-yellow-600 dark:text-yellow-300" />
            <span className="truncate">{event.dateLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <Trophy className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-300" />
            <span className="truncate">{event.prizePool}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 flex items-center justify-between gap-2 border-t border-yellow-200 pt-3.5 dark:border-yellow-400/15">
        <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${srcMeta.color}`}>
          {srcMeta.text}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelect(event)}
            className="rounded-lg border border-yellow-300 bg-yellow-100/80 px-2.5 py-1.5 text-xs font-semibold text-yellow-950 transition hover:bg-yellow-200 dark:border-yellow-400/25 dark:bg-[#2a2106] dark:text-yellow-100 dark:hover:bg-[#3a2d08]"
          >
            Details
          </button>
          <a
            href={event.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-yellow-400 to-amber-400 px-2.5 py-1.5 text-xs font-bold text-yellow-950 shadow-sm shadow-yellow-500/25 transition hover:brightness-105"
          >
            <span>Open</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </article>
  );
}
