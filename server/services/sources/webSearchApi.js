const { normalizeEvent, isRelevantRoboticsEvent } = require('../eventClassifier');

const WEB_QUERIES = [
  {
    query: 'upcoming robotics competition India 2026 2027 registration robowars',
    regionHint: 'india',
  },
  {
    query: 'upcoming robotics competition Kerala Kochi Trivandrum Calicut 2026 2027',
    regionHint: 'kerala',
  },
];

async function searchWithSerper(apiKey) {
  const started = Date.now();
  const events = [];

  try {
    for (const q of WEB_QUERIES) {
      const res = await fetch('https://google.serper.dev/search', {
        method: 'POST',
        signal: AbortSignal.timeout(9000),
        headers: {
          'X-API-KEY': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: q.query,
          gl: 'in',
          num: 10,
        }),
      });
      if (!res.ok) throw new Error(`Serper HTTP ${res.status}`);
      const data = await res.json();
      for (const item of data.organic || []) {
        if (!isRelevantRoboticsEvent(`${item.title} ${item.snippet}`)) continue;
        events.push(
          normalizeEvent({
            title: item.title,
            summary: item.snippet || 'Discovered via live Google Web Search (Serper).',
            registrationUrl: item.link,
            sourceName: 'Serper Web Search',
            sourceType: 'web-search',
            dateLabel: item.date || 'Check Official Link',
          })
        );
      }
    }

    return {
      events,
      sourceLog: {
        id: 'serper-web-search',
        name: 'Broad Web Search (Serper Google API)',
        type: 'Web Search API',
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
        id: 'serper-web-search',
        name: 'Broad Web Search (Serper Google API)',
        type: 'Web Search API',
        status: 'error',
        error: err.message,
        count: 0,
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  }
}

async function searchWithTavily(apiKey) {
  const started = Date.now();
  const events = [];

  try {
    for (const q of WEB_QUERIES) {
      const res = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        signal: AbortSignal.timeout(10000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: apiKey,
          query: q.query,
          search_depth: 'basic',
          max_results: 8,
        }),
      });
      if (!res.ok) throw new Error(`Tavily HTTP ${res.status}`);
      const data = await res.json();
      for (const item of data.results || []) {
        if (!isRelevantRoboticsEvent(`${item.title} ${item.content}`)) continue;
        events.push(
          normalizeEvent({
            title: item.title,
            summary: item.content || 'Discovered via Tavily Web Search.',
            registrationUrl: item.url,
            sourceName: 'Tavily Web Search',
            sourceType: 'web-search',
          })
        );
      }
    }

    return {
      events,
      sourceLog: {
        id: 'tavily-web-search',
        name: 'Broad Web Search (Tavily API)',
        type: 'Web Search API',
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
        id: 'tavily-web-search',
        name: 'Broad Web Search (Tavily API)',
        type: 'Web Search API',
        status: 'error',
        error: err.message,
        count: 0,
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  }
}

async function searchWithGoogleCse(apiKey, cx) {
  const started = Date.now();
  const events = [];

  try {
    for (const q of WEB_QUERIES) {
      const url = `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(apiKey)}&cx=${encodeURIComponent(cx)}&q=${encodeURIComponent(q.query)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(9000) });
      if (!res.ok) throw new Error(`Google CSE HTTP ${res.status}`);
      const data = await res.json();
      for (const item of data.items || []) {
        if (!isRelevantRoboticsEvent(`${item.title} ${item.snippet}`)) continue;
        events.push(
          normalizeEvent({
            title: item.title,
            summary: item.snippet || 'Discovered via Google Programmable Search.',
            registrationUrl: item.link,
            sourceName: 'Google Custom Search',
            sourceType: 'web-search',
          })
        );
      }
    }

    return {
      events,
      sourceLog: {
        id: 'google-cse',
        name: 'Google Programmable Search (CSE)',
        type: 'Web Search API',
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
        id: 'google-cse',
        name: 'Google Programmable Search (CSE)',
        type: 'Web Search API',
        status: 'error',
        error: err.message,
        count: 0,
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  }
}

async function runWebSearchHooks() {
  const events = [];
  const sourceLogs = [];

  const serperKey = process.env.SERPER_API_KEY?.trim();
  const tavilyKey = process.env.TAVILY_API_KEY?.trim();
  const cseKey = process.env.GOOGLE_CSE_API_KEY?.trim();
  const cseCx = process.env.GOOGLE_CSE_CX?.trim();

  if (serperKey) {
    const r = await searchWithSerper(serperKey);
    events.push(...r.events);
    sourceLogs.push(r.sourceLog);
  } else {
    sourceLogs.push({
      id: 'serper-web-search',
      name: 'Broad Web Search (Serper Google API)',
      type: 'Web Search API',
      status: 'unconfigured',
      note: 'Add SERPER_API_KEY in Integrations to search all Google web results every minute.',
      count: 0,
      lastCheckedAt: new Date().toISOString(),
    });
  }

  if (tavilyKey) {
    const r = await searchWithTavily(tavilyKey);
    events.push(...r.events);
    sourceLogs.push(r.sourceLog);
  } else {
    sourceLogs.push({
      id: 'tavily-web-search',
      name: 'Broad Web Search (Tavily API)',
      type: 'Web Search API',
      status: 'unconfigured',
      note: 'Optional: Add TAVILY_API_KEY in Integrations for AI-ranked web search.',
      count: 0,
      lastCheckedAt: new Date().toISOString(),
    });
  }

  if (cseKey && cseCx) {
    const r = await searchWithGoogleCse(cseKey, cseCx);
    events.push(...r.events);
    sourceLogs.push(r.sourceLog);
  }

  return { events, sourceLogs };
}

module.exports = {
  runWebSearchHooks,
};
