'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { initDB } from '@/lib/db';
import { repo } from '@/lib/repo';
import { formatDateTime, daysSince, formatDuration, formatBytes } from '@/lib/format';
import { LEXICON } from '@/lib/lexicon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Chip } from '@/components/ui/chip';
import { Dialog } from '@/components/ui/dialog';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { ToastProvider, useToast } from '@/components/ui/toast-provider';
import type { Session, Media } from '@/lib/types';

const INTENSITY_LABELS = ['', 'gentle', 'moderate', 'firm', 'intense', 'brutal'];
const MOOD_LABELS = ['', 'flat', 'low', 'neutral', 'high', 'desperate'];

function generateId() {
  return crypto.randomUUID();
}

function formatTimeForInput(date: Date = new Date()): string {
  return date.toISOString().slice(0, 16);
}

function parseDurationInput(val: string): number {
  const parts = val.split(':');
  if (parts.length === 2) return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  if (parts.length === 3) return parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
  const seconds = parseInt(val);
  return isNaN(seconds) ? 0 : seconds;
}

function formatDurationForInput(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const OUTCOME_OPTIONS = [
  { value: 'came', label: 'came' },
  { value: 'held', label: 'held it' },
];

const EDGES_OPTIONS = [0,1,2,3,4,5,6,7,8,9,10].map(n => ({ value: String(n), label: String(n) }));
const INTENSITY_OPTIONS = [1,2,3,4,5].map(n => ({ value: String(n), label: `${n} — ${INTENSITY_LABELS[n]}` }));
const MOOD_OPTIONS = [1,2,3,4,5].map(n => ({ value: String(n), label: `${n} — ${MOOD_LABELS[n]}` }));

export default function DashboardPage() {
  const [isReady, setIsReady] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [tags, setTags] = useState<Array<{id:string;slug:string;label:string;color:string}>>([]);
  const [mediaItems, setMediaItems] = useState<Media[]>([]);
  const [links, setLinks] = useState<Array<{id:string;at:number;url:string;site:string;title:string;note:string;sessionId:string|null;mediaId:string|null;tagIds:string[];dead:boolean}>>([]);
  const [streaks, setStreaks] = useState<any[]>([]);
  const [storageInfo, setStorageInfo] = useState<{ usage: number; quota: number; percent: number }>({ usage: 0, quota: 0, percent: 0 });
  
  const [showLogSheet, setShowLogSheet] = useState(false);
  const [showMediaSheet, setShowMediaSheet] = useState(false);
  const [showLinkSheet, setShowLinkSheet] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [publishDiff, setPublishDiff] = useState<{
    sessionsAdded: number;
    mediaAdded: number;
    linksAdded: number;
    tagsAdded: number;
    mediaFiles: Array<{id: string; title: string; kind: string; bytes: number}>;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<'sessions' | 'media' | 'links' | 'heatmap' | 'stats'>('sessions');
  
  const toast = useToast();

  const logForm = useRef({
    startedAt: formatTimeForInput(),
    endedAt: '',
    durationS: 0,
    edgesHeld: 0,
    heldIt: false,
    intensity: 3 as 1|2|3|4|5,
    moodBefore: 3 as 1|2|3|4|5,
    moodAfter: 3 as 1|2|3|4|5,
    note: '',
    tagIds: [] as string[],
    mediaId: '',
    source: 'manual' as const,
  });

  const mediaForm = useRef({
    file: null as File | null,
    preview: '',
    title: '',
    notes: '',
    tagIds: [] as string[],
    favorite: false,
    externalUrl: '',
  });

  const linkForm = useRef({
    url: '',
    title: '',
    note: '',
    site: '',
    tagIds: [] as string[],
    sessionId: '',
    mediaId: '',
  });

  const newTagName = useRef('');

  async function loadAllData() {
    await initDB();
    const [s, t, m, l, st, si] = await Promise.all([
      repo.getSessions(),
      repo.getTags(),
      repo.getMedia(),
      repo.getLinks(),
      repo.getStreaks(),
      repo.checkStorageQuota(),
    ]);
    setSessions(s);
    setTags(t);
    setMediaItems(m);
    setLinks(l);
    setStreaks(st);
    setStorageInfo(si);
    setIsReady(true);
  }

  useEffect(() => {
    loadAllData();
  }, []);

  const recalc = useCallback(async () => {
    await loadAllData();
  }, []);

  function handleDurationChange() {
    const start = new Date(logForm.current.startedAt).getTime();
    const end = logForm.current.endedAt ? new Date(logForm.current.endedAt).getTime() : Date.now();
    logForm.current.durationS = Math.max(0, Math.round((end - start) / 1000));
  }

  function setField<K extends keyof typeof logForm.current>(key: K, value: any) {
    logForm.current[key] = value;
    if (key === 'startedAt' || key === 'endedAt') handleDurationChange();
  }

  function setMediaField<K extends keyof typeof mediaForm.current>(key: K, value: any) {
    mediaForm.current[key] = value;
  }

  function setLinkField<K extends keyof typeof linkForm.current>(key: K, value: any) {
    linkForm.current[key] = value;
  }

  async function saveLog() {
    const f = logForm.current;
    const session: Session = {
      id: generateId(),
      startedAt: new Date(f.startedAt).getTime(),
      endedAt: new Date(f.endedAt || Date.now()).getTime(),
      durationS: f.durationS,
      edgesHeld: f.edgesHeld,
      heldIt: f.heldIt,
      intensity: f.intensity,
      moodBefore: f.moodBefore,
      moodAfter: f.moodAfter,
      note: f.note,
      mediaId: f.mediaId || null,
      tagIds: f.tagIds,
      source: f.source,
    };
    await repo.addSession(session);
    toast.show(LEXICON.toasts.logged);
    setShowLogSheet(false);
    recalc();
  }

  async function saveMedia() {
    const f = mediaForm.current;
    if (!f.file && !f.externalUrl) return;

    let thumbBlob: Blob | null = null;
    let width = 0, height = 0, durationS: number | null = null;
    let mime = f.file?.type || 'image/jpeg';
    let bytes = f.file?.size || 0;

    if (f.file) {
      if (f.file.type.startsWith('video/')) {
        const video = document.createElement('video');
        video.src = URL.createObjectURL(f.file);
        await new Promise(r => { video.onloadedmetadata = r; video.load(); });
        durationS = Math.round(video.duration);
        width = video.videoWidth;
        height = video.videoHeight;
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(480, width);
        canvas.height = Math.min(480, height) * height / width;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        thumbBlob = await new Promise(r => canvas.toBlob(b => r(b!), 'image/jpeg', 0.8));
        URL.revokeObjectURL(video.src);
      } else if (f.file.type.startsWith('image/')) {
        const img = new Image();
        img.src = URL.createObjectURL(f.file);
        await new Promise(r => { img.onload = r; });
        width = img.naturalWidth;
        height = img.naturalHeight;
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(480, width);
        canvas.height = Math.min(480, height) * height / width;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        thumbBlob = await new Promise(r => canvas.toBlob(b => r(b!), 'image/jpeg', 0.8));
        URL.revokeObjectURL(img.src);
      }
    }

    const kind = f.file?.type.startsWith('video/') ? 'clip' : 'shot' as const;

    const media: Media = {
      id: generateId(),
      kind,
      hash: '',
      path: '',
      blob: f.file || null,
      thumbPath: '',
      thumbBlob,
      mime,
      bytes,
      width,
      height,
      durationS,
      title: f.title || f.file?.name.replace(/\.[^/.]+$/, '') || 'untitled',
      notes: f.notes,
      manualLoads: 0,
      favorite: f.favorite,
      externalUrl: f.externalUrl,
      addedAt: Date.now(),
      updatedAt: Date.now(),
      tagIds: f.tagIds,
      published: false,
    };
    await repo.addMedia(media);
    toast.show(LEXICON.toasts.logged);
    setShowMediaSheet(false);
    mediaForm.current = { file: null, preview: '', title: '', notes: '', tagIds: [], favorite: false, externalUrl: '' };
    recalc();
  }

  async function saveLink() {
    const f = linkForm.current;
    if (!f.url) return;
    try {
      const u = new URL(f.url);
      f.site = u.hostname.replace('www.', '');
    } catch { f.site = 'unknown'; }
    const link = {
      id: generateId(),
      at: Date.now(),
      url: f.url,
      site: f.site,
      title: f.title,
      note: f.note,
      sessionId: f.sessionId || null,
      mediaId: f.mediaId || null,
      tagIds: f.tagIds,
      dead: false,
    };
    await repo.addLink(link);
    toast.show(LEXICON.toasts.logged);
    setShowLinkSheet(false);
    linkForm.current = { url: '', title: '', note: '', site: '', tagIds: [], sessionId: '', mediaId: '' };
    recalc();
  }

  async function addTag() {
    const name = newTagName.current.trim();
    if (!name) return;
    const slug = name.toLowerCase().replace(/[^\w-]/g, '').replace(/[-_]+/g, '-');
    const existing = tags.find(t => t.slug === slug);
    if (existing) {
      toast.show('Tag already exists');
      return;
    }
    const tag = { id: generateId(), slug, label: name, color: '#e8564f' };
    await repo.addTag(tag);
    newTagName.current = '';
    recalc();
  }

  async function deleteSession(id: string) {
    await repo.deleteSession(id);
    recalc();
  }

  async function deleteMedia(id: string) {
    await repo.deleteMedia(id);
    recalc();
  }

  async function deleteLink(id: string) {
    await repo.deleteLink(id);
    recalc();
  }

  async function exportData() {
    const data = {
      version: 3,
      generatedAt: Date.now(),
      sessions,
      edges: [],
      streaks,
      consumption: [],
      journal: [],
      tags,
      media: mediaItems.map(m => ({ ...m, blob: null, thumbBlob: null })),
      links,
      moodLogs: [],
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nutlog-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.show('Backup exported');
    setShowExportDialog(false);
  }

  async function handleImport(file: File) {
    const text = await file.text();
    try {
      const data = JSON.parse(text);
      if (!data.version || !data.sessions) {
        toast.show('Invalid backup format');
        return;
      }
      
      // Import sessions
      for (const s of data.sessions || []) {
        await repo.addSession(s);
      }
      // Import tags
      for (const t of data.tags || []) {
        try { await repo.addTag(t); } catch {}
      }
      // Import media
      for (const m of data.media || []) {
        const media = { ...m, blob: null, thumbBlob: null, published: true };
        await repo.addMedia(media as any);
      }
      // Import links
      for (const l of data.links || []) {
        await repo.addLink(l);
      }
      // Import streaks
      for (const s of data.streaks || []) {
        try { await repo.addStreak(s); } catch {}
      }
      // Import consumption
      for (const c of data.consumption || []) {
        await repo.addConsumption(c);
      }
      // Import journal
      for (const j of data.journal || []) {
        await repo.addJournal(j);
      }
      // Import moodLogs
      for (const m of data.moodLogs || []) {
        await repo.addMoodLog(m);
      }
      
      toast.show('Backup imported successfully');
      setShowImportDialog(false);
      recalc();
    } catch {
      toast.show(LEXICON.errors.readFile);
    }
  }

  async function computePublishDiff() {
    // Get snapshot data to compare
    const basePath = window.location.pathname.replace(/\/[^\/]*$/, '') || '/';
    let snapshot: any = { sessions: [], media: [], links: [], tags: [], streaks: [] };
    try {
      const res = await fetch(`${basePath}/data/snapshot.json`, { cache: 'no-store' });
      if (res.ok) snapshot = await res.json();
    } catch {}
    
    const snapSessions = new Set((snapshot.sessions || []).map((s: any) => s.id));
    const snapMedia = new Set((snapshot.media || []).map((m: any) => m.id));
    const snapLinks = new Set((snapshot.links || []).map((l: any) => l.id));
    const snapTags = new Set((snapshot.tags || []).map((t: any) => t.id));
    
    const sessionsAdded = sessions.filter(s => !snapSessions.has(s.id)).length;
    const mediaAdded = mediaItems.filter(m => !snapMedia.has(m.id) && m.blob).length;
    const linksAdded = links.filter(l => !snapLinks.has(l.id)).length;
    const tagsAdded = tags.filter(t => !snapTags.has(t.id)).length;
    
    const mediaFiles = mediaItems
      .filter(m => !snapMedia.has(m.id) && m.blob)
      .map(m => ({ id: m.id, title: m.title, kind: m.kind, bytes: m.bytes }));
    
    const diff = { sessionsAdded, mediaAdded, linksAdded, tagsAdded, mediaFiles };
    setPublishDiff(diff);
    setShowPublishDialog(true);
  }

  async function publishSnapshot() {
    if (!publishDiff) return;
    
    const data = {
      version: 3,
      generatedAt: Date.now(),
      sessions,
      edges: [],
      streaks,
      consumption: [],
      journal: [],
      tags,
      media: mediaItems.map(m => ({ 
        ...m, 
        blob: null, 
        thumbBlob: null, 
        path: `/nutlog/media/${m.id}${m.kind === 'clip' ? '.mp4' : '.jpg'}`,
        thumbPath: `/nutlog/media/${m.id}-thumb.jpg`,
        published: true 
      })),
      links,
      moodLogs: [],
    };
    
    // Try File System Access API first (write directly to your local repo)
    let fsHandle: FileSystemDirectoryHandle | null = null;
    try {
      // @ts-ignore - File System Access API
      fsHandle = await window.showDirectoryPicker({ 
        mode: 'readwrite',
        startIn: 'documents' 
      });
    } catch {
      // User cancelled or API not available
    }
    
    if (fsHandle) {
      try {
        // Write snapshot.json to data/
        const dataHandle = await fsHandle.getFileHandle('data/snapshot.json', { create: true });
        const writable = await dataHandle.createWritable();
        await writable.write(JSON.stringify(data, null, 2));
        await writable.close();
        
        // Write media files to media/
        const mediaHandle = await fsHandle.getDirectoryHandle('media', { create: true });
        for (const m of mediaItems) {
          if (!m.blob) continue;
          const ext = m.kind === 'clip' ? '.mp4' : '.jpg';
          const fileHandle = await mediaHandle.getFileHandle(`${m.id}${ext}`, { create: true });
          const writable = await fileHandle.createWritable();
          await writable.write(m.blob);
          await writable.close();
          
          if (m.thumbBlob) {
            const thumbHandle = await mediaHandle.getFileHandle(`${m.id}-thumb.jpg`, { create: true });
            const thumbWritable = await thumbHandle.createWritable();
            await thumbWritable.write(m.thumbBlob);
            await thumbWritable.close();
          }
        }
        
        toast.show('✅ Files written to your repo folder!');
        await copyToClipboard(
          'cd /path/to/nutlog2 && git add public/data/snapshot.json public/media/ && git commit -m "update snapshot" && git push'
        );
        toast.show('📋 Git commands copied to clipboard — run them in your terminal');
        setShowPublishDialog(false);
        setPublishDiff(null);
        return;
      } catch (err) {
        console.error('FS write failed:', err);
        toast.show('Failed to write to folder, falling back to download...');
      }
    }
    
    // FALLBACK: Download all files
    // 1. Download snapshot.json
    const snapshotBlob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const snapshotUrl = URL.createObjectURL(snapshotBlob);
    const a = document.createElement('a');
    a.href = snapshotUrl;
    a.download = 'snapshot.json';
    a.click();
    URL.revokeObjectURL(snapshotUrl);
    
    // 2. Download media files
    for (const m of mediaItems) {
      if (!m.blob) continue;
      const ext = m.kind === 'clip' ? '.mp4' : '.jpg';
      const url = URL.createObjectURL(m.blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `media/${m.id}${ext}`;
      link.click();
      URL.revokeObjectURL(url);
      
      if (m.thumbBlob) {
        const thumbUrl = URL.createObjectURL(m.thumbBlob);
        const thumbLink = document.createElement('a');
        thumbLink.href = thumbUrl;
        thumbLink.download = `media/${m.id}-thumb.jpg`;
        thumbLink.click();
        URL.revokeObjectURL(thumbUrl);
      }
    }
    
    // Copy git commands to clipboard
    await copyToClipboard(
      '# After files download, move them to your repo:\n' +
      '# mv ~/Downloads/snapshot.json /path/to/nutlog2/public/data/snapshot.json\n' +
      '# mv ~/Downloads/media/* /path/to/nutlog2/public/media/\n' +
      'cd /path/to/nutlog2 && git add public/data/snapshot.json public/media/ && git commit -m "update snapshot" && git push'
    );
    
    toast.show('📥 Files downloaded + 📋 Git commands copied to clipboard');
    setShowPublishDialog(false);
    setPublishDiff(null);
  }

  async function copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  }

  function getHeatmapData() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const start = new Date(currentYear, 0, 1);
    const data = new Array(53 * 7).fill(0);
    for (const s of sessions) {
      const date = new Date(s.startedAt);
      if (date >= start && date < new Date(currentYear + 1, 0, 1)) {
        const week = Math.floor((date.getTime() - start.getTime()) / (7 * 86400000));
        const day = date.getDay();
        const index = week * 7 + day;
        if (index >= 0 && index < data.length) data[index]++;
      }
    }
    return data;
  }

  function getHeatmapLevel(count: number) {
    if (count === 0) return 0;
    if (count === 1) return 1;
    if (count <= 3) return 2;
    if (count <= 6) return 3;
    return 4;
  }

  function getCurrentStreak() {
    const sessionsByDay = new Map<string, number>();
    for (const s of sessions) {
      const day = new Date(s.startedAt).toISOString().split('T')[0];
      sessionsByDay.set(day, (sessionsByDay.get(day) || 0) + 1);
    }
    const sortedDays = Array.from(sessionsByDay.keys()).sort();
    if (sortedDays.length === 0) return { current: 0, longest: 0, active: false };
    let current = 1, longest = 1;
    for (let i = 1; i < sortedDays.length; i++) {
      const diff = Math.round((new Date(sortedDays[i]).getTime() - new Date(sortedDays[i-1]).getTime()) / 86400000);
      if (diff <= 2) { current++; longest = Math.max(longest, current); }
      else current = 1;
    }
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const active = sessionsByDay.has(today) || sessionsByDay.has(yesterday);
    return { current, longest, active };
  }

  const streak = getCurrentStreak();
  const heatmapData = getHeatmapData();

  if (!isReady) {
    return (
      <div className="page">
        <div className="container" style={{display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center'}}>
          <div className="skeleton" style={{width: 200, height: 20}} />
        </div>
      </div>
    );
  }

  return (
    <ToastProvider>
      <div className="page">
        <div className="container">
          <nav className="nav no-print">
            <a href="/" className="">today</a>
            <a href="/log" className="">history</a>
            <a href="/heatmap" className="">heatmap</a>
            <a href="/gallery" className="">gallery</a>
            <a href="/links" className="">links</a>
            <a href="/settings" className="">settings</a>
            <span className="active" style={{pointerEvents: 'none'}}>dashboard</span>
          </nav>

          <main className="page-main">
            <div style={{display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16, alignItems: 'center'}}>
              <h1 style={{fontSize: 18, fontWeight: 600}}>nutlog dashboard</h1>
              <div style={{display: 'flex', gap: 8, flexWrap: 'wrap'}}>
                <Button onClick={() => setShowLogSheet(true)}>{LEXICON.actions.came}</Button>
                <Button variant="secondary" onClick={() => setShowMediaSheet(true)}>{LEXICON.gallery.import}</Button>
                <Button variant="secondary" onClick={() => setShowLinkSheet(true)}>{LEXICON.links.addLink}</Button>
                <Button variant="ghost" onClick={() => setShowExportDialog(true)}>export</Button>
                <Button variant="ghost" onClick={() => setShowImportDialog(true)}>import</Button>
                <Button variant="primary" onClick={computePublishDiff}>publish snapshot</Button>
              </div>
            </div>

            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 16}}>
              <div className="card p-4">
                <p className="label">current streak</p>
                <p className="data-number text-accent text-3xl">{streak.current}</p>
                <p className="text-faint text-sm">{streak.active ? 'active today' : 'inactive'}</p>
              </div>
              <div className="card p-4">
                <p className="label">longest streak</p>
                <p className="data-number text-text text-3xl">{streak.longest}</p>
              </div>
              <div className="card p-4">
                <p className="label">total sessions</p>
                <p className="data-number text-text text-3xl">{sessions.length}</p>
              </div>
              <div className="card p-4">
                <p className="label">storage</p>
                <p className="data-number text-text text-3xl">{storageInfo.percent}%</p>
                <p className="text-faint text-sm">{formatBytes(storageInfo.usage)} / {formatBytes(storageInfo.quota)}</p>
              </div>
            </div>

            <div style={{display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16}}>
              {['sessions', 'media', 'links', 'heatmap', 'stats'].map(tab => (
                <Chip
                  key={tab}
                  active={activeTab === tab}
                  onClick={() => setActiveTab(tab as any)}
                >
                  {tab}
                </Chip>
              ))}
            </div>

            {activeTab === 'sessions' && (
              <div className="card">
                {sessions.length === 0 ? (
                  <div className="p-8 text-center text-faint">{LEXICON.empty.history}</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table style={{width: '100%', borderCollapse: 'collapse', fontSize: 13}}>
                      <thead>
                        <tr style={{textAlign: 'left', borderBottom: '1px solid var(--color-line)'}}>
                          <th className="p-2">date</th>
                          <th className="p-2">duration</th>
                          <th className="p-2">edges</th>
                          <th className="p-2">outcome</th>
                          <th className="p-2">intensity</th>
                          <th className="p-2">mood</th>
                          <th className="p-2">tags</th>
                          <th className="p-2" style={{width: 40}}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {sessions.slice(0, 100).map(s => (
                          <tr key={s.id} style={{borderBottom: '1px solid var(--color-line)'}}>
                            <td className="p-2 text-faint data-number">{formatDateTime(s.startedAt)}</td>
                            <td className="p-2 data-number">{formatDuration(s.durationS)}</td>
                            <td className="p-2 data-number">{s.edgesHeld}</td>
                            <td className="p-2">{s.heldIt ? 'held it' : 'came'}</td>
                            <td className="p-2">{INTENSITY_LABELS[s.intensity] || s.intensity}</td>
                            <td className="p-2">{MOOD_LABELS[s.moodBefore]} → {MOOD_LABELS[s.moodAfter]}</td>
                            <td className="p-2">
                              {s.tagIds.slice(0, 3).map((tid: string) => (
                                <Chip key={tid} className="mr-1" style={{fontSize: 10, padding: '2px 6px'}}>
                                  {tags.find(t => t.id === tid)?.label || tid}
                                </Chip>
                              ))}
                            </td>
                            <td className="p-2">
                              <Button variant="ghost" size="sm" onClick={() => deleteSession(s.id)}>delete</Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'media' && (
              <div className="card">
                {mediaItems.length === 0 ? (
                  <div className="p-8 text-center text-faint">{LEXICON.empty.gallery}</div>
                ) : (
                  <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, padding: 16}}>
                    {mediaItems.map(m => (
                      <div key={m.id} className="card overflow-hidden" style={{display: 'flex', flexDirection: 'column'}}>
                        <div style={{aspectRatio: '16/9', background: 'var(--color-surface-2)', position: 'relative', overflow: 'hidden'}}>
                          {m.thumbBlob ? (
                            <img src={URL.createObjectURL(m.thumbBlob)} alt="" style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                          ) : (
                            <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-faint)'}}>
                              {m.kind === 'clip' ? '▶' : '■'}
                            </div>
                          )}
                          {m.favorite && <div style={{position: 'absolute', top: 4, right: 4}}><Chip local className="text-xs">★</Chip></div>}
                          {!m.published && <div style={{position: 'absolute', bottom: 4, left: 4}}><Chip local className="text-xs">{LEXICON.gallery.local}</Chip></div>}
                        </div>
                        <div className="p-2" style={{flex: 1, display: 'flex', flexDirection: 'column'}}>
                          <p className="text-text truncate" style={{fontSize: 13, fontWeight: 500}}>{m.title}</p>
                          <p className="text-faint text-xs mt-1">{m.kind} • {m.manualLoads} {LEXICON.counters.loads}</p>
                          <div className="mt-auto flex gap-1" style={{marginTop: 8}}>
                            {m.tagIds.slice(0, 2).map((tid: string) => (
                              <Chip key={tid} className="text-xs">{tags.find(t => t.id === tid)?.label || tid}</Chip>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'links' && (
              <div className="card">
                {links.length === 0 ? (
                  <div className="p-8 text-center text-faint">{LEXICON.empty.links}</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table style={{width: '100%', borderCollapse: 'collapse', fontSize: 13}}>
                      <thead>
                        <tr style={{textAlign: 'left', borderBottom: '1px solid var(--color-line)'}}>
                          <th className="p-2">title</th>
                          <th className="p-2">site</th>
                          <th className="p-2">loads</th>
                          <th className="p-2">date</th>
                          <th className="p-2" style={{width: 40}}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {links.slice(0, 100).map(l => (
                          <tr key={l.id} style={{borderBottom: '1px solid var(--color-line)'}}>
                            <td className="p-2"><a href={l.url} target="_blank" rel="noopener noreferrer" className="text-text hover:underline truncate" style={{maxWidth: 300, display: 'inline-block', verticalAlign: 'middle'}}>{l.title || l.url}</a></td>
                            <td className="p-2 text-faint">{l.site}</td>
                            <td className="p-2 data-number">{l.tagIds.length}</td>
                            <td className="p-2 text-faint data-number">{formatDateTime(l.at)}</td>
                            <td className="p-2">
                              <Button variant="ghost" size="sm" onClick={() => deleteLink(l.id)}>delete</Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'heatmap' && (
              <div className="card p-4">
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
                  <h3 style={{fontSize: 14, fontWeight: 600}}>heatmap — {new Date().getFullYear()}</h3>
                  <p className="text-faint text-sm">{sessions.length} sessions logged</p>
                </div>
                <div style={{overflowX: 'auto'}}>
                  <svg width={53 * 11} height={7 * 11} style={{display: 'block'}}>
                    {heatmapData.map((count, i) => {
                      const week = Math.floor(i / 7);
                      const day = i % 7;
                      const level = getHeatmapLevel(count);
                      const colors = [
                        'var(--color-line)',
                        '#2a2b2e',
                        '#4a342f',
                        '#9a342f',
                        'var(--color-accent)',
                      ];
                      return (
                        <rect
                          key={i}
                          x={week * 11 + 1}
                          y={day * 11 + 1}
                          width={9}
                          height={9}
                          fill={colors[level]}
                          rx={1}
                        >
                          <title>{`${count} sessions`}</title>
                        </rect>
                      );
                    })}
                  </svg>
                </div>
                <div style={{display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap'}}>
                  {[
                    {level: 0, label: '0'},
                    {level: 1, label: '1'},
                    {level: 2, label: '2-3'},
                    {level: 3, label: '4-6'},
                    {level: 4, label: '7+'},
                  ].map(({level, label}) => (
                    <div key={level} style={{display: 'flex', alignItems: 'center', gap: 4, fontSize: 12}}>
                      <div style={{width: 12, height: 12, borderRadius: 2, background: 
                        level === 0 ? 'var(--color-line)' :
                        level === 1 ? '#2a2b2e' :
                        level === 2 ? '#4a342f' :
                        level === 3 ? '#9a342f' :
                        'var(--color-accent)'
                      }} />
                      <span className="text-faint">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'stats' && (
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16}}>
                <div className="card p-4">
                  <h3 className="label mb-2">sessions by tag</h3>
                  <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
                    {tags.map(t => {
                      const count = sessions.filter(s => s.tagIds.includes(t.id)).length;
                      return <Chip key={t.id} active={count > 0}>{t.label} <span className="data-number">{count}</span></Chip>;
                    })}
                  </div>
                </div>
                <div className="card p-4">
                  <h3 className="label mb-2">quick stats</h3>
                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13}}>
                    <div><span className="text-faint">total duration</span><br/><span className="data-number text-text">{formatDuration(sessions.reduce((a,b)=>a+b.durationS,0))}</span></div>
                    <div><span className="text-faint">avg duration</span><br/><span className="data-number text-text">{sessions.length ? formatDuration(Math.round(sessions.reduce((a,b)=>a+b.durationS,0)/sessions.length)) : '—'}</span></div>
                    <div><span className="text-faint">total edges</span><br/><span className="data-number text-text">{sessions.reduce((a,b)=>a+b.edgesHeld,0)}</span></div>
                    <div><span className="text-faint">came / held</span><br/><span className="data-number text-text">{sessions.filter(s=>!s.heldIt).length} / {sessions.filter(s=>s.heldIt).length}</span></div>
                    <div><span className="text-faint">unique tags</span><br/><span className="data-number text-text">{new Set(sessions.flatMap(s=>s.tagIds)).size}</span></div>
                    <div><span className="text-faint">media items</span><br/><span className="data-number text-text">{mediaItems.length}</span></div>
                  </div>
                </div>
                <div className="card p-4">
                  <h3 className="label mb-2">storage</h3>
                  <div style={{fontSize: 13}}>
                    <div><span className="text-faint">used</span><br/><span className="data-number text-text">{formatBytes(storageInfo.usage)}</span></div>
                    <div><span className="text-faint">quota</span><br/><span className="data-number text-text">{formatBytes(storageInfo.quota)}</span></div>
                    <div><span className="text-faint">percent</span><br/><span className="data-number text-text">{storageInfo.percent}%</span></div>
                    <div style={{marginTop: 8, height: 6, background: 'var(--color-line)', borderRadius: 3, overflow: 'hidden'}}>
                      <div style={{width: `${storageInfo.percent}%`, height: '100%', background: storageInfo.percent > 70 ? 'var(--color-warn)' : 'var(--color-accent)', transition: 'width 0.3s'}} />
                    </div>
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>

        <Sheet open={showLogSheet} onClose={() => setShowLogSheet(false)}>
          <SheetContent>
            <div className="dialog-header">
              <h2 className="dialog-title">log session</h2>
              <button className="dialog-close" onClick={() => setShowLogSheet(false)}><svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
            </div>
            <div className="dialog-content" style={{maxHeight: '70vh', overflow: 'auto'}}>
              <div style={{display: 'grid', gap: 12}}>
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12}}>
                  <Input label="started at" type="datetime-local" value={logForm.current.startedAt} onChange={e => setField('startedAt', e.target.value)} />
                  <Input label="ended at" type="datetime-local" value={logForm.current.endedAt} onChange={e => setField('endedAt', e.target.value)} />
                </div>
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12}}>
                  <Input label="duration (mm:ss or seconds)" value={formatDurationForInput(logForm.current.durationS)} onChange={e => setField('durationS', parseDurationInput(e.target.value))} />
                  <Select label="outcome" value={logForm.current.heldIt ? 'held' : 'came'} onChange={e => setField('heldIt', e.target.value === 'held')} options={OUTCOME_OPTIONS} />
                </div>
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12}}>
                  <Select label="edges held" value={logForm.current.edgesHeld} onChange={e => setField('edgesHeld', parseInt(e.target.value))} options={EDGES_OPTIONS} />
                  <Select label="intensity" value={logForm.current.intensity} onChange={e => setField('intensity', parseInt(e.target.value) as 1|2|3|4|5)} options={INTENSITY_OPTIONS} />
                </div>
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12}}>
                  <Select label="mood before" value={logForm.current.moodBefore} onChange={e => setField('moodBefore', parseInt(e.target.value) as 1|2|3|4|5)} options={MOOD_OPTIONS} />
                  <Select label="mood after" value={logForm.current.moodAfter} onChange={e => setField('moodAfter', parseInt(e.target.value) as 1|2|3|4|5)} options={MOOD_OPTIONS} />
                </div>
                <Textarea label="note" value={logForm.current.note} onChange={e => setField('note', e.target.value)} rows={2} />
                <div>
                  <p className="label">tags</p>
                  <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
                    {tags.map(t => (
                      <Chip
                        key={t.id}
                        active={logForm.current.tagIds.includes(t.id)}
                        onClick={() => {
                          const ids = [...logForm.current.tagIds];
                          const idx = ids.indexOf(t.id);
                          if (idx >= 0) ids.splice(idx, 1);
                          else ids.push(t.id);
                          setField('tagIds', ids);
                        }}
                      >
                        {t.label}
                      </Chip>
                    ))}
                  </div>
                  <div style={{display: 'flex', gap: 8, marginTop: 8}}>
                    <Input value={newTagName.current} onChange={e => newTagName.current = e.target.value} style={{flex: 1}} placeholder="new tag name" />
                    <Button size="sm" onClick={addTag}>add</Button>
                  </div>
                </div>
                <div>
                  <p className="label">media</p>
                  <Select value={logForm.current.mediaId} onChange={e => setField('mediaId', e.target.value)} options={[
                    { value: '', label: 'none' },
                    ...mediaItems.map(m => ({ value: m.id, label: `${m.title} (${m.kind})` })),
                  ]} />
                </div>
              </div>
            </div>
            <div className="dialog-footer">
              <Button variant="secondary" onClick={() => setShowLogSheet(false)}>cancel</Button>
              <Button onClick={saveLog}>{LEXICON.actions.logOne}</Button>
            </div>
          </SheetContent>
        </Sheet>

        <Sheet open={showMediaSheet} onClose={() => setShowMediaSheet(false)}>
          <SheetContent>
            <div className="dialog-header">
              <h2 className="dialog-title">import media</h2>
              <button className="dialog-close" onClick={() => setShowMediaSheet(false)}><svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
            </div>
            <div className="dialog-content" style={{maxHeight: '70vh', overflow: 'auto'}}>
              <Input
                label="file"
                type="file"
                accept="video/*,image/*"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setMediaField('file', file);
                    setMediaField('preview', URL.createObjectURL(file));
                    setMediaField('title', file.name.replace(/\.[^/.]+$/, ''));
                  }
                }}
              />
              <Input label="external URL (light mode)" value={mediaForm.current.externalUrl} onChange={e => setMediaField('externalUrl', e.target.value)} placeholder="https://..." />
              {mediaForm.current.preview && (
                <div style={{marginTop: 12}}>
                  <p className="label">preview</p>
                  {mediaForm.current.file?.type.startsWith('video/') ? (
                    <video src={mediaForm.current.preview} controls style={{maxWidth: '100%', borderRadius: 4}} />
                  ) : (
                    <img src={mediaForm.current.preview} alt="" style={{maxWidth: '100%', borderRadius: 4}} />
                  )}
                </div>
              )}
              <Input label="title" value={mediaForm.current.title} onChange={e => setMediaField('title', e.target.value)} />
              <Textarea label="notes" value={mediaForm.current.notes} onChange={e => setMediaField('notes', e.target.value)} rows={2} />
              <div>
                <p className="label">tags</p>
                <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
                  {tags.map(t => (
                    <Chip
                      key={t.id}
                      active={mediaForm.current.tagIds.includes(t.id)}
                      onClick={() => {
                        const ids = [...mediaForm.current.tagIds];
                        const idx = ids.indexOf(t.id);
                        if (idx >= 0) ids.splice(idx, 1);
                        else ids.push(t.id);
                        setMediaField('tagIds', ids);
                      }}
                    >
                      {t.label}
                    </Chip>
                  ))}
                </div>
              </div>
              <label style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 8}}>
                <input type="checkbox" checked={mediaForm.current.favorite} onChange={e => setMediaField('favorite', e.target.checked)} />
                <span>favorite</span>
              </label>
            </div>
            <div className="dialog-footer">
              <Button variant="secondary" onClick={() => setShowMediaSheet(false)}>cancel</Button>
              <Button onClick={saveMedia} disabled={!mediaForm.current.file && !mediaForm.current.externalUrl}>{LEXICON.actions.logOne}</Button>
            </div>
          </SheetContent>
        </Sheet>

        <Sheet open={showLinkSheet} onClose={() => setShowLinkSheet(false)}>
          <SheetContent>
            <div className="dialog-header">
              <h2 className="dialog-title">add link</h2>
              <button className="dialog-close" onClick={() => setShowLinkSheet(false)}><svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
            </div>
            <div className="dialog-content" style={{maxHeight: '70vh', overflow: 'auto'}}>
              <Input label="url" value={linkForm.current.url} onChange={e => setLinkField('url', e.target.value)} placeholder="https://..." />
              <Input label="title (optional)" value={linkForm.current.title} onChange={e => setLinkField('title', e.target.value)} />
              <Textarea label="note" value={linkForm.current.note} onChange={e => setLinkField('note', e.target.value)} rows={2} />
              <div>
                <p className="label">tags</p>
                <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
                  {tags.map(t => (
                    <Chip
                      key={t.id}
                      active={linkForm.current.tagIds.includes(t.id)}
                      onClick={() => {
                        const ids = [...linkForm.current.tagIds];
                        const idx = ids.indexOf(t.id);
                        if (idx >= 0) ids.splice(idx, 1);
                        else ids.push(t.id);
                        setLinkField('tagIds', ids);
                      }}
                    >
                      {t.label}
                    </Chip>
                  ))}
                </div>
              </div>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8}}>
                <Select label="link to session" value={linkForm.current.sessionId} onChange={e => setLinkField('sessionId', e.target.value)} options={[
                  { value: '', label: 'none' },
                  ...sessions.slice(0, 20).map(s => ({ value: s.id, label: `${formatDateTime(s.startedAt)} — ${formatDuration(s.durationS)}` })),
                ]} />
                <Select label="link to media" value={linkForm.current.mediaId} onChange={e => setLinkField('mediaId', e.target.value)} options={[
                  { value: '', label: 'none' },
                  ...mediaItems.map(m => ({ value: m.id, label: `${m.title} (${m.kind})` })),
                ]} />
              </div>
            </div>
            <div className="dialog-footer">
              <Button variant="secondary" onClick={() => setShowLinkSheet(false)}>cancel</Button>
              <Button onClick={saveLink} disabled={!linkForm.current.url}>{LEXICON.actions.logOne}</Button>
            </div>
          </SheetContent>
        </Sheet>

        <Dialog open={showExportDialog} onClose={() => setShowExportDialog(false)} title="export backup">
          <div className="dialog-content">
            <p className="text-text-dim text-sm mb-4">exports all sessions, media, links, tags, and streaks to a JSON file.</p>
            <div className="dialog-footer">
              <Button variant="secondary" onClick={() => setShowExportDialog(false)}>cancel</Button>
              <Button onClick={exportData}>export JSON</Button>
            </div>
          </div>
        </Dialog>

        <Dialog open={showImportDialog} onClose={() => setShowImportDialog(false)} title="import backup">
          <div className="dialog-content">
            <p className="text-text-dim text-sm mb-4">import a previously exported nutlog JSON backup.</p>
            <Input
              label="backup file"
              type="file"
              accept=".json"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) handleImport(file);
              }}
            />
            <div className="dialog-footer">
              <Button variant="secondary" onClick={() => setShowImportDialog(false)}>cancel</Button>
            </div>
          </div>
        </Dialog>

        {publishDiff && (
          <Dialog open={showPublishDialog} onClose={() => { setShowPublishDialog(false); setPublishDiff(null); }} title="publish snapshot">
            <div className="dialog-content" style={{maxWidth: 560}}>
              <div className="mb-4 p-3" style={{background: 'var(--color-surface-2)', borderRadius: 4, fontSize: 12, lineHeight: 1.6}}>
                <p className="text-accent font-medium mb-2">⚠️ IMPORTANT: How this works</p>
                <ol style={{paddingLeft: 20, color: 'var(--color-text-dim)'}}>
                  <li>Click <strong>"publish now"</strong> → browser asks you to pick a folder</li>
                  <li>Select your <strong>local nutlog2 repo folder</strong> (the one with package.json)</li>
                  <li>Files are written to <code>public/data/snapshot.json</code> and <code>public/media/</code></li>
                  <li>Git commands are copied to clipboard</li>
                  <li>Open terminal in your repo folder and <strong>paste + enter</strong></li>
                  <li>GitHub Actions builds → site updates in ~2 min</li>
                </ol>
                <p className="text-warn mt-2 text-xs">⚠ If browser blocks folder picker, files download instead + commands copied.</p>
              </div>
              
              <p className="text-text-dim text-sm mb-4">
                this will write <strong>{publishDiff.sessionsAdded} sessions</strong>, 
                <strong>{publishDiff.mediaAdded} media files</strong>, 
                <strong>{publishDiff.linksAdded} links</strong>, 
                <strong>{publishDiff.tagsAdded} tags</strong> to the public snapshot.
              </p>
              {publishDiff.mediaFiles.length > 0 && (
                <div className="mb-4" style={{maxHeight: 200, overflow: 'auto'}}>
                  <p className="label mb-2">media files to copy:</p>
                  {publishDiff.mediaFiles.map(f => (
                    <div key={f.id} style={{display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--color-line)', fontSize: 13}}>
                      <span>{f.title} ({f.kind})</span>
                      <span className="text-faint data-number">{formatBytes(f.bytes)}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="dialog-footer">
                <Button variant="secondary" onClick={() => { setShowPublishDialog(false); setPublishDiff(null); }}>cancel</Button>
                <Button onClick={publishSnapshot}>publish now → pick repo folder</Button>
              </div>
            </div>
          </Dialog>
        )}

      </div>
    </ToastProvider>
  );
}