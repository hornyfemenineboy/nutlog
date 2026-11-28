import { getDb } from '@/lib/db';
import type { Snapshot } from '@/lib/types';
import { validateSnapshot } from '@/lib/validation';

export async function buildSnapshotFromLocal(): Promise<Snapshot> {
  const db = getDb();
  const sessions = await db.sessions.toArray();
  const edges = await db.edges.toArray();
  const streaks = await db.streaks.toArray();
  const consumption = await db.consumption.toArray();
  const journal = await db.journal.toArray();
  const tags = await db.tags.toArray();
  const media = await db.media.toArray();
  const links = await db.links.toArray();
  const moodLogs = await db.moodLogs.toArray();

  // Strip blobs from media for snapshot
  const mediaSnapshot = media.map((m) => ({
    id: m.id,
    kind: m.kind,
    hash: m.hash,
    path: m.path,
    blob: null,
    thumbPath: m.thumbPath,
    thumbBlob: null,
    mime: m.mime,
    bytes: m.bytes,
    width: m.width,
    height: m.height,
    durationS: m.durationS,
    title: m.title,
    notes: m.notes,
    manualLoads: m.manualLoads,
    favorite: m.favorite,
    externalUrl: m.externalUrl,
    addedAt: m.addedAt,
    updatedAt: m.updatedAt,
    tagIds: m.tagIds,
    published: true,
  }));

  const snapshot: Snapshot = {
    version: 3,
    generatedAt: Date.now(),
    sessions,
    edges,
    streaks,
    consumption,
    journal,
    tags,
    media: mediaSnapshot as unknown as Snapshot['media'],
    links,
    moodLogs,
  };

  return validateSnapshot(snapshot);
}

export async function publishSnapshot(): Promise<{
  snapshot: Snapshot;
  filesToCopy: { path: string; bytes: number }[];
  bytesToCopy: number;
  recordsAdded: number;
}> {
  const snapshot = await buildSnapshotFromLocal();
  const db = getDb();
  const media = await db.media.toArray();
  const unpublished = media.filter((m) => !m.published && m.blob);

  const filesToCopy = unpublished.map((m) => ({
    path: m.path,
    bytes: m.bytes,
  }));

  const bytesToCopy = filesToCopy.reduce((sum: number, f: { bytes: number }) => sum + f.bytes, 0);
  const recordsAdded = snapshot.sessions.length + snapshot.media.length + snapshot.links.length;

  return { snapshot, filesToCopy, bytesToCopy, recordsAdded };
}

export function getExplicitTitles(snapshot: Snapshot): string[] {
  const titles: string[] = [];
  for (const m of snapshot.media) {
    if (m.title.toLowerCase().includes('cum') || m.title.toLowerCase().includes('load')) {
      titles.push(m.title);
    }
  }
  return titles.slice(0, 3);
}