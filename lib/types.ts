export interface Session {
  id: string;
  startedAt: number;
  endedAt: number;
  durationS: number;
  edgesHeld: number;
  heldIt: boolean;
  intensity: 1 | 2 | 3 | 4 | 5;
  moodBefore: 1 | 2 | 3 | 4 | 5;
  moodAfter: 1 | 2 | 3 | 4 | 5;
  note: string;
  mediaId: string | null;
  tagIds: string[];
  source: 'manual' | 'edging' | 'import';
}

export interface Edge {
  id: string;
  sessionId: string;
  at: number;
  holdS: number;
  note: string;
}

export interface Streak {
  id: string;
  startedOn: string;
  endedOn: string | null;
  targetDays: number;
  penalty: string;
  brokeAt: number | null;
  breakReason: string;
  active: boolean;
}

export interface Consumption {
  id: string;
  at: number;
  site: string;
  studio: string;
  category: string;
  minutes: number;
  rating: 1 | 2 | 3 | 4 | 5;
  url: string;
}

export interface JournalEntry {
  id: string;
  at: number;
  title: string;
  bodyMd: string;
  rating: 1 | 2 | 3 | 4 | 5;
  frontmatter: Record<string, unknown>;
}

export interface Tag {
  id: string;
  slug: string;
  label: string;
  color: string;
}

export interface Media {
  id: string;
  kind: 'clip' | 'shot';
  hash: string;
  path: string;
  blob: Blob | null;
  thumbPath: string;
  thumbBlob: Blob | null;
  mime: string;
  bytes: number;
  width: number;
  height: number;
  durationS: number | null;
  title: string;
  notes: string;
  manualLoads: number;
  favorite: boolean;
  externalUrl: string;
  addedAt: number;
  updatedAt: number;
  tagIds: string[];
  published: boolean;
}

export interface Link {
  id: string;
  at: number;
  url: string;
  site: string;
  title: string;
  note: string;
  sessionId: string | null;
  mediaId: string | null;
  tagIds: string[];
  dead: boolean;
}

export interface MoodLog {
  id: string;
  at: number;
  libido: 1 | 2 | 3 | 4 | 5;
  energy: 1 | 2 | 3 | 4 | 5;
  sleepH: number;
  exerciseMin: number;
  caffeineMg: number;
  note: string;
}

export interface Setting {
  key: string;
  value: unknown;
}

export interface Snapshot {
  version: number;
  generatedAt: number;
  sessions: Session[];
  edges: Edge[];
  streaks: Streak[];
  consumption: Consumption[];
  journal: JournalEntry[];
  tags: Tag[];
  media: Omit<Media, 'blob' | 'thumbBlob'>[];
  links: Link[];
  moodLogs: MoodLog[];
}

export interface LocalRecord<T> {
  data: T;
  synced: boolean;
  syncedAt: number | null;
}

export type TableName = 'sessions' | 'edges' | 'streaks' | 'consumption' | 'journal' | 'tags' | 'media' | 'links' | 'moodLogs' | 'settings';

export const TABLE_NAMES: TableName[] = [
  'sessions', 'edges', 'streaks', 'consumption', 'journal',
  'tags', 'media', 'links', 'moodLogs', 'settings',
];