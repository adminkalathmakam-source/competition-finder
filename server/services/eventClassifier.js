/**
 * Classifies, normalizes, and deduplicates scraped Robotics Competition events.
 */

const KERALA_KEYWORDS = [
  'kerala',
  'thiruvananthapuram',
  'trivandrum',
  'kochi',
  'cochin',
  'ernakulam',
  'kozhikode',
  'calicut',
  'thrissur',
  'trichur',
  'palakkad',
  'kollam',
  'kannur',
  'kottayam',
  'alappuzha',
  'alleppey',
  'malappuram',
  'pathanamthitta',
  'idukki',
  'wayanad',
  'kasaragod',
  'kscste',
  'ksum',
  'cusat',
  'nit calicut',
  'nitc',
  'tathva',
  'technopark',
  'infopark',
  'cet trivandrum',
  'petrichor',
  'kite kerala',
  'little kites',
  'malabar',
  'travancore',
];

const KERALA_CITIES = [
  ['thiruvananthapuram', 'Thiruvananthapuram'],
  ['trivandrum', 'Thiruvananthapuram'],
  ['kochi', 'Kochi / Ernakulam'],
  ['cochin', 'Kochi / Ernakulam'],
  ['ernakulam', 'Kochi / Ernakulam'],
  ['kozhikode', 'Kozhikode'],
  ['calicut', 'Kozhikode'],
  ['thrissur', 'Thrissur'],
  ['palakkad', 'Palakkad'],
  ['kollam', 'Kollam'],
  ['kannur', 'Kannur'],
  ['kottayam', 'Kottayam'],
  ['alappuzha', 'Alappuzha'],
  ['malappuram', 'Malappuram'],
  ['pathanamthitta', 'Pathanamthitta'],
  ['idukki', 'Idukki'],
  ['wayanad', 'Wayanad'],
  ['kasaragod', 'Kasaragod'],
];

const INDIA_STATES_AND_CITIES = [
  ['bengaluru', 'Bengaluru, Karnataka'],
  ['bangalore', 'Bengaluru, Karnataka'],
  ['mumbai', 'Mumbai, Maharashtra'],
  ['pune', 'Pune, Maharashtra'],
  ['chennai', 'Chennai, Tamil Nadu'],
  ['hyderabad', 'Hyderabad, Telangana'],
  ['new delhi', 'New Delhi, Delhi'],
  ['delhi', 'New Delhi, Delhi'],
  ['noida', 'Noida, Uttar Pradesh'],
  ['gurgaon', 'Gurugram, Haryana'],
  ['gurugram', 'Gurugram, Haryana'],
  ['kolkata', 'Kolkata, West Bengal'],
  ['ahmedabad', 'Ahmedabad, Gujarat'],
  ['jaipur', 'Jaipur, Rajasthan'],
  ['bhubaneswar', 'Bhubaneswar, Odisha'],
  ['guwahati', 'Guwahati, Assam'],
  ['chandigarh', 'Chandigarh, Punjab'],
  ['indore', 'Indore, Madhya Pradesh'],
  ['coimbatore', 'Coimbatore, Tamil Nadu'],
  ['roorkee', 'Roorkee, Uttarakhand'],
  ['kanpur', 'Kanpur, Uttar Pradesh'],
  ['kharagpur', 'Kharagpur, West Bengal'],
  ['iit bombay', 'Mumbai, Maharashtra'],
  ['iit madras', 'Chennai, Tamil Nadu'],
  ['iit delhi', 'New Delhi, Delhi'],
  ['iit kanpur', 'Kanpur, Uttar Pradesh'],
  ['iit roorkee', 'Roorkee, Uttarakhand'],
  ['iit kharagpur', 'Kharagpur, West Bengal'],
  ['iit guwahati', 'Guwahati, Assam'],
  ['iit hyderabad', 'Hyderabad, Telangana'],
  ['madras', 'Chennai, Tamil Nadu'],
  ['bombay', 'Mumbai, Maharashtra'],
  ['karnataka', 'Karnataka'],
  ['tamil nadu', 'Tamil Nadu'],
  ['maharashtra', 'Maharashtra'],
  ['telangana', 'Telangana'],
  ['gujarat', 'Gujarat'],
];

