import { getDb, checkStorageQuota } from '@/lib/db';
import type { Session, Edge, Streak, Consumption, JournalEntry, Tag, Media, Link, MoodLog, Setting, Snapshot } from '@/lib/types';
import { buildSnapshotFromLocal } from '@/lib/snapshot';

const isServer = typeof window === 'undefined';

let snapshotCache: Snapshot | null = null;

async function loadSnapshot(): Promise<Snapshot> {
  if (snapshotCache) return snapshotCache;

  try {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const res = await fetch(`${basePath}/data/snapshot.json`, { cache: 'no-store' });
    if (res.ok) {
      snapshotCache = await res.json();
    } else {
      snapshotCache = emptySnapshot();
    }
  } catch {
    snapshotCache = emptySnapshot();
  }

  return snapshotCache!;
}

function emptySnapshot(): Snapshot {
  return {
    version: 3,
    generatedAt: Date.now(),
    sessions: [],
    edges: [],
    streaks: [],
    consumption: [],
    journal: [],
    tags: [],
    media: [],
    links: [],
    moodLogs: [],
  };
}

function mergeArrays<T extends { id: string }>(snapshotArr: T[], localArr: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of snapshotArr) map.set(item.id, item);
  for (const item of localArr) map.set(item.id, item);
  return Array.from(map.values());
}

async function localTable<T>(tableName: string): Promise<T[]> {
  if (isServer) return [];
  const db = getDb();
  return db.table(tableName).toArray() as unknown as T[];
}

async function localPut<T>(tableName: string, data: T): Promise<void> {
  if (isServer) return;
  const db = getDb();
  await db.table(tableName).put(data as any);
}

async function localDelete(tableName: string, id: string): Promise<void> {
  if (isServer) return;
  const db = getDb();
  await db.table(tableName).delete(id);
}

async function localWhere(tableName: string, index: string, value: string | number): Promise<any[]> {
  if (isServer) return [];
  const db = getDb();
  return (db.table(tableName) as any)[index](value).toArray();
}

