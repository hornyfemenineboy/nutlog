import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const TAGS = [
  { id: 'tag-1', slug: 'edging', label: 'edging', color: '#e8564f' },
  { id: 'tag-2', slug: 'porn', label: 'porn', color: '#e8564f' },
  { id: 'tag-3', slug: 'quickie', label: 'quickie', color: '#e8564f' },
  { id: 'tag-4', slug: 'slow', label: 'slow', color: '#e8564f' },
  { id: 'tag-5', slug: 'toys', label: 'toys', color: '#e8564f' },
  { id: 'tag-6', slug: 'outdoor', label: 'outdoor', color: '#e8564f' },
  { id: 'tag-7', slug: 'morning', label: 'morning', color: '#e8564f' },
  { id: 'tag-8', slug: 'night', label: 'night', color: '#e8564f' },
];

const LINKS = [
  { url: 'https://pornhub.com/view_video.php?viewkey=abc123', site: 'pornhub.com', title: 'Amateur couple morning', tagIds: ['tag-1', 'tag-7'] },
  { url: 'https://xvideos.com/video456', site: 'xvideos.com', title: 'Solo edging session', tagIds: ['tag-1', 'tag-8'] },
  { url: 'https://xhamster.com/video789', site: 'xhamster.com', title: 'Quickie in the shower', tagIds: ['tag-3', 'tag-7'] },
  { url: 'https://onlyfans.com/user/posts/123', site: 'onlyfans.com', title: 'Premium content', tagIds: ['tag-2', 'tag-4'] },
];

const now = Date.now();
const oneDay = 86400000;

const sessions: any[] = [];
for (let i = 0; i < 40; i++) {
  const daysAgo = Math.floor(Math.random() * 60);
  const startedAt = now - daysAgo * oneDay - Math.floor(Math.random() * 86400000);
  const durationS = 120 + Math.floor(Math.random() * 1800);
  const edgesHeld = Math.floor(Math.random() * 6);
  const heldIt = Math.random() > 0.3;
  const tagIds = TAGS.slice(0, Math.floor(Math.random() * 3) + 1).map(t => t.id);
  
  sessions.push({
    id: `session-${i + 1}`,
    startedAt,
    endedAt: startedAt + durationS * 1000,
    durationS,
    edgesHeld,
    heldIt,
    intensity: Math.floor(Math.random() * 5) + 1,
    moodBefore: Math.floor(Math.random() * 5) + 1,
    moodAfter: Math.floor(Math.random() * 5) + 1,
    note: i % 5 === 0 ? 'Good one.' : '',
    mediaId: null,
    tagIds,
    source: 'manual',
  });
}

const media: any[] = [
  {
    id: 'media-1',
    kind: 'clip',
    hash: 'abc123def456',
    path: '/media/clip-1.mp4',
    thumbPath: '/media/clip-1-thumb.jpg',
    mime: 'video/mp4',
    bytes: 45000000,
    width: 1920,
    height: 1080,
    durationS: 320,
    title: 'morning session',
    notes: '',
    manualLoads: 3,
    favorite: true,
    externalUrl: '',
    addedAt: now - 10 * oneDay,
    updatedAt: now - 10 * oneDay,
    tagIds: ['tag-1', 'tag-7'],
    published: true,
  },
  {
    id: 'media-2',
    kind: 'shot',
    hash: 'def456ghi789',
    path: '/media/shot-1.jpg',
    thumbPath: '/media/shot-1-thumb.jpg',
    mime: 'image/jpeg',
    bytes: 2500000,
    width: 2048,
    height: 1536,
    durationS: null,
    title: 'after shower',
    notes: '',
    manualLoads: 7,
    favorite: false,
    externalUrl: '',
    addedAt: now - 5 * oneDay,
    updatedAt: now - 5 * oneDay,
    tagIds: ['tag-3'],
    published: true,
  },
];

const consumption: any[] = [
  {
    id: 'consumption-1',
    at: now - 2 * oneDay,
    site: 'pornhub.com',
    studio: 'amateur',
    category: 'solo',
    minutes: 15,
    rating: 4,
    url: 'https://pornhub.com/view_video.php?viewkey=abc123',
  },
];

const snapshot = {
  version: 3,
  generatedAt: now,
  sessions,
  edges: [],
  streaks: [],
  consumption,
  journal: [],
  tags: TAGS,
  media,
  links: LINKS.map((l, i) => ({
    id: `link-${i + 1}`,
    at: now - (i + 1) * oneDay,
    url: l.url,
    site: l.site,
    title: l.title,
    note: '',
    sessionId: null,
    mediaId: null,
    tagIds: l.tagIds,
    dead: false,
  })),
  moodLogs: [],
};

const publicDir = join(process.cwd(), 'public');
const dataDir = join(publicDir, 'data');
mkdirSync(dataDir, { recursive: true });

writeFileSync(join(dataDir, 'snapshot.json'), JSON.stringify(snapshot, null, 2));

console.log('Seed written to public/data/snapshot.json');
console.log(`Sessions: ${sessions.length}, Tags: ${TAGS.length}, Media: ${media.length}, Links: ${LINKS.length}`);