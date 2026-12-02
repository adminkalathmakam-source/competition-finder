const fs = require('fs');
const path = require('path');
const { CURATED_PORTALS } = require('../data/curatedSources');
const {
  isEventOpenOrUpcoming,
  isRelevantRoboticsEvent,
  makeDedupeKey,
  normalizeEvent,
} = require('./eventClassifier');
const { runPublicScrapers } = require('./sources/rssAndPortals');
const { runWebSearchHooks } = require('./sources/webSearchApi');
const { runSocialHooks } = require('./sources/socialApi');

const DATA_DIR = path.join(__dirname, '..', 'data');
const EVENTS_FILE = path.join(DATA_DIR, 'events.json');
const REFRESH_INTERVAL_MS = Number(process.env.REFRESH_INTERVAL_MS) || 60_000;

class EventAggregator {
  constructor() {
    this.events = [];
    this.sourceLogs = [];
    this.isRefreshing = false;
    this.lastRefreshAt = null;
    this.nextRefreshAt = null;
    this.refreshCount = 0;
    this.lastNewCount = 0;
    this.timer = null;

    this.loadFromDisk();
  }

  loadFromDisk() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(EVENTS_FILE)) {
        const raw = JSON.parse(fs.readFileSync(EVENTS_FILE, 'utf8'));
        if (Array.isArray(raw)) {
          const nowMs = Date.now();
          this.events = raw.filter(
            (ev) =>
              isRelevantRoboticsEvent(
                `${ev.title || ''} ${ev.summary || ''} ${(ev.tags || []).join(' ')}`
              ) && isEventOpenOrUpcoming(ev, nowMs)
          );
        }
      }
    } catch (err) {
      console.error('[Aggregator] Failed to load cached events:', err.message);
    }

    // Ensure curated portals are always present
    this.mergeEvents(CURATED_PORTALS.map((p) => normalizeEvent(p)));
  }

  saveToDisk() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(EVENTS_FILE, JSON.stringify(this.events, null, 2), 'utf8');
    } catch (err) {
      console.error('[Aggregator] Failed to save events:', err.message);
    }
  }

  mergeEvents(incomingList = []) {
    const map = new Map();
    const nowMs = Date.now();

    for (const existing of this.events) {
      if (!isEventOpenOrUpcoming(existing, nowMs)) continue;
      map.set(makeDedupeKey(existing.title, existing.registrationUrl), existing);
    }

    let addedCount = 0;
    for (const item of incomingList) {
      const normalized = normalizeEvent(item);
      if (!isEventOpenOrUpcoming(normalized, nowMs)) continue;
      const key = makeDedupeKey(normalized.title, normalized.registrationUrl);
      if (!map.has(key)) {
        addedCount += 1;
        map.set(key, normalized);
      } else {
        const prev = map.get(key);
        // Preserve user-submitted or curated metadata while updating timestamp if fresher
        map.set(key, {
          ...prev,
          summary: prev.sourceType === 'curated-portal' ? prev.summary : normalized.summary || prev.summary,
          dateLabel: prev.sourceType === 'curated-portal' ? prev.dateLabel : normalized.dateLabel || prev.dateLabel,
        });
      }
    }

    // Sort: user-submitted & live items newest first, curated portals mixed cleanly by relevance/timestamp
    this.events = Array.from(map.values())
      .sort((a, b) => {
        if (a.sourceType === 'user-submitted' && b.sourceType !== 'user-submitted') return -1;
        if (b.sourceType === 'user-submitted' && a.sourceType !== 'user-submitted') return 1;
        return (b.sortTimestamp || 0) - (a.sortTimestamp || 0);
      })
      .slice(0, 250);

    return addedCount;
  }

  async refreshNow() {
    if (this.isRefreshing) {
      return this.getStatus();
    }

    this.isRefreshing = true;
    try {
      const [pub, web, social] = await Promise.all([
        runPublicScrapers(),
        runWebSearchHooks(),
        runSocialHooks(),
      ]);

      const incoming = [...pub.events, ...web.events, ...social.events];
      const added = this.mergeEvents(incoming);

      this.sourceLogs = [...pub.sourceLogs, ...web.sourceLogs, ...social.sourceLogs];
      this.lastRefreshAt = new Date().toISOString();
      this.nextRefreshAt = new Date(Date.now() + REFRESH_INTERVAL_MS).toISOString();
      this.refreshCount += 1;
      this.lastNewCount = added;

      this.saveToDisk();
    } catch (err) {
      console.error('[Aggregator] Refresh cycle failed:', err);
    } finally {
      this.isRefreshing = false;
    }

    return this.getStatus();
  }

  addUserEvent(payload) {
    const normalized = normalizeEvent({
      ...payload,
      sourceType: 'user-submitted',
      sourceName: payload.sourceName || 'Community Submission',
      publishedAt: new Date().toISOString(),
    });
    this.mergeEvents([normalized]);
    this.saveToDisk();
    return normalized;
  }

  queryEvents({ region = 'all', category = 'all', q = '', city = '', sourceType = 'all' } = {}) {
    const query = q.trim().toLowerCase();
    const cityFilter = city.trim().toLowerCase();
    const nowMs = Date.now();

    return this.events.filter((ev) => {
      if (!isEventOpenOrUpcoming(ev, nowMs)) return false;
      if (region === 'kerala' && ev.region !== 'kerala') return false;
      if (region === 'india' && ev.region !== 'india' && ev.region !== 'kerala') return false;
      if (category !== 'all' && ev.category !== category) return false;
      if (sourceType !== 'all' && ev.sourceType !== sourceType) return false;

      if (cityFilter && cityFilter !== 'all' && cityFilter !== 'all kerala') {
        const hayCity = `${ev.city} ${ev.state} ${ev.title} ${ev.summary}`.toLowerCase();
        if (!hayCity.includes(cityFilter)) return false;
      }

      if (query) {
        const hay = `${ev.title} ${ev.summary} ${ev.organizer} ${ev.city} ${ev.state} ${(ev.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }

      return true;
    });
  }

  getEventById(id) {
    return this.events.find((e) => e.id === id) || null;
  }

  getStatus() {
    const keralaCount = this.events.filter((e) => e.region === 'kerala').length;
    const robowarsCount = this.events.filter((e) => e.category === 'robowars').length;
    const autonomousCount = this.events.filter((e) => e.category === 'autonomous').length;
    const droneCount = this.events.filter((e) => e.category === 'drone').length;

    return {
      isRefreshing: this.isRefreshing,
      refreshIntervalMs: REFRESH_INTERVAL_MS,
      lastRefreshAt: this.lastRefreshAt,
      nextRefreshAt: this.nextRefreshAt,
      refreshCount: this.refreshCount,
      lastNewCount: this.lastNewCount,
      totalEvents: this.events.length,
      keralaEvents: keralaCount,
      robowarsEvents: robowarsCount,
      autonomousEvents: autonomousCount,
      droneEvents: droneCount,
      sourceLogs: this.sourceLogs,
    };
  }

  startScheduler() {
    if (this.timer) return;
    this.refreshNow();
    this.timer = setInterval(() => {
      this.refreshNow();
    }, REFRESH_INTERVAL_MS);
    console.log(`[Aggregator] 1-minute live polling active every ${REFRESH_INTERVAL_MS / 1000}s`);
  }

  stopScheduler() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

module.exports = {
  EventAggregator,
};
