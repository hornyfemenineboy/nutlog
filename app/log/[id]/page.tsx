import { notFound } from 'next/navigation';
import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { formatDateTime } from '@/lib/format';
import { LEXICON } from '@/lib/lexicon';
import { readFileSync } from 'fs';
import { join } from 'path';
import type { Session } from '@/lib/types';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  try {
    const basePath = process.cwd();
    const snapshotPath = join(basePath, 'public', 'data', 'snapshot.json');
    const raw = readFileSync(snapshotPath, 'utf-8');
    const snapshot = JSON.parse(raw);
    const sessions: Session[] = snapshot.sessions || [];
    return sessions.slice(0, 20).map((s) => ({ id: s.id }));
  } catch {
    return [];
  }
}

export default async function LogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await repo.getSession(id);

  if (!session) {
    notFound();
  }

  return (
    <PageShell title="session">
      <article className="session-detail card p-6">
        <div className="session-header mb-4">
          <time className="data-number text-faint text-sm">
            {formatDateTime(session.startedAt)}
          </time>
          <span className="ml-2 text-text">
            {session.durationS}s{'\u00a0'}•{'\u00a0'}
            {session.edgesHeld} edges held{'\u00a0'}•{'\u00a0'}
            {session.heldIt ? 'held it' : 'came'}
          </span>
        </div>
        <div className="session-meta grid grid-cols-2 gap-4 mb-6">
          <div>
            <p className="label">intensity</p>
            <p className="data-number">{session.intensity}</p>
          </div>
          <div>
            <p className="label">mood before</p>
            <p className="data-number">{session.moodBefore}</p>
          </div>
          <div>
            <p className="label">mood after</p>
            <p className="data-number">{session.moodAfter}</p>
          </div>
          <div>
            <p className="label">source</p>
            <p className="text-text-dim">{session.source}</p>
          </div>
        </div>
        {session.note && (
          <div className="mb-6">
            <p className="label">note</p>
            <p className="text-text">{session.note}</p>
          </div>
        )}
        {session.tagIds.length > 0 && (
          <div className="mb-6">
            <p className="label">tags</p>
            <div className="flex flex-wrap gap-2">
              {session.tagIds.map((tagId) => (
                <span key={tagId} className="chip">
                  {tagId}
                </span>
              ))}
            </div>
          </div>
        )}
      </article>
    </PageShell>
  );
}