const ROBOTICS_KEYWORDS = [
  'robot',
  'robotics',
  'robowar',
  'robo war',
  'robosoccer',
  'robo soccer',
  'roborace',
  'robo race',
  'line follower',
  'maze solver',
  'sumo bot',
  'sumobot',
  'combat bot',
  'humanoid',
  'autonomous bot',
  'autonomous vehicle',
  'drone racing',
  'uav challenge',
  'quadcopter',
  'mechatronics',
  'e-yantra',
  'eyrc',
  'world robot olympiad',
  'wro',
  'first tech challenge',
  'first lego league',
  'robocup',
  'technoxian',
  'robofest',
  'rover challenge',
];

const COMPETITION_INTENT_KEYWORDS = [
  'competition',
  'competitions',
  'contest',
  'challenge',
  'championship',
  'tournament',
  'olympiad',
  'hackathon',
  'makeathon',
  'buildathon',
  'robowar',
  'robo war',
  'robosoccer',
  'robo soccer',
  'roborace',
  'robo race',
  'line follower',
  'maze solver',
  'sumo bot',
  'sumobot',
  'techfest',
  'tech fest',
  'fest',
  'expo',
  'exhibition',
  'workshop',
  'bootcamp',
  'qualifier',
  'zonal',
  'registration',
  'register',
  'prize',
  'e-yantra',
  'eyrc',
  'wro',
  'technoxian',
  'robofest',
  'first tech',
  'first lego',
  'robocup',
];

const PAST_COMPLETED_PATTERNS = [
  /\bwon\b/i,
  /\bwins\b/i,
  /\bbag(s|ged)?\s+(gold|silver|bronze|first|1st|title|prize|award)/i,
  /\bcompeted\b/i,
  /\bconcluded\b/i,
  /\bwinners?\s+of\b/i,
  /\bclinched\b/i,
  /\bcrowned\b/i,
  /\bregistration(s)?\s+closed\b/i,
  /\bentries\s+closed\b/i,
  /\bdeadline\s+(has\s+)?passed\b/i,
];

const UPCOMING_INTENT_PATTERNS = [
  /\bupcoming\b/i,
  /\bregister\b/i,
  /\bregistration(s)?\b/i,
  /\bopen\b/i,
  /\binvit(ed|ing)\b/i,
  /\bapply\b/i,
  /\bapplications\b/i,
  /\bscheduled\b/i,
  /\bto\s+host\b/i,
  /\bto\s+be\s+held\b/i,
  /\bset\s+to\b/i,
  /\bentries\s+open\b/i,
  /\bcall\s+for\b/i,
  /\b2027\b/i,
];

const NON_INDIA_COUNTRIES_CITIES = [
  'zimbabwe',
  'vietnam',
  'kennett',
  'killeen',
  'conway daily',
  'temple daily',
  'texas',
  'california',
  'africa',
  'nigeria',
  'singapore',
  'malaysia',
  'philippines',
  'indonesia',
  'pakistan',
  'nepal',
  'bangladesh',
  'sri lanka',
  'united kingdom',
  'canada',
  'australia',
];

