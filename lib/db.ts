import Dexie, { type Table } from 'dexie';
import type { Session, Edge, Streak, Consumption, JournalEntry, Tag, Media, Link, MoodLog, Setting } from '@/lib/types';

const isBrowser = typeof window !== 'undefined' && typeof indexedDB !== 'undefined';

export class NutlogDB extends Dexie {
  sessions!: Table<Session>;
  edges!: Table<Edge>;
  streaks!: Table<Streak>;
  consumption!: Table<Consumption>;
  journal!: Table<JournalEntry>;
  tags!: Table<Tag>;
  media!: Table<Media>;
  links!: Table<Link>;
  moodLogs!: Table<MoodLog>;
  settings!: Table<Setting>;

  constructor() {
    super('nutlog');
    this.version(1).stores({
      sessions: 'id, startedAt, endedAt, durationS, mediaId, *tagIds',
      edges: 'id, sessionId, at, holdS',
      streaks: 'id, startedOn, endedOn, active',
      consumption: 'id, at, site, studio, category',
      journal: 'id, at, *tagIds',
      tags: 'id, slug, label',
      media: 'id, kind, hash, addedAt, favorite, published, *tagIds',
      links: 'id, at, site, url, sessionId, mediaId, dead, *tagIds',
      moodLogs: 'id, at',
      settings: 'key',
    });

    this.version(2).stores({
      sessions: 'id, startedAt, endedAt, durationS, mediaId, *tagIds',
      edges: 'id, sessionId, at, holdS',
      streaks: 'id, startedOn, endedOn, active',
      consumption: 'id, at, site, studio, category',
      journal: 'id, at, *tagIds',
      tags: 'id, slug, label',
      media: 'id, kind, hash, addedAt, favorite, published, *tagIds, externalUrl',
      links: 'id, at, site, url, sessionId, mediaId, dead, *tagIds',
      moodLogs: 'id, at',
      settings: 'key',
    }).upgrade(async (tx) => {
      await tx.table('media').toCollection().modify((media: Media) => {
        if (!media.externalUrl) media.externalUrl = '';
      });
    });

    this.version(3).stores({
      sessions: 'id, startedAt, endedAt, durationS, mediaId, *tagIds',
      edges: 'id, sessionId, at, holdS',
      streaks: 'id, startedOn, endedOn, active',
      consumption: 'id, at, site, studio, category',
      journal: 'id, at, *tagIds',
      tags: 'id, slug, label',
      media: 'id, kind, hash, addedAt, favorite, published, *tagIds, externalUrl',
      links: 'id, at, site, url, sessionId, mediaId, dead, *tagIds',
      moodLogs: 'id, at',
      settings: 'key',
    }).upgrade(async (tx) => {
      await tx.table('sessions').toCollection().modify((session: Session) => {
        if (!session.source) session.source = 'manual';
      });
    });
  }
}

let dbInstance: NutlogDB | null = null;

export function getDb(): NutlogDB {
  if (!isBrowser) {
    throw new Error('Dexie is only available in the browser');
  }
  if (!dbInstance) {
    dbInstance = new NutlogDB();
  }
  return dbInstance;
}

export async function initDB(): Promise<void> {
  if (!isBrowser) return;
  const db = getDb();
  await db.open();
  await persistStorage();
}

async function persistStorage(): Promise<void> {
  if ('storage' in navigator && 'persist' in navigator.storage) {
    try {
      const persisted = await navigator.storage.persist();
      if (persisted) {
        console.log('Storage persisted');
      }
    } catch {
      // Ignore
    }
  }
}

export async function checkStorageQuota(): Promise<{ usage: number; quota: number; percent: number }> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    const estimate = await navigator.storage.estimate();
    const usage = estimate.usage || 0;
    const quota = estimate.quota || 0;
    return { usage, quota, percent: quota > 0 ? Math.round((usage / quota) * 100) : 0 };
  }
  return { usage: 0, quota: 0, percent: 0 };
}