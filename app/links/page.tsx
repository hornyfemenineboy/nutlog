import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default async function LinksPage() {
  const links = await repo.getLinks();

  if (links.length === 0) {
    return (
      <PageShell title={LEXICON.nav.links}>
        <div className="empty-state">
          <p>{LEXICON.empty.links}</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={LEXICON.nav.links}>
      <div className="links-page">
        <div className="links-header flex justify-between items-center mb-6">
          <div>
            <p className="label">links</p>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-secondary">{LEXICON.links.sort.recent}</button>
            <button className="btn btn-secondary">{LEXICON.links.sort.mostUsed}</button>
          </div>
        </div>
        <div className="links-list">
          {links.map((l) => (
            <article key={l.id} className="link-row card p-4 mb-3">
              <div className="flex justify-between items-start mb-2">
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="text-text hover:underline"
                >
                  {l.title || l.url}
                </a>
                <span className="data-number text-faint">{l.tagIds.length} loads</span>
              </div>
              <p className="text-text-dim text-sm">{l.site}</p>
              {l.dead && <span className="text-accent text-xs mt-1">dead</span>}
            </article>
          ))}
        </div>
      </div>
    </PageShell>
  );
}