import { PageShell } from '@/components/ui/page-shell';

export const dynamic = 'force-static';

export default function RacePage() {
  return (
    <PageShell title="bar chart race">
      <div className="race-page">
        <div className="race-svg card p-4">
          <svg width="700" height="400" viewBox="0 0 700 400" xmlns="http://www.w3.org/2000/svg">
            <rect width="700" height="400" fill="var(--color-surface)" />
            <text x="350" y="200" textAnchor="middle" fill="var(--color-text-dim)" fontSize="14">
              bar chart race — tag frequency over the year
            </text>
          </svg>
        </div>
        <div className="mt-4">
          <button className="btn btn-secondary">export frames</button>
        </div>
      </div>
    </PageShell>
  );
}