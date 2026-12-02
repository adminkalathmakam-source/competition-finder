require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { ZipArchive } = require('archiver');
const { EventAggregator } = require('./services/aggregator');
const { SOCIAL_DISCOVERY_LINKS } = require('./data/curatedSources');

const PORT = Number(process.env.PORT) || 4000;
const ROOT_DIR = path.join(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const ANDROID_DIR = path.join(ROOT_DIR, 'android');
const ENV_FILE = path.join(ROOT_DIR, '.env');

const INTEGRATION_KEYS = [
  'SERPER_API_KEY',
  'TAVILY_API_KEY',
  'GOOGLE_CSE_API_KEY',
  'GOOGLE_CSE_CX',
  'META_GRAPH_ACCESS_TOKEN',
  'META_FB_PAGE_IDS',
  'META_IG_BUSINESS_ID',
  'META_IG_USERNAMES',
  'APIFY_API_TOKEN',
];

const app = express();
app.use(cors());
app.use(express.json());

const aggregator = new EventAggregator();

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/status', (_req, res) => {
  res.json(aggregator.getStatus());
});

app.get('/api/events', (req, res) => {
  const { region = 'all', category = 'all', q = '', city = '', sourceType = 'all' } = req.query;
  const events = aggregator.queryEvents({ region, category, q, city, sourceType });
  res.json({
    events,
    count: events.length,
    status: aggregator.getStatus(),
  });
});

app.get('/api/events/:id', (req, res) => {
  const event = aggregator.getEventById(req.params.id);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  return res.json(event);
});

app.post('/api/events', (req, res) => {
  const { title, summary, city, state, region, category, organizer, registrationUrl, dateLabel, prizePool, eligibility } =
    req.body || {};

  if (!title || !registrationUrl) {
    return res.status(400).json({ error: 'Both title and registrationUrl are required.' });
  }

  const created = aggregator.addUserEvent({
    title,
    summary,
    city,
    state,
    region,
    category,
    organizer,
    registrationUrl,
    dateLabel,
    prizePool,
    eligibility,
  });

  return res.status(201).json({ event: created });
});

app.post('/api/refresh', async (_req, res) => {
  const status = await aggregator.refreshNow();
  res.json(status);
});

app.get('/api/social-links', (_req, res) => {
  res.json({ links: SOCIAL_DISCOVERY_LINKS });
});

app.get('/api/integrations', (_req, res) => {
  const configured = {};
  for (const key of INTEGRATION_KEYS) {
    configured[key] = Boolean(process.env[key] && process.env[key].trim().length > 0);
  }
  res.json({ configured });
});

app.post('/api/integrations', async (req, res) => {
  const body = req.body || {};
  const existingLines = fs.existsSync(ENV_FILE)
    ? fs.readFileSync(ENV_FILE, 'utf8').split(/\r?\n/)
    : [];

  const envMap = new Map();
  for (const line of existingLines) {
    if (!line || line.trim().startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx > 0) {
      envMap.set(line.slice(0, eqIdx).trim(), line.slice(eqIdx + 1));
    }
  }

  for (const key of INTEGRATION_KEYS) {
    if (typeof body[key] === 'string') {
      const val = body[key].trim();
      if (val) {
        process.env[key] = val;
        envMap.set(key, val);
      } else {
        delete process.env[key];
        envMap.delete(key);
      }
    }
  }

  const out = Array.from(envMap.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
  fs.writeFileSync(ENV_FILE, out + '\n', 'utf8');

  const status = await aggregator.refreshNow();
  res.json({ ok: true, status });
});

app.get('/api/download/android-project.zip', (_req, res) => {
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', 'attachment; filename="india-kerala-stem-radar-android.zip"');

  const archive = new ZipArchive({ zlib: { level: 6 } });
  archive.on('error', (err) => {
    console.error('[Download ZIP] Error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to package Android project' });
    }
  });

  archive.pipe(res);

  if (fs.existsSync(ANDROID_DIR)) {
    archive.directory(ANDROID_DIR, 'android');
  }
  if (fs.existsSync(path.join(ROOT_DIR, 'capacitor.config.json'))) {
    archive.file(path.join(ROOT_DIR, 'capacitor.config.json'), { name: 'capacitor.config.json' });
  }
  if (fs.existsSync(path.join(ROOT_DIR, 'ANDROID-BUILD-GUIDE.md'))) {
    archive.file(path.join(ROOT_DIR, 'ANDROID-BUILD-GUIDE.md'), { name: 'ANDROID-BUILD-GUIDE.md' });
  }
  archive.file(path.join(ROOT_DIR, 'package.json'), { name: 'package.json' });

  archive.finalize();
});

if (fs.existsSync(DIST_DIR)) {
  app.use(
    express.static(DIST_DIR, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html') || filePath.endsWith('sw.js')) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        }
      },
    })
  );
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[STEM Radar] Backend server listening on http://localhost:${PORT}`);
    aggregator.startScheduler();
  });
}

module.exports = {
  app,
  aggregator,
};
