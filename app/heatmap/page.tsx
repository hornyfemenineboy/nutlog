import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';
import { formatDateTime } from '@/lib/format';

export const dynamic = 'force-static';

export default async function HeatmapPage() {
  const snapshot = await repo.getSnapshot();
  const sessions = snapshot.sessions;

  const now = new Date();
  const currentYear = now.getFullYear();

  if (sessions.length === 0) {
    return (
      <PageShell title={LEXICON.nav.heatmap}>
        <div className="empty-state">
          <p>{LEXICON.empty.heatmap}</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={LEXICON.nav.heatmap}>
      <div className="heatmap-page">
        <div className="heatmap-controls flex flex-wrap gap-4 items-center mb-6">
          <div className="flex items-center gap-2">
            <label className="label">year</label>
            <select className="border border-line bg-surface text-text rounded-input px-3 py-2">
              <option value={String(currentYear)}>{currentYear}</option>
              <option value={String(currentYear - 1)}>{currentYear - 1}</option>
            </select>
          </div>
          <button className="btn btn-secondary">
            {LEXICON.heatmap.exportPng}
          </button>
        </div>

        <div className="heatmap-grid card p-4">
          <div className="heatmap-svg-wrapper">
            <svg width="560" height="120" role="img" aria-label="contribution heatmap">
              <defs>
                <stop offset="0%" stopColor="var(--color-line)" id="stop0" />
                <stop offset="100%" stopColor="var(--color-accent)" id="stop1" />
                <linearGradient id="heatGradient">
                  <stop offset="0%" stopColor="var(--color-line)" />
                  <stop offset="25%" stopColor="#4a4b4e" />
                  <stop offset="50%" stopColor="#9a342f" />
                  <stop offset="75%" stopColor="#c84a45" />
                  <stop offset="100%" stopColor="var(--color-accent)" />
                </linearGradient>
              </defs>
              {Array.from({ length: 53 }, (_, week) => (
                <g key={week}>
                  {Array.from({ length: 7 }, (_, day) => (
                    <rect
                      key={day}
                      x={week * 10 + 2}
                      y={day * 16 + 2}
                      width="8"
                      height="14"
                      fill="var(--color-line)"
                      rx="1"
                    />
                  ))}
                </g>
              ))}
            </svg>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-text-dim text-sm">
            {sessions.length} sessions logged
          </p>
        </div>
      </div>
    </PageShell>
  );
}