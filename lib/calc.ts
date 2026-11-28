import type { Session, Edge, Streak, Consumption, Tag, Media, Link, MoodLog } from '@/lib/types';

export function calculateStreaks(sessions: Session[], tolerance = 1): Streak[] {
  const sessionsByDay = new Map<string, number>();
  for (const s of sessions) {
    const day = new Date(s.startedAt).toISOString().split('T')[0];
    sessionsByDay.set(day, (sessionsByDay.get(day) || 0) + 1);
  }
  
  const sortedDays = Array.from(sessionsByDay.keys()).sort();
  if (sortedDays.length === 0) return [];
  
  const streaks: Streak[] = [];
  let streakStart = sortedDays[0];
  let currentStreakDays = 1;
  let streakId = 1;
  
  for (let i = 1; i < sortedDays.length; i++) {
    const prev = new Date(sortedDays[i - 1]);
    const curr = new Date(sortedDays[i]);
    const diff = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diff <= tolerance + 1) {
      currentStreakDays++;
    } else {
      streaks.push({
        id: `streak-${streakId++}`,
        startedOn: streakStart,
        endedOn: sortedDays[i - 1],
        targetDays: 7,
        penalty: '',
        brokeAt: new Date(sortedDays[i - 1]).getTime() + 86400000,
        breakReason: `Gap of ${diff} days`,
        active: false,
      });
      streakStart = sortedDays[i];
      currentStreakDays = 1;
    }
  }
  
  streaks.push({
    id: `streak-${streakId}`,
    startedOn: streakStart,
    endedOn: sortedDays[sortedDays.length - 1],
    targetDays: 7,
    penalty: '',
    brokeAt: null,
    breakReason: '',
    active: true,
  });
  
  return streaks;
}

export function getCurrentStreak(sessions: Session[], tolerance = 1): { current: number; longest: number; active: boolean } {
  const sessionsByDay = new Map<string, number>();
  for (const s of sessions) {
    const day = new Date(s.startedAt).toISOString().split('T')[0];
    sessionsByDay.set(day, (sessionsByDay.get(day) || 0) + 1);
  }
  
  const sortedDays = Array.from(sessionsByDay.keys()).sort();
  if (sortedDays.length === 0) return { current: 0, longest: 0, active: false };
  
  let longest = 1;
  let current = 1;
  let max = 1;
  
  for (let i = 1; i < sortedDays.length; i++) {
    const prev = new Date(sortedDays[i - 1]);
    const curr = new Date(sortedDays[i]);
    const diff = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diff <= tolerance + 1) {
      current++;
      max = Math.max(max, current);
    } else {
      current = 1;
    }
  }
  
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const active = sessionsByDay.has(today) || sessionsByDay.has(yesterday);
  
  return { current, longest: max, active };
}

export function getHeatmapData(sessions: Session[], year: number): number[] {
  const start = new Date(year, 0, 1);
  const end = new Date(year + 1, 0, 1);
  const data = new Array(53 * 7).fill(0);
  
  for (const s of sessions) {
    const date = new Date(s.startedAt);
    if (date >= start && date < end) {
      const week = Math.floor((date.getTime() - start.getTime()) / (7 * 86400000));
      const day = date.getDay();
      const index = week * 7 + day;
      if (index >= 0 && index < data.length) {
        data[index]++;
      }
    }
  }
  
  return data;
}

export function getHeatmapLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count === 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

export function aggregateByTag(sessions: Session[], tags: Tag[]): Map<string, { count: number; totalDuration: number; avgIntensity: number }> {
  const map = new Map<string, { count: number; totalDuration: number; totalIntensity: number }>();
  
  for (const s of sessions) {
    for (const tagId of s.tagIds) {
      const existing = map.get(tagId) || { count: 0, totalDuration: 0, totalIntensity: 0 };
      existing.count++;
      existing.totalDuration += s.durationS;
      existing.totalIntensity += s.intensity;
      map.set(tagId, existing);
    }
  }
  
  const result = new Map<string, { count: number; totalDuration: number; avgIntensity: number }>();
  for (const [tagId, data] of map) {
    result.set(tagId, {
      count: data.count,
      totalDuration: data.totalDuration,
      avgIntensity: data.totalIntensity / data.count,
    });
  }
  
  return result;
}

export function coOccurrenceMatrix(sessions: Session[], tags: Tag[]): Map<string, Map<string, number>> {
  const matrix = new Map<string, Map<string, number>>();
  const tagIds = tags.map(t => t.id);
  
  for (const tagId of tagIds) {
    matrix.set(tagId, new Map());
  }
  
  for (const s of sessions) {
    const sessionTags = s.tagIds.filter(id => tagIds.includes(id));
    for (let i = 0; i < sessionTags.length; i++) {
      for (let j = i + 1; j < sessionTags.length; j++) {
        const a = sessionTags[i];
        const b = sessionTags[j];
        const mapA = matrix.get(a)!;
        const mapB = matrix.get(b)!;
        mapA.set(b, (mapA.get(b) || 0) + 1);
        mapB.set(a, (mapB.get(a) || 0) + 1);
      }
    }
  }
  
  return matrix;
}

