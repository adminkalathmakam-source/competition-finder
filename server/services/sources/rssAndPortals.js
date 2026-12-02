const Parser = require('rss-parser');
const cheerio = require('cheerio');
const {
  isEventOpenOrUpcoming,
  isRelevantRoboticsEvent,
  normalizeEvent,
  stripHtml,
} = require('../eventClassifier');

const parser = new Parser({
  timeout: 9000,
  headers: {
    'User-Agent': 'IndiaKeralaRoboticsRadar/1.0 (+https://localhost:4000)',
  },
});

const GOOGLE_NEWS_QUERIES = [
  {
    id: 'gnews-india-robotics',
    name: 'Google News RSS — India Robotics Competitions',
    url: 'https://news.google.com/rss/search?q=(%22robotics+competition%22+OR+%22robowars%22+OR+%22robosoccer%22)+(upcoming+OR+registration+OR+register+OR+open)+India+when:21d&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    id: 'gnews-india-olympiads',
    name: 'Google News RSS — National Robotics Olympiads',
    url: 'https://news.google.com/rss/search?q=(%22World+Robot+Olympiad%22+OR+%22e-Yantra%22+OR+%22Technoxian%22+OR+%22RoboFest%22+OR+%22FIRST+Tech+Challenge%22)+(registration+OR+upcoming+OR+open)+India+when:21d&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    id: 'gnews-kerala-robotics',
    name: 'Google News RSS — Kerala Robotics Competitions',
    url: 'https://news.google.com/rss/search?q=(robotics+OR+robowars+OR+drone)+competition+(upcoming+OR+registration+OR+open)+Kerala+when:30d&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    id: 'gnews-kerala-campus-bots',
    name: 'Google News RSS — Kerala Campus Robotics',
    url: 'https://news.google.com/rss/search?q=(robotics+OR+robowars+OR+%22line+follower%22)+(%22Kochi%22+OR+%22Thiruvananthapuram%22+OR+%22Kozhikode%22+OR+%22NIT+Calicut%22+OR+%22CUSAT%22+OR+%22Kerala%22)+(registration+OR+upcoming+OR+fest+OR+open)+when:30d&hl=en-IN&gl=IN&ceid=IN:en',
  },
];

async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) RoboticsRadar/1.0',
      Accept: 'application/json, text/plain, */*',
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

async function fetchHtmlWithTimeout(url, timeoutMs = 8000) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) RoboticsRadar/1.0',
      Accept: 'text/html,application/xhtml+xml',
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.text();
}

async function scrapeGoogleNewsRss() {
  const allEvents = [];
  const sourceLogs = [];
  const nowMs = Date.now();

  await Promise.all(
    GOOGLE_NEWS_QUERIES.map(async (q) => {
      const started = Date.now();
      try {
        const feed = await parser.parseURL(q.url);
        const items = (feed.items || []).slice(0, 18);
        let kept = 0;

        for (const item of items) {
          const title = stripHtml(item.title || '');
          const summary = stripHtml(item.contentSnippet || item.content || '');
          if (!title) continue;
          if (!isRelevantRoboticsEvent(`${title} ${summary}`)) continue;

          const candidate = normalizeEvent({
            title,
            summary:
              summary ||
              `Reported by ${item.creator || 'Google News India'}. Click the link for full robotics competition details.`,
            publishedAt: item.isoDate || item.pubDate || new Date().toISOString(),
            registrationUrl: item.link,
            sourceName: item.source?._ || q.name,
            sourceType: 'live-rss',
            organizer: item.source?._ || 'Robotics Competition Announcement',
          });

          if (!isEventOpenOrUpcoming(candidate, nowMs)) continue;

          kept += 1;
          allEvents.push(candidate);
        }

        sourceLogs.push({
          id: q.id,
          name: q.name,
          type: 'RSS Feed',
          status: 'ok',
          count: kept,
          latencyMs: Date.now() - started,
          lastCheckedAt: new Date().toISOString(),
        });
      } catch (err) {
        sourceLogs.push({
          id: q.id,
          name: q.name,
          type: 'RSS Feed',
          status: 'error',
          error: err.message,
          count: 0,
          latencyMs: Date.now() - started,
          lastCheckedAt: new Date().toISOString(),
        });
      }
    })
  );

  return { events: allEvents, sourceLogs };
}