export const repo = {
  async getSnapshot(): Promise<Snapshot> {
    return loadSnapshot();
  },

  async getSessions(): Promise<Session[]> {
    const snap = await loadSnapshot();
    const local = await localTable<Session>('sessions');
    return mergeArrays(snap.sessions, local).sort((a, b) => b.startedAt - a.startedAt);
  },

  async getSession(id: string): Promise<Session | undefined> {
    if (!isServer) {
      try {
        const db = getDb();
        const local = await db.sessions.get(id);
        if (local) return local;
      } catch { /* fall through to snapshot */ }
    }
    const snap = await loadSnapshot();
    return snap.sessions.find(s => s.id === id);
  },

  async addSession(session: Session): Promise<void> {
    await localPut('sessions', session);
  },

  async updateSession(id: string, patch: Partial<Session>): Promise<void> {
    const existing = await this.getSession(id);
    if (!existing) throw new Error('Session not found');
    const updated = { ...existing, ...patch };
    await localPut('sessions', updated);
  },

  async deleteSession(id: string): Promise<void> {
    await localDelete('sessions', id);
    if (!isServer) {
      try {
        const db = getDb();
        await db.edges.where('sessionId').equals(id).delete();
      } catch { /* ignore */ }
    }
  },

  async getEdges(sessionId?: string): Promise<Edge[]> {
    const snap = await loadSnapshot();
    let local: Edge[] = [];
    if (!isServer) {
      try {
        const db = getDb();
        local = sessionId
          ? await db.edges.where('sessionId').equals(sessionId).toArray()
          : await db.edges.toArray();
      } catch { /* ignore */ }
    }
    const all = mergeArrays(snap.edges, local);
    return sessionId ? all.filter(e => e.sessionId === sessionId) : all;
  },

  async addEdge(edge: Edge): Promise<void> {
    await localPut('edges', edge);
  },

  async getStreaks(): Promise<Streak[]> {
    const snap = await loadSnapshot();
    const local = await localTable<Streak>('streaks');
    return mergeArrays(snap.streaks, local).sort((a, b) =>
      (b.active ? 1 : 0) - (a.active ? 1 : 0) ||
      new Date(b.startedOn).getTime() - new Date(a.startedOn).getTime()
    );
  },

  async addStreak(streak: Streak): Promise<void> {
    await localPut('streaks', streak);
  },

  async updateStreak(id: string, patch: Partial<Streak>): Promise<void> {
    if (isServer) throw new Error('Cannot update on server');
    const db = getDb();
    const existing = await db.streaks.get(id);
    if (!existing) throw new Error('Streak not found');
    await db.streaks.put({ ...existing, ...patch });
  },

  async getConsumption(): Promise<Consumption[]> {
    const snap = await loadSnapshot();
    const local = await localTable<Consumption>('consumption');
    return mergeArrays(snap.consumption, local).sort((a, b) => b.at - a.at);
  },

  async addConsumption(c: Consumption): Promise<void> {
    await localPut('consumption', c);
  },

  async getJournal(): Promise<JournalEntry[]> {
    const snap = await loadSnapshot();
    const local = await localTable<JournalEntry>('journal');
    return mergeArrays(snap.journal, local).sort((a, b) => b.at - a.at);
  },

  async addJournal(entry: JournalEntry): Promise<void> {
    await localPut('journal', entry);
  },

  async updateJournal(id: string, patch: Partial<JournalEntry>): Promise<void> {
    if (isServer) throw new Error('Cannot update on server');
    const db = getDb();
    const existing = await db.journal.get(id);
    if (!existing) throw new Error('Journal entry not found');
    await db.journal.put({ ...existing, ...patch });
  },

  async deleteJournal(id: string): Promise<void> {
    if (isServer) return;
    const db = getDb();
    await db.journal.delete(id);
  },

  async getTags(): Promise<Tag[]> {
    const snap = await loadSnapshot();
    const local = await localTable<Tag>('tags');
    return mergeArrays(snap.tags, local);
  },

  async getTag(id: string): Promise<Tag | undefined> {
    if (!isServer) {
      try {
        const db = getDb();
        const local = await db.tags.get(id);
        if (local) return local;
      } catch { /* fall through */ }
    }
    const snap = await loadSnapshot();
    return snap.tags.find(t => t.id === id);
  },

  async getTagBySlug(slug: string): Promise<Tag | undefined> {
    const tags = await this.getTags();
    return tags.find(t => t.slug === slug);
  },

  async addTag(tag: Tag): Promise<void> {
    await localPut('tags', tag);
  },

  async updateTag(id: string, patch: Partial<Tag>): Promise<void> {
    if (isServer) throw new Error('Cannot update on server');
    const db = getDb();
    const existing = await db.tags.get(id);
    if (!existing) throw new Error('Tag not found');
    await db.tags.put({ ...existing, ...patch });
  },

  async deleteTag(id: string): Promise<void> {
    if (isServer) return;
    const db = getDb();
    await db.tags.delete(id);
  },

  async getMedia(): Promise<Media[]> {
    const snap = await loadSnapshot();
    const local = await localTable<Media>('media');
    const merged = mergeArrays(snap.media, local);
    return (merged.map(m => ({
      ...(m as any),
      blob: (m as any).blob || null,
      thumbBlob: (m as any).thumbBlob || null,
    })) as Media[]).sort((a, b) => b.addedAt - a.addedAt);
  },

  async getMediaItem(id: string): Promise<Media | undefined> {
    if (!isServer) {
      try {
        const db = getDb();
        const local = await db.media.get(id);
        if (local) return { ...local, blob: local.blob || null, thumbBlob: local.thumbBlob || null };
      } catch { /* fall through */ }
    }
    const snap = await loadSnapshot();
    const found = snap.media.find(m => m.id === id);
    return found ? { ...found, blob: null, thumbBlob: null } : undefined;
  },

  async addMedia(media: Media): Promise<void> {
    await localPut('media', media);
  },

  async updateMedia(id: string, patch: Partial<Media>): Promise<void> {
    if (isServer) throw new Error('Cannot update on server');
    const db = getDb();
    const existing = await db.media.get(id);
    if (!existing) throw new Error('Media not found');
    await db.media.put({ ...existing, ...patch, updatedAt: Date.now() });
  },

  async deleteMedia(id: string, deleteFile = false): Promise<void> {
    if (isServer) return;
    const db = getDb();
    await db.media.delete(id);
  },

  async incrementMediaLoads(id: string): Promise<void> {
    if (isServer) return;
    const media = await this.getMediaItem(id);
    if (media) {
      await this.updateMedia(id, { manualLoads: media.manualLoads + 1 });
    }
  },

  async getLinks(): Promise<Link[]> {
    const snap = await loadSnapshot();
    const local = await localTable<Link>('links');
    return mergeArrays(snap.links, local).sort((a, b) => b.at - a.at);
  },

  async getLink(id: string): Promise<Link | undefined> {
    if (!isServer) {
      try {
        const db = getDb();
        const local = await db.links.get(id);
        if (local) return local;
      } catch { /* fall through */ }
    }
    const snap = await loadSnapshot();
    return snap.links.find(l => l.id === id);
  },

  async addLink(link: Link): Promise<void> {
    await localPut('links', link);
  },

  async updateLink(id: string, patch: Partial<Link>): Promise<void> {
    if (isServer) throw new Error('Cannot update on server');
    const db = getDb();
    const existing = await db.links.get(id);
    if (!existing) throw new Error('Link not found');
    await db.links.put({ ...existing, ...patch });
  },

  async deleteLink(id: string): Promise<void> {
    if (isServer) return;
    const db = getDb();
    await db.links.delete(id);
  },

  async incrementLinkLoads(id: string): Promise<void> {
    if (isServer) return;
    const link = await this.getLink(id);
    if (link) {
      const loads = (link as Link & { manualLoads?: number }).manualLoads || 0;
      await this.updateLink(id, { manualLoads: loads + 1 } as Partial<Link>);
    }
  },

  async getMoodLogs(): Promise<MoodLog[]> {
    const snap = await loadSnapshot();
    const local = await localTable<MoodLog>('moodLogs');
    return mergeArrays(snap.moodLogs, local).sort((a, b) => b.at - a.at);
  },

  async addMoodLog(log: MoodLog): Promise<void> {
    await localPut('moodLogs', log);
  },

  async getSettings(): Promise<Record<string, unknown>> {
    if (isServer) return {};
    const settings: Record<string, unknown> = {};
    try {
      const db = getDb();
      const local = await db.settings.toArray();
      for (const s of local) settings[s.key] = s.value;
    } catch { /* ignore */ }
    return settings;
  },

  async getSetting(key: string): Promise<unknown> {
    if (isServer) return undefined;
    try {
      const db = getDb();
      const local = await db.settings.get(key);
      if (local) return local.value;
    } catch { /* ignore */ }
    return undefined;
  },

  async setSetting(key: string, value: unknown): Promise<void> {
    if (isServer) return;
    const db = getDb();
    await db.settings.put({ key, value });
  },

  async checkStorageQuota() {
    return checkStorageQuota();
  },

  async clearLocalData(): Promise<void> {
    if (isServer) return;
    const db = getDb();
    await db.transaction('rw', db.tables.map(t => t.name), async () => {
      for (const table of db.tables) {
        await table.clear();
      }
    });
  },

  async exportLocalData(): Promise<Partial<Snapshot>> {
    if (isServer) return {};
    const data: Partial<Snapshot> = {};
    const db = getDb();
    for (const table of db.tables) {
      if (table.name !== 'settings') {
        data[table.name as keyof Snapshot] = await table.toArray() as never;
      }
    }
    return data;
  },

  async importLocalData(data: Partial<Snapshot>, dryRun = false): Promise<{ added: number; errors: string[] }> {
    if (isServer) return { added: 0, errors: ['Cannot import on server'] };
    const errors: string[] = [];
    let added = 0;

    if (dryRun) {
      return { added: 0, errors: ['Dry run only'] };
    }

    const db = getDb();
    await db.transaction('rw', db.tables.map(t => t.name).filter(t => t !== 'settings'), async () => {
      for (const table of db.tables) {
        if (table.name === 'settings') continue;
        const items = data[table.name as keyof Snapshot] as unknown[];
        if (items) {
          for (const item of items) {
            try {
              await table.put(item);
              added++;
            } catch (e) {
              errors.push(`Failed to import ${table.name}: ${e}`);
            }
          }
        }
      }
    });

    return { added, errors };
  },
};