import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default async function GalleryPage() {
  const media = await repo.getMedia();

  if (media.length === 0) {
    return (
      <PageShell title={LEXICON.nav.gallery}>
        <div className="empty-state">
          <p>{LEXICON.empty.gallery}</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={LEXICON.nav.gallery}>
      <div className="gallery-page">
        <div className="gallery-header flex justify-between items-center mb-6">
          <div>
            <p className="label">gallery</p>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-secondary">{LEXICON.gallery.sort.loads}</button>
            <button className="btn btn-secondary">{LEXICON.gallery.filter.tag}</button>
          </div>
        </div>
        <div className="gallery-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {media.map((m) => (
            <article key={m.id} className="gallery-item card overflow-hidden">
              <div className="gallery-item-media aspect-video bg-surface-2 relative">
                {m.kind === 'clip' ? '▶' : '■'}
              </div>
              <div className="p-3">
                <h3 className="text-text">{m.title}</h3>
                <p className="text-text-dim text-sm">{m.kind} • {m.manualLoads} loads</p>
                {m.published ? null : (
                  <span className="chip chip-local text-xs mt-2">local</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </PageShell>
  );
}