async function scrapeUnstopPublic() {
  const started = Date.now();
  const terms = ['robotics', 'robowars', 'drone'];
  const events = [];
  const nowMs = Date.now();

  try {
    for (const term of terms) {
      const url = `https://unstop.com/api/public/opportunity/search-result?opportunity=competitions&oppstatus=open&per_page=20&searchTerm=${encodeURIComponent(term)}`;
      const json = await fetchJsonWithTimeout(url, 8000);
      const list = json?.data?.data || [];

      for (const item of list) {
        const title = stripHtml(item.title || '');
        if (!title) continue;
        const org = item.organisation?.name || 'Unstop Organizer';
        if (!isRelevantRoboticsEvent(`${title} ${org} ${term}`)) continue;

        const regnEnd = item.regnRequirements?.end_regn_dt || item.end_date || null;
        const endMs = regnEnd ? Date.parse(regnEnd) : NaN;

        // Skip competitions whose registration already closed or ended
        if (item.regnRequirements?.regn_open === false) continue;
        if (!Number.isNaN(endMs) && endMs < nowMs) continue;

        const publicUrl = item.public_url
          ? `https://unstop.com/${item.public_url.replace(/^\/+/, '')}`
          : 'https://unstop.com/competitions';

        const prizeAmt =
          item.prizes && Array.isArray(item.prizes) && item.prizes.length > 0
            ? item.prizes.map((p) => p.cash || p.other).filter(Boolean).join(', ')
            : 'See Unstop Page';

        const candidate = normalizeEvent({
          title,
          summary: `${org} robotics competition open for registration on Unstop. Check bot specs and round dates.`,
          organizer: org,
          city: item.city || undefined,
          state: item.state || undefined,
          dateLabel: !Number.isNaN(endMs)
            ? `Deadline: ${new Date(endMs).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
            : 'Open on Unstop',
          deadlineAt: !Number.isNaN(endMs) ? new Date(endMs).toISOString() : null,
          publishedAt: item.start_date || new Date().toISOString(),
          registrationUrl: publicUrl,
          sourceName: 'Unstop Robotics',
          sourceType: 'live-api',
          prizePool: prizeAmt || 'Prizes & Certificates',
        });

        if (isEventOpenOrUpcoming(candidate, nowMs)) {
          events.push(candidate);
        }
      }
    }

    return {
      events,
      sourceLog: {
        id: 'unstop-api',
        name: 'Unstop Open Robotics Competitions API',
        type: 'Live API',
        status: 'ok',
        count: events.length,
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    return {
      events: [],
      sourceLog: {
        id: 'unstop-api',
        name: 'Unstop Open Robotics Competitions API',
        type: 'Live API',
        status: 'error',
        error: err.message,
        count: 0,
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  }
}

function parseDevpostEndDate(periodText = '') {
  // Typical Devpost format: "Nov 12 - Dec 20, 2026" or "Jan 05 - 20, 2027"
  const str = stripHtml(periodText);
  const yearMatch = str.match(/(20\d{2})/);
  if (!yearMatch) return null;
  const parts = str.split('-');
  if (parts.length < 2) return null;
  let endPart = parts[parts.length - 1].trim();
  if (!/20\d{2}/.test(endPart)) {
    endPart = `${endPart}, ${yearMatch[1]}`;
  }
  const parsed = Date.parse(endPart);
  if (Number.isNaN(parsed)) return null;
  // Valid until end of that day
  return new Date(parsed + 86_400_000 - 1).toISOString();
}

async function scrapeDevpostPublic() {
  const started = Date.now();
  const events = [];
  const nowMs = Date.now();
  try {
    const url = 'https://devpost.com/api/hackathons?search=robotics&status[]=upcoming&status[]=open';
    const json = await fetchJsonWithTimeout(url, 8000);
    const list = (json?.hackathons || []).slice(0, 15);

    for (const item of list) {
      if (item.open_state && !['open', 'upcoming'].includes(String(item.open_state).toLowerCase())) {
        continue;
      }
      const locationText = stripHtml(item.displayed_location?.location || 'Online / Global');
      const isIndiaOrOnline =
        /india|kerala|kochi|mumbai|delhi|bengaluru|chennai|online/i.test(locationText);
      if (!isIndiaOrOnline) continue;
      if (!isRelevantRoboticsEvent(`${item.title} robotics`)) continue;

      const deadlineAt = parseDevpostEndDate(item.submission_period_dates || '');
      const candidate = normalizeEvent({
        title: item.title,
        summary: `${item.organization_name || 'Devpost'} robotics competition/hackathon (${locationText}). Submission period: ${item.submission_period_dates || 'Open'}.`,
        organizer: item.organization_name || 'Devpost Robotics',
        city: locationText,
        state: /india/i.test(locationText) ? 'India' : 'Online (Open to India)',
        dateLabel: item.submission_period_dates || 'Open Now',
        deadlineAt,
        publishedAt: new Date().toISOString(),
        registrationUrl: item.url,
        sourceName: 'Devpost Robotics',
        sourceType: 'live-api',
        prizePool: stripHtml(item.prize_amount || 'Prizes Listed on Devpost'),
      });

      if (isEventOpenOrUpcoming(candidate, nowMs)) {
        events.push(candidate);
      }
    }

    return {
      events,
      sourceLog: {
        id: 'devpost-api',
        name: 'Devpost Open Robotics API',
        type: 'Live API',
        status: 'ok',
        count: events.length,
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    return {
      events: [],
      sourceLog: {
        id: 'devpost-api',
        name: 'Devpost Open Robotics API',
        type: 'Live API',
        status: 'error',
        error: err.message,
        count: 0,
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  }
}

async function scrapeKeralaRoboticsPortal() {
  const started = Date.now();
  const events = [];
  const nowMs = Date.now();
  try {
    const html = await fetchHtmlWithTimeout('https://startupmission.kerala.gov.in/', 8000);
    const $ = cheerio.load(html);
    const seen = new Set();

    $('a').each((_, el) => {
      const text = stripHtml($(el).text());
      const href = $(el).attr('href');
      if (!text || !href || text.length < 20 || seen.has(text)) return;
      if (isRelevantRoboticsEvent(text)) {
        seen.add(text);
        const fullUrl = href.startsWith('http')
          ? href
          : `https://startupmission.kerala.gov.in/${href.replace(/^\/+/, '')}`;
        const candidate = normalizeEvent({
          title: text,
          summary: 'Live robotics competition/challenge scraped from Kerala Startup Mission (KSUM).',
          organizer: 'Kerala Startup Mission (KSUM)',
          region: 'kerala',
          state: 'Kerala',
          city: 'Kerala',
          registrationUrl: fullUrl,
          sourceName: 'KSUM Live Scraper',
          sourceType: 'live-scrape',
        });
        if (isEventOpenOrUpcoming(candidate, nowMs)) {
          events.push(candidate);
        }
      }
    });

    return {
      events: events.slice(0, 8),
      sourceLog: {
        id: 'ksum-scrape',
        name: 'KSUM Kerala Robotics Web Scraper',
        type: 'Live HTML Scrape',
        status: 'ok',
        count: Math.min(events.length, 8),
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    return {
      events: [],
      sourceLog: {
        id: 'ksum-scrape',
        name: 'KSUM Kerala Robotics Web Scraper',
        type: 'Live HTML Scrape',
        status: 'error',
        error: err.message,
        count: 0,
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  }
}

async function runPublicScrapers() {
  const [gnews, unstop, devpost, ksum] = await Promise.all([
    scrapeGoogleNewsRss(),
    scrapeUnstopPublic(),
    scrapeDevpostPublic(),
    scrapeKeralaRoboticsPortal(),
  ]);

  return {
    events: [...gnews.events, ...unstop.events, ...devpost.events, ...ksum.events],
    sourceLogs: [...gnews.sourceLogs, unstop.sourceLog, devpost.sourceLog, ksum.sourceLog],
  };
}

module.exports = {
  runPublicScrapers,
};
