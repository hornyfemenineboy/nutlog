import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { formatDateTime } from '@/lib/format';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default async function LogPage() {
  const sessions = await repo.getSessions();

  if (sessions.length === 0) {
    return (
      <PageShell title={LEXICON.nav.history}>
        <div className="empty-state">
          <p>{LEXICON.empty.history}</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={LEXICON.nav.history}>
      <div className="log-list">
        {sessions.map((s) => (
          <article key={s.id} className="log-row card p-4">
            <div className="log-row-main">
              <time className="data-number text-faint text-sm">
                {formatDateTime(s.startedAt)}
              </time>
              <span className="ml-2 text-text">
                {s.durationS}s{'\u00a0'}•{'\u00a0'}
                {s.edgesHeld} edges held{'\u00a0'}•{'\u00a0'}
                {s.heldIt ? 'held it' : 'came'}
              </span>
              {s.intensity && (
                <span className="ml-2 text-text-dim">
                  intensity {s.intensity}
                </span>
              )}
            </div>
            {s.note && (
              <p className="log-row-note mt-2 text-text-dim">{s.note}</p>
            )}
          </article>
        ))}
      </div>
    </PageShell>
  );
}