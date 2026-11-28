import { notFound } from 'next/navigation';
import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';
import { readFileSync } from 'fs';
import { join } from 'path';
import type { Media } from '@/lib/types';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  try {
    const basePath = process.cwd();
    const snapshotPath = join(basePath, 'public', 'data', 'snapshot.json');
    const raw = readFileSync(snapshotPath, 'utf-8');
    const snapshot = JSON.parse(raw);
    const media: Media[] = snapshot.media || [];
    return media.slice(0, 50).map((m) => ({ id: m.id }));
  } catch {
    return [];
  }
}

export default async function GalleryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const media = await repo.getMediaItem(id);

  if (!media) {
    notFound();
  }

  return (
    <PageShell title={media.title}>
      <article className="gallery-detail card p-6">
        <div className="gallery-detail-player aspect-video bg-surface-2 mb-4">
          {media.kind === 'clip' ? '▶' : '■'}
        </div>
        <div className="gallery-detail-info">
          <h1 className="text-text text-lg mb-2">{media.title}</h1>
          <p className="text-text-dim text-sm mb-4">{media.kind} • {media.manualLoads} loads</p>
          {media.notes && (
            <div className="mb-4">
              <p className="label">notes</p>
              <p className="text-text">{media.notes}</p>
            </div>
          )}
          {media.tagIds.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {media.tagIds.map((tagId) => (
                <span key={tagId} className="chip">{tagId}</span>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <button className="btn btn-primary">{LEXICON.actions.cameToThis}</button>
            <button className="btn btn-secondary">{media.favorite ? 'unfavorite' : 'favorite'}</button>
          </div>
        </div>
      </article>
    </PageShell>
  );
}