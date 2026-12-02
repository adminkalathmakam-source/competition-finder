import React from 'react';
import { CheckCircle2, Download, FolderArchive, Smartphone, Sparkles, X } from 'lucide-react';

export default function DownloadModal({
  isOpen,
  onClose,
  canInstallPwa,
  isInstalled,
  onTriggerPwaInstall,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-yellow-950/45 p-4 backdrop-blur-sm dark:bg-black/80"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-3xl border border-yellow-300 bg-[#fffef2] p-6 shadow-2xl dark:border-yellow-400/25 dark:bg-[#1b1504]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-yellow-400/30 ring-1 ring-yellow-500/50">
              <Smartphone className="h-5 w-5 text-yellow-800 dark:text-yellow-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#271c02] dark:text-yellow-50">
                Download Yellow RoboRadar App
              </h2>
              <p className="text-xs text-yellow-900/75 dark:text-yellow-200/70">
                Get 1-minute live India &amp; Kerala robotics updates on your phone or desktop
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-yellow-700 hover:bg-yellow-100 hover:text-yellow-950 dark:text-yellow-300/70 dark:hover:bg-[#2e2407] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          {/* Option 1: Instant PWA Install */}
          <div className="rounded-2xl border border-yellow-400/70 bg-yellow-100/70 p-4 dark:border-yellow-400/30 dark:bg-yellow-400/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-600 dark:text-yellow-300" />
                <h3 className="text-sm font-semibold text-[#271c02] dark:text-yellow-50">
                  1. Instant App Install (Android, iOS, Windows &amp; Mac)
                </h3>
              </div>
              <span className="rounded-full bg-yellow-400/60 px-2 py-0.5 text-[10px] font-bold text-yellow-950 dark:bg-yellow-400/25 dark:text-yellow-200">
                Recommended
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-yellow-950/80 dark:text-yellow-100/80">
              Installs Yellow RoboRadar as a standalone mobile/desktop app with home-screen icon,
              offline caching, and automatic 60-second live robotics updates.
            </p>

            {isInstalled ? (
              <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-yellow-300/60 px-3 py-2 text-xs font-semibold text-yellow-950 dark:bg-yellow-400/20 dark:text-yellow-200">
                <CheckCircle2 className="h-4 w-4" />
                App is already installed on this device!
              </div>
            ) : canInstallPwa ? (
              <button
                type="button"
                onClick={onTriggerPwaInstall}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 px-4 py-2.5 text-xs font-bold text-yellow-950 shadow-lg shadow-yellow-500/25 hover:brightness-105"
              >
                <Download className="h-4 w-4" />
                Install App Now
              </button>
            ) : (
              <div className="mt-3 rounded-xl border border-yellow-300 bg-white/95 p-3 text-xs text-yellow-950 dark:border-yellow-400/20 dark:bg-[#130f03]/90 dark:text-yellow-100">
                <p className="font-semibold">How to install on your browser:</p>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-yellow-900/80 dark:text-yellow-200/75">
                  <li>
                    <strong>Android Chrome / Edge:</strong> Tap ⋮ menu → Install app (or Add to Home screen).
                  </li>
                  <li>
                    <strong>Desktop Chrome / Edge:</strong> Click the Install icon in the address bar.
                  </li>
                  <li>
                    <strong>iPhone / iPad Safari:</strong> Tap Share → Add to Home Screen.
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Option 2: Download Android Capacitor Project ZIP */}
          <div className="rounded-2xl border border-yellow-300 bg-yellow-50/70 p-4 dark:border-yellow-400/20 dark:bg-[#130f03]/80">
            <div className="flex items-center gap-2">
              <FolderArchive className="h-4 w-4 text-amber-600 dark:text-yellow-300" />
              <h3 className="text-sm font-semibold text-[#271c02] dark:text-yellow-50">
                2. Android Native Capacitor Project (.zip for APK build)
              </h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-yellow-950/75 dark:text-yellow-200/75">
              Download the complete Capacitor Android Studio project bundle to compile a signed{' '}
              <code className="font-semibold text-amber-700 dark:text-yellow-300">.apk</code> or{' '}
              <code className="font-semibold text-amber-700 dark:text-yellow-300">.aab</code>.
            </p>
            <a
              href="/api/download/android-project.zip"
              download="india-kerala-stem-radar-android.zip"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-yellow-400/70 bg-yellow-300/50 px-4 py-2.5 text-xs font-bold text-yellow-950 transition hover:bg-yellow-300/80 dark:border-yellow-400/35 dark:bg-yellow-400/20 dark:text-yellow-200 dark:hover:bg-yellow-400/30"
            >
              <Download className="h-4 w-4" />
              Download Android Project (.zip)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
