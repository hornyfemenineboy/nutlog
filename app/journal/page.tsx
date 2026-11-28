import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default async function JournalPage() {
  const entries = await repo.getJournal();

  if (entries.length === 0) {
    return (
      <PageShell title={LEXICON.nav.journal}>
        <div className="empty-state">
          <p>{LEXICON.empty.journal}</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={LEXICON.nav.journal}>
      <div className="journal-page">
        {entries.map((e) => (
          <article key={e.id} className="journal-row card p-4 mb-3">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-text">{e.title}</h3>
              <time className="text-faint text-sm">{new Date(e.at).toLocaleDateString()}</time>
            </div>
            <p className="text-text-dim text-sm">{e.bodyMd.slice(0, 200)}...</p>
          </article>
        ))}
      </div>
    </PageShell>
  );
}