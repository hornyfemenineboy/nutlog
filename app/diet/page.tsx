import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default async function DietPage() {
  const consumption = await repo.getConsumption();

  if (consumption.length === 0) {
    return (
      <PageShell title={LEXICON.nav.diet}>
        <div className="empty-state">
          <p>No entries yet. Log what you watch.</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={LEXICON.nav.diet}>
      <div className="diet-page">
        <div className="diet-list">
          {consumption.map((c) => (
            <article key={c.id} className="diet-row card p-4 mb-3">
              <div className="flex justify-between items-start mb-2">
                <time className="text-faint text-sm">{new Date(c.at).toLocaleString()}</time>
                <span className="data-number">{c.minutes}min</span>
              </div>
              <div className="text-sm">
                {c.site}{'\u00a0'}•{'\u00a0'}{c.category}{'\u00a0'}•{'\u00a0'}rating {c.rating}
              </div>
            </article>
          ))}
        </div>
      </div>
    </PageShell>
  );
}