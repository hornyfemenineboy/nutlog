import { z } from 'zod';

export const sessionSchema = z.object({
  id: z.string(),
  startedAt: z.number(),
  endedAt: z.number(),
  durationS: z.number().nonnegative(),
  edgesHeld: z.number().nonnegative(),
  heldIt: z.boolean(),
  intensity: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  moodBefore: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  moodAfter: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  note: z.string(),
  mediaId: z.string().nullable(),
  tagIds: z.array(z.string()),
  source: z.union([z.literal('manual'), z.literal('edging'), z.literal('import')]),
});

export const edgeSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  at: z.number(),
  holdS: z.number().nonnegative(),
  note: z.string(),
});

export const streakSchema = z.object({
  id: z.string(),
  startedOn: z.string(),
  endedOn: z.string().nullable(),
  targetDays: z.number().positive(),
  penalty: z.string(),
  brokeAt: z.number().nullable(),
  breakReason: z.string(),
  active: z.boolean(),
});

export const consumptionSchema = z.object({
  id: z.string(),
  at: z.number(),
  site: z.string(),
  studio: z.string(),
  category: z.string(),
  minutes: z.number().nonnegative(),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  url: z.string(),
});

export const journalSchema = z.object({
  id: z.string(),
  at: z.number(),
  title: z.string(),
  bodyMd: z.string(),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  frontmatter: z.record(z.string(), z.unknown()),
});

export const tagSchema = z.object({
  id: z.string(),
  slug: z.string(),
  label: z.string(),
  color: z.string(),
});

export const mediaSchema = z.object({
  id: z.string(),
  kind: z.union([z.literal('clip'), z.literal('shot')]),
  hash: z.string(),
  path: z.string(),
  thumbPath: z.string(),
  mime: z.string(),
  bytes: z.number().nonnegative(),
  width: z.number().positive(),
  height: z.number().positive(),
  durationS: z.number().nonnegative().nullable(),
  title: z.string(),
  notes: z.string(),
  manualLoads: z.number().nonnegative(),
  favorite: z.boolean(),
  externalUrl: z.string(),
  addedAt: z.number(),
  updatedAt: z.number(),
  tagIds: z.array(z.string()),
  published: z.boolean(),
});

export const linkSchema = z.object({
  id: z.string(),
  at: z.number(),
  url: z.string(),
  site: z.string(),
  title: z.string(),
  note: z.string(),
  sessionId: z.string().nullable(),
  mediaId: z.string().nullable(),
  tagIds: z.array(z.string()),
  dead: z.boolean(),
});

export const moodLogSchema = z.object({
  id: z.string(),
  at: z.number(),
  libido: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  energy: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  sleepH: z.number().nonnegative(),
  exerciseMin: z.number().nonnegative(),
  caffeineMg: z.number().nonnegative(),
  note: z.string(),
});

export const snapshotSchema = z.object({
  version: z.number(),
  generatedAt: z.number(),
  sessions: z.array(sessionSchema),
  edges: z.array(edgeSchema),
  streaks: z.array(streakSchema),
  consumption: z.array(consumptionSchema),
  journal: z.array(journalSchema),
  tags: z.array(tagSchema),
  media: z.array(mediaSchema),
  links: z.array(linkSchema),
  moodLogs: z.array(moodLogSchema),
});

export type ValidatedSnapshot = z.infer<typeof snapshotSchema>;

export function validateSnapshot(data: unknown): ValidatedSnapshot {
  return snapshotSchema.parse(data);
}