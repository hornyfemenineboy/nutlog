import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default async function WrappedPage() {
  const snapshot = await repo.getSnapshot();
  const sessions = snapshot.sessions;
  const links = snapshot.links;

  const topDomain = links.length > 0 ? { domain: 'example.com', count: 5 } : null;

  return (
    <PageShell title={LEXICON.nav.wrapped}>
      <div className="wrapped-page">
        <div className="wrapped-grid">
          <div className="wrapped-card card p-6">
            <p className="label">total</p>
            <p className="data-number text-2xl">{sessions.length}</p>
          </div>
          <div className="wrapped-card card p-6">
            <p className="label">hottest month</p>
            <p className="data-text text-text">—</p>
          </div>
          <div className="wrapped-card card p-6">
            <p className="label">dominant tag</p>
            <p className="data-text text-text">—</p>
          </div>
          <div className="wrapped-card card p-6">
            <p className="label">longest streak</p>
            <p className="data-number text-2xl">0</p>
          </div>
          <div className="wrapped-card card p-6">
            <p className="label">longest session</p>
            <p className="data-number text-2xl">0s</p>
          </div>
          <div className="wrapped-card card p-6">
            <p className="label">most returned to</p>
            <p className="data-text text-text">
              {topDomain ? `${topDomain.domain} — ${topDomain.count}` : '—'}
            </p>
          </div>
          <div className="wrapped-card card p-6">
            <p className="label">year over year</p>
            <p className="data-text text-text">—</p>
          </div>
          <div className="wrapped-card card p-6">
            <p className="label">closing</p>
            <p className="text-accent font-bold">or4acle</p>
          </div>
        </div>
        <div className="mt-6 flex gap-2">
          <button className="btn btn-secondary">{LEXICON.wrapped.download}</button>
          <button className="btn btn-secondary">{LEXICON.wrapped.downloadAll}</button>
        </div>
      </div>
    </PageShell>
  );
}