# Building the Android APK from the Downloaded Capacitor Project

This bundle contains the **STEM Radar** Capacitor Android project.

## Option A: Instant Install Without Building an APK (PWA)
Open the STEM Radar website in Chrome on Android and tap **Download App → Install App Now** (or Chrome menu `⋮ → Install app`). It installs directly to your home screen with offline caching and 1-minute live updates.

## Option B: Build an `.apk` with Android Studio
1. Install **Node.js 20+** and **Android Studio** (with Android SDK).
2. Extract this ZIP and open a terminal in the extracted folder:
   ```bash
   npm install
   npm run build
   npx cap sync android
   npx cap open android
   ```
3. Note: For the mobile app to talk to your live backend server, update `server.url` in `capacitor.config.json` to your deployed backend URL (e.g., `https://your-stem-radar-server.onrender.com`), then run `npx cap sync android`.
4. In Android Studio, click **Build → Build Bundle(s) / APK(s) → Build APK(s)** to produce `app-debug.apk`.
