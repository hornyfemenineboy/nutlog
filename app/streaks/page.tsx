import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default async function StreaksPage() {
  const streaks = await repo.getStreaks();

  if (streaks.length === 0) {
    return (
      <PageShell title={LEXICON.nav.streaks}>
        <div className="empty-state">
          <p>{LEXICON.empty.streaks}</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={LEXICON.nav.streaks}>
      <div className="streaks-page">
        {streaks.map((s) => (
          <article key={s.id} className="streak-row card p-4 mb-3">
            <div className="flex justify-between items-start mb-2">
              <span className="text-text">{s.startedOn}</span>
              {s.active && <span className="text-accent font-medium">active</span>}
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="label">target days</p>
                <p className="data-number">{s.targetDays}</p>
              </div>
              <div>
                <p className="label">penalty</p>
                <p className="text-text-dim">{s.penalty || '—'}</p>
              </div>
            </div>
            {!s.active && s.breakReason && (
              <p className="mt-2 text-text-dim">broke: {s.breakReason}</p>
            )}
          </article>
        ))}
      </div>
    </PageShell>
  );
}