const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  detectRegionAndLocation,
  detectCategory,
  isEventOpenOrUpcoming,
  isRelevantRoboticsEvent,
  makeDedupeKey,
} = require('../server/services/eventClassifier');
const { EventAggregator } = require('../server/services/aggregator');

test('detectRegionAndLocation keeps Bangalore and non-Kerala events out of Kerala', () => {
  const kochi = detectRegionAndLocation('CUSAT Kochi Robotics Hackathon 2027');
  assert.equal(kochi.region, 'kerala');
  assert.equal(kochi.state, 'Kerala');
  assert.equal(kochi.city, 'Kochi / Ernakulam');

  const tvm = detectRegionAndLocation('CET Trivandrum RoboSoccer Championship');
  assert.equal(tvm.region, 'kerala');
  assert.equal(tvm.city, 'Thiruvananthapuram');

  const blr = detectRegionAndLocation('Bengaluru Robotics Championship — Kerala teams invited', 'kerala');
  assert.equal(blr.region, 'india');
  assert.equal(blr.city, 'Bengaluru');

  const mumbai = detectRegionAndLocation('Techfest IIT Bombay Robowars Mumbai incl. Kochi zonals', 'india');
  assert.equal(mumbai.region, 'india');
  assert.equal(mumbai.state, 'Maharashtra');
});

test('detectCategory and relevance filter target robotics competitions only', () => {
  assert.equal(detectCategory('All India RoboWars Combat Bot Challenge'), 'robowars');
  assert.equal(detectCategory('Autonomous Line Follower & Maze Solver'), 'autonomous');
  assert.equal(detectCategory('National Drone Racing Championship'), 'drone');
  assert.equal(detectCategory('World Robot Olympiad India'), 'olympiad');

  assert.equal(isRelevantRoboticsEvent('NIT Calicut Tathva RoboWars Competition'), true);
  assert.equal(isRelevantRoboticsEvent('CIAL deploys robot to assist passengers at Kochi airport'), false);
  assert.equal(isRelevantRoboticsEvent('Annual Poetry & Literature Festival'), false);
});

test('isEventOpenOrUpcoming rejects closed deadlines and completed past-tense news', () => {
  const nowMs = Date.parse('2026-12-02T12:00:00Z');
  assert.equal(
    isEventOpenOrUpcoming(
      {
        title: 'Old RoboWars',
        dateLabel: 'Deadline: 12 Apr 2026',
        deadlineAt: '2026-04-12T12:00:00Z',
        sourceType: 'live-api',
      },
      nowMs
    ),
    false
  );
  assert.equal(
    isEventOpenOrUpcoming(
      {
        title: 'Kerala Students Win National Robotics Competition',
        summary: 'Students won gold last month',
        sourceType: 'live-rss',
        publishedAt: '2026-11-20T00:00:00Z',
      },
      nowMs
    ),
    false
  );
  assert.equal(
    isEventOpenOrUpcoming(
      {
        title: 'Robowars | TECHKRITI | IIT KANPUR',
        dateLabel: 'Deadline: 31 Dec 2026',
        deadlineAt: '2026-12-31T18:00:00Z',
        sourceType: 'live-api',
      },
      nowMs
    ),
    true
  );
});

test('makeDedupeKey normalizes URLs and titles consistently', () => {
  const k1 = makeDedupeKey('Techfest IIT Bombay!', 'https://www.techfest.org/robotics/?ref=1');
  const k2 = makeDedupeKey('techfest iit bombay', 'http://techfest.org/robotics');
  assert.equal(k1, k2);
});

test('EventAggregator loads curated robotics portals and supports user submissions', () => {
  const dataFile = path.join(__dirname, '..', 'server', 'data', 'events.json');
  const hadFile = fs.existsSync(dataFile);
  const backup = hadFile ? fs.readFileSync(dataFile, 'utf8') : null;

  try {
    const agg = new EventAggregator();
    const keralaEvents = agg.queryEvents({ region: 'kerala' });
    assert.ok(keralaEvents.length >= 5, 'Should include curated Kerala robotics portals');

    const added = agg.addUserEvent({
      title: 'Thrissur District RoboWars Expo',
      city: 'Thrissur',
      region: 'kerala',
      category: 'robowars',
      registrationUrl: 'https://example.com/thrissur-robowars',
    });

    assert.equal(added.region, 'kerala');
    const found = agg.queryEvents({ region: 'kerala', q: 'Thrissur' });
    assert.ok(found.some((e) => e.title === 'Thrissur District RoboWars Expo'));
  } finally {
    if (hadFile && backup !== null) {
      fs.writeFileSync(dataFile, backup, 'utf8');
    } else if (fs.existsSync(dataFile)) {
      fs.unlinkSync(dataFile);
    }
  }
});
