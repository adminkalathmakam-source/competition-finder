import React from 'react';
import { Download, Flower2, Moon, PlusCircle, RefreshCw, Sun } from 'lucide-react';

export default function Navbar({
  secondsLeft,
  isRefreshing,
  onRefresh,
  onOpenDownload,
  onOpenSubmit,
  theme,
  onToggleTheme,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-yellow-300/80 bg-[#fefce8]/90 backdrop-blur-xl transition-colors dark:border-yellow-400/20 dark:bg-[#171203]/90">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Golden Blossom Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-300/40 via-amber-300/35 to-yellow-400/40 ring-1 ring-yellow-500/60 dark:from-yellow-400/25 dark:to-amber-500/25">
            <Flower2 className="h-5 w-5 text-yellow-700 dark:text-yellow-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold tracking-tight text-yellow-950 dark:text-yellow-200 sm:text-lg">
                Yellow RoboRadar
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-300/60 px-2.5 py-0.5 text-[11px] font-bold text-yellow-950 ring-1 ring-yellow-500/50 dark:bg-yellow-400/20 dark:text-yellow-200">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-600 dark:bg-yellow-300" />
                LIVE 60s
              </span>
            </div>
            <p className="text-xs text-yellow-900/75 dark:text-yellow-200/70">
              India &amp; Kerala Robotics Competitions
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Light / Dark Mode Switch */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Full Yellow Light Mode' : 'Switch to Golden Yellow Dark Mode'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-yellow-400/70 bg-yellow-200/80 px-3 py-2 text-xs font-semibold text-yellow-950 transition hover:bg-yellow-300 dark:border-yellow-400/30 dark:bg-[#2a2106] dark:text-yellow-100 dark:hover:bg-[#3a2d08]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-yellow-300" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-yellow-900" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Sync all robotics sources right now"
            className="inline-flex items-center gap-2 rounded-xl border border-yellow-300 bg-[#fffef0] px-3 py-2 text-xs font-semibold text-yellow-950 transition hover:bg-yellow-100 disabled:opacity-60 dark:border-yellow-400/25 dark:bg-[#221a05] dark:text-yellow-100 dark:hover:bg-[#312607]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-amber-600 dark:text-yellow-300 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            <span className="tabular-nums">
              {isRefreshing ? 'Scanning…' : `Next sync ${secondsLeft}s`}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSubmit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-yellow-300 bg-[#fffef0] px-3 py-2 text-xs font-semibold text-yellow-950 transition hover:bg-yellow-100 dark:border-yellow-400/25 dark:bg-[#221a05] dark:text-yellow-100 dark:hover:bg-[#312607]"
          >
            <PlusCircle className="h-3.5 w-3.5 text-amber-600 dark:text-yellow-300" />
            <span className="hidden sm:inline">Add Event</span>
          </button>

          <button
            type="button"
            onClick={onOpenDownload}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 px-3.5 py-2 text-xs font-bold text-yellow-950 shadow-lg shadow-yellow-500/30 ring-1 ring-yellow-600/30 transition hover:brightness-105 active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            <span>Download App</span>
          </button>
        </div>
      </div>
    </header>
  );
}
