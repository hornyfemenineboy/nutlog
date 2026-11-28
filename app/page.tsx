import { notFound } from 'next/navigation';
import { repo } from '@/lib/repo';
import { LEXICON } from '@/lib/lexicon';
import { PageShell } from '@/components/ui/page-shell';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/format';

export const dynamic = 'force-static';

export default async function HomePage() {
  const snapshot = await repo.getSnapshot();
  const sessions = snapshot.sessions.slice(0, 10);

  if (sessions.length === 0 && snapshot.media.length === 0 && snapshot.links.length === 0) {
    return (
      <PageShell title={LEXICON.nav.today}>
        <div className="empty-state">
          <p>{LEXICON.empty.history}</p>
        </div>
      </PageShell>
    );
  }

  const lastSession = sessions[0];
  const daysSince = lastSession
    ? Math.floor((Date.now() - lastSession.startedAt) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <PageShell title={LEXICON.nav.today}>
      <div className="home-grid">
        <div className="home-today">
          <p className="label">{LEXICON.time.lastTime}</p>
          {lastSession ? (
            <p className="data-number text-text">
              {formatDateTime(lastSession.startedAt)}
            </p>
          ) : (
            <p className="text-faint">Never</p>
          )}
        </div>

        <div className="home-streak">
          <p className="label">days since</p>
          <p className="data-number text-accent text-xl">
            {daysSince}
          </p>
        </div>

        <div className="home-tagline">
          <p>{LEXICON.home.tagline}</p>
        </div>

        <div className="home-actions">
          <Button variant="primary" className="w-full">
            {LEXICON.actions.came}
          </Button>
          <Button variant="ghost" className="w-full mt-4">
            {LEXICON.actions.logOne}
          </Button>
        </div>

        <div className="home-recent">
          <h2 className="text-text-dim text-xs uppercase tracking-wider mb-4">
            recent
          </h2>
          <ul className="space-y-2">
            {sessions.slice(0, 5).map((s) => (
              <li key={s.id} className="text-sm">
                <span className="data-number text-faint">
                  {formatDateTime(s.startedAt)}
                </span>{' '}
                {s.durationS}s{'\u00a0'}
                {s.heldIt ? 'held it' : 'came'}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PageShell>
  );
}