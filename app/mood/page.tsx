import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default async function MoodPage() {
  const logs = await repo.getMoodLogs();

  if (logs.length === 0) {
    return (
      <PageShell title={LEXICON.nav.mood}>
        <div className="empty-state">
          <p>No mood logs yet.</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={LEXICON.nav.mood}>
      <div className="mood-page">
        <div className="mood-list">
          {logs.map((l) => (
            <article key={l.id} className="mood-row card p-4 mb-3">
              <div className="flex justify-between items-start mb-2">
                <time className="text-faint text-sm">{new Date(l.at).toLocaleString()}</time>
                <span className="data-number">libido {l.libido}</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm text-text-dim">
                <span>energy {l.energy}</span>
                <span>sleep {l.sleepH}h</span>
                <span>exercise {l.exerciseMin}min</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </PageShell>
  );
}