export function labelPropagationClusters(
  tags: Tag[], 
  matrix: Map<string, Map<string, number>>, 
  threshold = 0.1
): Map<string, number> {
  const labels = new Map<string, number>();
  let nextLabel = 0;
  const tagIds = tags.map(t => t.id);
  
  for (const tagId of tagIds) {
    const neighbors = matrix.get(tagId);
    if (!neighbors || neighbors.size === 0) {
      labels.set(tagId, nextLabel++);
      continue;
    }
    
    let bestNeighbor = tagId;
    let bestWeight = 0;
    for (const [neighbor, weight] of neighbors) {
      if (weight > bestWeight) {
        bestWeight = weight;
        bestNeighbor = neighbor;
      }
    }
    
    if (bestWeight >= threshold * tagIds.length) {
      if (labels.has(bestNeighbor)) {
        labels.set(tagId, labels.get(bestNeighbor)!);
      } else {
        labels.set(tagId, nextLabel);
        labels.set(bestNeighbor, nextLabel);
        nextLabel++;
      }
    } else {
      labels.set(tagId, nextLabel++);
    }
  }
  
  return labels;
}

export function pearsonCorrelation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return 0;
  
  const sumX = x.slice(0, n).reduce((a, b) => a + b, 0);
  const sumY = y.slice(0, n).reduce((a, b) => a + b, 0);
  const sumXY = x.slice(0, n).reduce((a, b, i) => a + b * y[i], 0);
  const sumX2 = x.slice(0, n).reduce((a, b) => a + b * b, 0);
  const sumY2 = y.slice(0, n).reduce((a, b) => a + b * b, 0);
  
  const num = n * sumXY - sumX * sumY;
  const den = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  
  return den === 0 ? 0 : num / den;
}

export function spearmanCorrelation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return 0;
  
  const rankX = rankArray(x.slice(0, n));
  const rankY = rankArray(y.slice(0, n));
  
  return pearsonCorrelation(rankX, rankY);
}

function rankArray(arr: number[]): number[] {
  const indexed = arr.map((v, i) => ({ v, i }));
  indexed.sort((a, b) => a.v - b.v);
  
  const ranks = new Array(arr.length);
  for (let i = 0; i < indexed.length; i++) {
    ranks[indexed[i].i] = i + 1;
  }
  
  return ranks;
}

export function correlationMatrix(
  data: Record<string, number[]>
): Map<string, Map<string, { pearson: number; spearman: number }>> {
  const keys = Object.keys(data);
  const matrix = new Map<string, Map<string, { pearson: number; spearman: number }>>();
  
  for (const key of keys) {
    matrix.set(key, new Map());
  }
  
  for (let i = 0; i < keys.length; i++) {
    for (let j = i; j < keys.length; j++) {
      const k1 = keys[i];
      const k2 = keys[j];
      const p = pearsonCorrelation(data[k1], data[k2]);
      const s = spearmanCorrelation(data[k1], data[k2]);
      matrix.get(k1)!.set(k2, { pearson: p, spearman: s });
      matrix.get(k2)!.set(k1, { pearson: p, spearman: s });
    }
  }
  
  return matrix;
}

export function getWeeklyAggregates(sessions: Session[]): Map<string, { count: number; totalDuration: number; edgesHeld: number }> {
  const map = new Map<string, { count: number; totalDuration: number; edgesHeld: number }>();
  
  for (const s of sessions) {
    const date = new Date(s.startedAt);
    const year = date.getFullYear();
    const week = Math.ceil((date.getTime() - new Date(year, 0, 1).getTime()) / (7 * 86400000));
    const key = `${year}-W${String(week).padStart(2, '0')}`;
    
    const existing = map.get(key) || { count: 0, totalDuration: 0, edgesHeld: 0 };
    existing.count++;
    existing.totalDuration += s.durationS;
    existing.edgesHeld += s.edgesHeld;
    map.set(key, existing);
  }
  
  return map;
}

export function getMonthlyAggregates(sessions: Session[]): Map<string, { count: number; totalDuration: number }> {
  const map = new Map<string, { count: number; totalDuration: number }>();
  
  for (const s of sessions) {
    const date = new Date(s.startedAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    const existing = map.get(key) || { count: 0, totalDuration: 0 };
    existing.count++;
    existing.totalDuration += s.durationS;
    map.set(key, existing);
  }
  
  return map;
}

export function getTagLoads(media: Media[], sessions: Session[], links: Link[]): Map<string, number> {
  const loads = new Map<string, number>();
  
  for (const m of media) {
    let count = m.manualLoads;
    for (const s of sessions) {
      if (s.mediaId === m.id) count++;
    }
    for (const l of links) {
      if (l.mediaId === m.id) count++;
    }
    loads.set(m.id, count);
  }
  
  for (const l of links) {
    let count = (l as Link & { manualLoads?: number }).manualLoads || 0;
    for (const s of sessions) {
      if (s.id === l.sessionId) count++;
    }
    loads.set(l.id, count);
  }
  
  return loads;
}

export function getTopDomain(links: Link[]): { domain: string; count: number } | null {
  const domainCounts = new Map<string, number>();
  
  for (const l of links) {
    try {
      const url = new URL(l.url);
      const domain = url.hostname.replace('www.', '');
      domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
    } catch {
      // Invalid URL
    }
  }
  
  let maxDomain = '';
  let maxCount = 0;
  for (const [domain, count] of domainCounts) {
    if (count > maxCount) {
      maxCount = count;
      maxDomain = domain;
    }
  }
  
  return maxCount > 0 ? { domain: maxDomain, count: maxCount } : null;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes < 60) return `${minutes}m ${secs}s`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m ${secs}s`;
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function daysSince(timestamp: number): number {
  const diff = Date.now() - timestamp;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getIntensityLabel(intensity: 1 | 2 | 3 | 4 | 5): string {
  const labels = ['', 'gentle', 'moderate', 'firm', 'intense', 'brutal'];
  return labels[intensity] || String(intensity);
}

export function getMoodLabel(mood: 1 | 2 | 3 | 4 | 5): string {
  const labels = ['', 'flat', 'low', 'neutral', 'high', 'desperate'];
  return labels[mood] || String(mood);
}