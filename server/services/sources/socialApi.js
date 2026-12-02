const { isRelevantRoboticsEvent, normalizeEvent } = require('../eventClassifier');

/**
 * Social Media API Hooks (Instagram & Facebook) for Robotics Competitions.
 */

async function fetchMetaGraphPages(token, pageIdsRaw) {
  const started = Date.now();
  const pageIds = pageIdsRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (pageIds.length === 0) {
    return {
      events: [],
      sourceLog: {
        id: 'meta-fb-pages',
        name: 'Facebook Pages & Events (Meta Graph API)',
        type: 'Social API',
        status: 'unconfigured',
        note: 'Add META_FB_PAGE_IDS (comma-separated page IDs) to poll Facebook Page events/posts.',
        count: 0,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  }

  const events = [];
  try {
    for (const pageId of pageIds) {
      const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(pageId)}/posts?fields=message,created_time,permalink_url&limit=8&access_token=${encodeURIComponent(token)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`Facebook Graph HTTP ${res.status}`);
      const data = await res.json();

      for (const post of data.data || []) {
        const msg = post.message || '';
        if (!isRelevantRoboticsEvent(msg)) continue;
        events.push(
          normalizeEvent({
            title: msg.split('\n')[0].slice(0, 110),
            summary: msg.slice(0, 400),
            publishedAt: post.created_time,
            registrationUrl: post.permalink_url || `https://facebook.com/${pageId}`,
            sourceName: `Facebook (${pageId})`,
            sourceType: 'social-api',
          })
        );
      }
    }

    return {
      events,
      sourceLog: {
        id: 'meta-fb-pages',
        name: 'Facebook Pages & Events (Meta Graph API)',
        type: 'Social API',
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
        id: 'meta-fb-pages',
        name: 'Facebook Pages & Events (Meta Graph API)',
        type: 'Social API',
        status: 'error',
        error: err.message,
        count: 0,
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  }
}

async function fetchMetaInstagramDiscovery(token, igBusinessId, usernamesRaw) {
  const started = Date.now();
  const usernames = (usernamesRaw || '')
    .split(',')
    .map((s) => s.trim().replace(/^@/, ''))
    .filter(Boolean);

  if (!igBusinessId || usernames.length === 0) {
    return {
      events: [],
      sourceLog: {
        id: 'meta-ig-discovery',
        name: 'Instagram Business Discovery (Meta Graph API)',
        type: 'Social API',
        status: 'unconfigured',
        note: 'Set META_IG_BUSINESS_ID and META_IG_USERNAMES to track organizer Instagram accounts.',
        count: 0,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  }

  const events = [];
  try {
    for (const username of usernames) {
      const fields = `business_discovery.username(${username}){media.limit(8){caption,permalink,timestamp}}`;
      const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(igBusinessId)}?fields=${encodeURIComponent(fields)}&access_token=${encodeURIComponent(token)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`Instagram Graph HTTP ${res.status}`);
      const data = await res.json();
      const media = data?.business_discovery?.media?.data || [];

      for (const post of media) {
        const caption = post.caption || '';
        if (!isRelevantRoboticsEvent(caption)) continue;
        events.push(
          normalizeEvent({
            title: caption.split('\n')[0].slice(0, 110) || `@${username} Robotics Event`,
            summary: caption.slice(0, 400),
            organizer: `@${username} (Instagram)`,
            publishedAt: post.timestamp,
            registrationUrl: post.permalink || `https://instagram.com/${username}`,
            sourceName: `Instagram @${username}`,
            sourceType: 'social-api',
          })
        );
      }
    }

    return {
      events,
      sourceLog: {
        id: 'meta-ig-discovery',
        name: 'Instagram Business Discovery (Meta Graph API)',
        type: 'Social API',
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
        id: 'meta-ig-discovery',
        name: 'Instagram Business Discovery (Meta Graph API)',
        type: 'Social API',
        status: 'error',
        error: err.message,
        count: 0,
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  }
}

async function fetchApifySocialDatasets(apifyToken) {
  const started = Date.now();
  const events = [];
  try {
    const url = `https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/runs/last/dataset/items?token=${encodeURIComponent(apifyToken)}&limit=15`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Apify HTTP ${res.status}`);
    const items = await res.json();

    for (const item of Array.isArray(items) ? items : []) {
      const caption = item.caption || item.text || '';
      if (!isRelevantRoboticsEvent(caption)) continue;
      events.push(
        normalizeEvent({
          title: caption.split('\n')[0].slice(0, 110) || 'Instagram Robotics Post',
          summary: caption.slice(0, 400),
          organizer: item.ownerUsername ? `@${item.ownerUsername}` : 'Instagram Hashtag',
          publishedAt: item.timestamp || new Date().toISOString(),
          registrationUrl: item.url || 'https://www.instagram.com/explore/tags/roboticsindia/',
          sourceName: 'Instagram via Apify',
          sourceType: 'social-api',
        })
      );
    }

    return {
      events,
      sourceLog: {
        id: 'apify-social',
        name: 'Instagram / Facebook Hashtag Sync (Apify API)',
        type: 'Social API',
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
        id: 'apify-social',
        name: 'Instagram / Facebook Hashtag Sync (Apify API)',
        type: 'Social API',
        status: 'error',
        error: err.message,
        count: 0,
        latencyMs: Date.now() - started,
        lastCheckedAt: new Date().toISOString(),
      },
    };
  }
}

async function runSocialHooks() {
  const events = [];
  const sourceLogs = [];

  const metaToken = process.env.META_GRAPH_ACCESS_TOKEN?.trim();
  const fbPageIds = process.env.META_FB_PAGE_IDS?.trim() || '';
  const igBizId = process.env.META_IG_BUSINESS_ID?.trim() || '';
  const igUsernames = process.env.META_IG_USERNAMES?.trim() || '';
  const apifyToken = process.env.APIFY_API_TOKEN?.trim();

  if (metaToken) {
    const [fb, ig] = await Promise.all([
      fetchMetaGraphPages(metaToken, fbPageIds),
      fetchMetaInstagramDiscovery(metaToken, igBizId, igUsernames),
    ]);
    events.push(...fb.events, ...ig.events);
    sourceLogs.push(fb.sourceLog, ig.sourceLog);
  } else {
    sourceLogs.push({
      id: 'meta-graph-api',
      name: 'Instagram & Facebook (Meta Graph API)',
      type: 'Social API',
      status: 'unconfigured',
      note: 'Requires META_GRAPH_ACCESS_TOKEN. Meta blocks unauthenticated scraping, so supply your token in Integrations.',
      count: 0,
      lastCheckedAt: new Date().toISOString(),
    });
  }

  if (apifyToken) {
    const ap = await fetchApifySocialDatasets(apifyToken);
    events.push(...ap.events);
    sourceLogs.push(ap.sourceLog);
  } else {
    sourceLogs.push({
      id: 'apify-social',
      name: 'Instagram / Facebook Hashtag Sync (Apify API)',
      type: 'Social API',
      status: 'unconfigured',
      note: 'Optional: Add APIFY_API_TOKEN to pull latest Instagram/FB hashtag scraper datasets.',
      count: 0,
      lastCheckedAt: new Date().toISOString(),
    });
  }

  return { events, sourceLogs };
}

module.exports = {
  runSocialHooks,
};