function stripHtml(text = '') {
  return String(text)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function isRelevantRoboticsEvent(text = '') {
  const lower = text.toLowerCase();
  const hasRobotics = ROBOTICS_KEYWORDS.some((kw) => lower.includes(kw));
  const hasCompetition = COMPETITION_INTENT_KEYWORDS.some((kw) => lower.includes(kw));
  return hasRobotics && hasCompetition;
}

function isIndiaOrOnlineText(text = '') {
  const lower = text.toLowerCase();
  const hasForeign = NON_INDIA_COUNTRIES_CITIES.some((c) => lower.includes(c));
  if (!hasForeign) return true;
  return /\bindia\b|\bkerala\b/i.test(lower);
}

function isEventOpenOrUpcoming(ev = {}, nowMs = Date.now()) {
  if (!ev) return false;

  // Curated annual portals and user-submitted entries remain unless explicitly expired by deadlineAt
  if (ev.deadlineAt) {
    const deadlineMs = Date.parse(ev.deadlineAt);
    if (!Number.isNaN(deadlineMs) && deadlineMs < nowMs) {
      return false;
    }
  }

  // Also parse "Deadline: 12 Apr 2026" style labels if deadlineAt wasn't stored
  if (typeof ev.dateLabel === 'string' && ev.dateLabel.startsWith('Deadline:')) {
    const parsedLabelMs = Date.parse(ev.dateLabel.replace(/^Deadline:\s*/i, ''));
    if (!Number.isNaN(parsedLabelMs)) {
      // Treat deadline day as valid through end of that day (+ 24h)
      if (parsedLabelMs + 86_400_000 < nowMs) {
        return false;
      }
    }
  }

  const text = `${ev.title || ''} ${ev.summary || ''}`;

  // Never keep explicitly closed/completed events
  if (PAST_COMPLETED_PATTERNS.some((rx) => rx.test(text))) {
    return false;
  }

  if (ev.sourceType === 'live-rss') {
    if (!isIndiaOrOnlineText(text)) return false;

    const pubMs = Date.parse(ev.publishedAt || '');
    const ageDays = Number.isNaN(pubMs) ? 0 : (nowMs - pubMs) / 86_400_000;
    const hasUpcoming = UPCOMING_INTENT_PATTERNS.some((rx) => rx.test(text));

    // Only keep RSS items if they look upcoming/open and are recent (<= 21 days)
    if (!hasUpcoming) return false;
    if (ageDays > 21) return false;
  }

  return true;
}

function detectRegionAndLocation(text = '', explicitRegion = '') {
  const lower = text.toLowerCase();

  if (explicitRegion === 'india') {
    for (const [needle, label] of INDIA_STATES_AND_CITIES) {
      if (lower.includes(needle)) {
        const parts = label.split(', ');
        return {
          region: 'india',
          state: parts[1] || parts[0],
          city: parts[0],
        };
      }
    }
    return { region: 'india', state: 'India', city: 'Pan-India' };
  }

  let matchedOutsideKerala = null;
  for (const [needle, label] of INDIA_STATES_AND_CITIES) {
    if (lower.includes(needle)) {
      const parts = label.split(', ');
      matchedOutsideKerala = {
        region: 'india',
        state: parts[1] || parts[0],
        city: parts[0],
      };
      break;
    }
  }

  const hasKeralaKeyword = KERALA_KEYWORDS.some((kw) => lower.includes(kw));

  if ((explicitRegion === 'kerala' || hasKeralaKeyword) && !matchedOutsideKerala) {
    for (const [needle, cityName] of KERALA_CITIES) {
      if (lower.includes(needle)) {
        return { region: 'kerala', state: 'Kerala', city: cityName };
      }
    }
    return { region: 'kerala', state: 'Kerala', city: 'Kerala (Statewide)' };
  }

  if (matchedOutsideKerala) {
    return matchedOutsideKerala;
  }

  return { region: 'india', state: 'India', city: 'Pan-India' };
}

function detectCategory(text = '') {
  const lower = text.toLowerCase();
  if (
    lower.includes('robowar') ||
    lower.includes('robo war') ||
    lower.includes('combat') ||
    lower.includes('robosoccer') ||
    lower.includes('robo soccer') ||
    lower.includes('sumo') ||
    lower.includes('roborace')
  ) {
    return 'robowars';
  }
  if (
    lower.includes('drone') ||
    lower.includes('uav') ||
    lower.includes('quadcopter') ||
    lower.includes('aero')
  ) {
    return 'drone';
  }
  if (
    lower.includes('line follower') ||
    lower.includes('maze') ||
    lower.includes('autonomous') ||
    lower.includes('ros') ||
    lower.includes('e-yantra') ||
    lower.includes('eyrc') ||
    lower.includes('rover')
  ) {
    return 'autonomous';
  }
  if (
    lower.includes('olympiad') ||
    lower.includes('wro') ||
    lower.includes('first tech') ||
    lower.includes('lego') ||
    lower.includes('school') ||
    lower.includes('kite')
  ) {
    return 'olympiad';
  }
  return 'robotics';
}

function extractTags(text = '', region = 'india', category = 'robotics') {
  const lower = text.toLowerCase();
  const tags = new Set();
  tags.add(region === 'kerala' ? 'Kerala' : 'All India');
  tags.add('Robotics');

  const tagMap = [
    ['robowar', 'RoboWars'],
    ['robosoccer', 'RoboSoccer'],
    ['line follower', 'Line Follower'],
    ['autonomous', 'Autonomous'],
    ['drone', 'Drones / UAV'],
    ['ros', 'ROS'],
    ['arduino', 'Arduino / Embedded'],
    ['school', 'School'],
    ['college', 'College'],
    ['iit', 'IIT'],
    ['nit', 'NIT'],
    ['wro', 'WRO'],
    ['technoxian', 'Technoxian'],
  ];

  for (const [needle, label] of tagMap) {
    if (lower.includes(needle)) {
      tags.add(label);
    }
  }

  if (category === 'robowars') tags.add('RoboWars');
  if (category === 'drone') tags.add('Drones / UAV');
  if (category === 'autonomous') tags.add('Autonomous');

  return Array.from(tags).slice(0, 6);
}

function makeDedupeKey(title = '', url = '') {
  const cleanTitle = stripHtml(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .slice(0, 80);
  const cleanUrl = String(url || '')
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, '')
    .split('?')[0]
    .replace(/\/+$/, '');
  return `${cleanTitle}::${cleanUrl}`;
}

function formatDateBadge(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return 'Upcoming / Latest';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function normalizeEvent(raw = {}) {
  const title = stripHtml(raw.title || 'Untitled Robotics Competition');
  const summary = stripHtml(
    raw.summary || raw.description || 'Details available on the official competition page.'
  );
  const combined = `${title} ${summary} ${raw.city || ''} ${raw.state || ''} ${raw.organizer || ''}`;

  const loc = detectRegionAndLocation(combined, raw.region);
  const category = raw.category || detectCategory(combined);
  const tags =
    Array.isArray(raw.tags) && raw.tags.length > 0
      ? raw.tags
      : extractTags(combined, loc.region, category);

  const publishedAt = raw.publishedAt || raw.discoveredAt || new Date().toISOString();
  const timestamp = Date.parse(publishedAt) || Date.now();

  return {
    id:
      raw.id ||
      `evt-${Buffer.from(makeDedupeKey(title, raw.registrationUrl || raw.url || ''))
        .toString('base64url')
        .slice(0, 20)}`,
    title,
    summary: summary.slice(0, 420),
    category,
    region: loc.region,
    state: raw.state || loc.state,
    city: raw.city || loc.city,
    organizer: stripHtml(raw.organizer || raw.sourceName || 'Verified Robotics Organizer'),
    eligibility: raw.eligibility || 'Open / Check Official Link',
    dateLabel: raw.dateLabel || formatDateBadge(publishedAt),
    deadlineAt: raw.deadlineAt || null,
    publishedAt,
    sortTimestamp: timestamp,
    registrationUrl: raw.registrationUrl || raw.url || '#',
    sourceName: raw.sourceName || 'Web Feed',
    sourceType: raw.sourceType || 'live-rss',
    prizePool: raw.prizePool || 'See Official Page',
    tags,
    discoveredAt: raw.discoveredAt || new Date().toISOString(),
  };
}

module.exports = {
  stripHtml,
  isRelevantRoboticsEvent,
  isRelevantStemEvent: isRelevantRoboticsEvent,
  isEventOpenOrUpcoming,
  detectRegionAndLocation,
  detectCategory,
  makeDedupeKey,
  normalizeEvent,
};
