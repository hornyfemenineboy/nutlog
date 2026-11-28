import { describe, it, expect } from 'vitest';
import {
  calculateStreaks,
  getCurrentStreak,
  getHeatmapData,
  getHeatmapLevel,
  pearsonCorrelation,
  spearmanCorrelation,
  coOccurrenceMatrix,
  correlationMatrix,
  formatDuration,
  daysSince,
} from '@/lib/calc';
import type { Session } from '@/lib/types';

const makeSession = (overrides: Partial<Session> = {}): Session => ({
  id: 's1',
  startedAt: Date.now(),
  endedAt: Date.now() + 60000,
  durationS: 60,
  edgesHeld: 0,
  heldIt: true,
  intensity: 3,
  moodBefore: 3,
  moodAfter: 3,
  note: '',
  mediaId: null,
  tagIds: [],
  source: 'manual',
  ...overrides,
});

describe('calc', () => {
  describe('calculateStreaks', () => {
    it('returns empty array for no sessions', () => {
      expect(calculateStreaks([])).toEqual([]);
    });

    it('creates one streak for consecutive days', () => {
      const now = Date.now();
      const sessions = [
        makeSession({ startedAt: now - 86400000 }),
        makeSession({ startedAt: now }),
      ];
      const streaks = calculateStreaks(sessions);
      expect(streaks.length).toBeGreaterThan(0);
    });
  });

  describe('getCurrentStreak', () => {
    it('returns zero for no sessions', () => {
      expect(getCurrentStreak([])).toEqual({ current: 0, longest: 0, active: false });
    });

    it('counts a streak', () => {
      const now = Date.now();
      const sessions = [
        makeSession({ startedAt: now - 86400000 }),
        makeSession({ startedAt: now }),
      ];
      const result = getCurrentStreak(sessions);
      expect(result.current).toBeGreaterThanOrEqual(1);
    });
  });

  describe('getHeatmapData', () => {
    it('returns array of 371 zeros', () => {
      const data = getHeatmapData([], 2024);
      expect(data.length).toBe(371);
      expect(data.every(v => v === 0)).toBe(true);
    });

    it('counts sessions per day', () => {
      const now = Date.now();
      const sessions = [makeSession({ startedAt: now })];
      const year = new Date(now).getFullYear();
      const data = getHeatmapData(sessions, year);
      expect(data.some(v => v > 0)).toBe(true);
    });
  });

  describe('getHeatmapLevel', () => {
    it('maps counts to levels', () => {
      expect(getHeatmapLevel(0)).toBe(0);
      expect(getHeatmapLevel(1)).toBe(1);
      expect(getHeatmapLevel(2)).toBe(2);
      expect(getHeatmapLevel(5)).toBe(3);
      expect(getHeatmapLevel(10)).toBe(4);
    });
  });

  describe('pearsonCorrelation', () => {
    it('returns 1 for identical arrays', () => {
      const x = [1, 2, 3, 4, 5];
      const y = [1, 2, 3, 4, 5];
      expect(pearsonCorrelation(x, y)).toBeCloseTo(1);
    });

    it('returns -1 for inverse arrays', () => {
      const x = [1, 2, 3, 4, 5];
      const y = [5, 4, 3, 2, 1];
      expect(pearsonCorrelation(x, y)).toBeCloseTo(-1);
    });

    it('returns 0 for insufficient data', () => {
      expect(pearsonCorrelation([1], [2])).toBe(0);
    });
  });

  describe('spearmanCorrelation', () => {
    it('returns 1 for identical arrays', () => {
      const x = [1, 2, 3, 4, 5];
      const y = [1, 2, 3, 4, 5];
      expect(spearmanCorrelation(x, y)).toBeCloseTo(1);
    });
  });

  describe('coOccurrenceMatrix', () => {
    it('computes co-occurrence for tags', () => {
      const sessions = [
        makeSession({ tagIds: ['t1', 't2'] }),
        makeSession({ tagIds: ['t1', 't3'] }),
        makeSession({ tagIds: ['t1', 't2', 't3'] }),
      ];
      const tags = [
        { id: 't1', slug: 't1', label: 't1', color: '#e8564f' },
        { id: 't2', slug: 't2', label: 't2', color: '#e8564f' },
        { id: 't3', slug: 't3', label: 't3', color: '#e8564f' },
      ];
      const matrix = coOccurrenceMatrix(sessions, tags);
      expect(matrix.get('t1')!.get('t2')).toBe(2);
      expect(matrix.get('t1')!.get('t3')).toBe(2);
    });
  });

  describe('correlationMatrix', () => {
    it('computes Pearson and Spearman', () => {
      const data = {
        a: [1, 2, 3, 4, 5],
        b: [1, 2, 3, 4, 5],
        c: [5, 4, 3, 2, 1],
      };
      const matrix = correlationMatrix(data);
      expect(matrix.get('a')!.get('b')!.pearson).toBeCloseTo(1);
      expect(matrix.get('a')!.get('c')!.pearson).toBeCloseTo(-1);
    });
  });

  describe('formatDuration', () => {
    it('formats seconds', () => {
      expect(formatDuration(30)).toBe('30s');
      expect(formatDuration(90)).toBe('1m 30s');
      expect(formatDuration(3661)).toBe('1h 1m 1s');
    });
  });

  describe('daysSince', () => {
    it('returns 0 for now', () => {
      expect(daysSince(Date.now())).toBe(0);
    });

    it('returns days for past dates', () => {
      expect(daysSince(Date.now() - 86400000)).toBe(1);
    });
  });
});