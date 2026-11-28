import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default function KioskPage() {
  return (
    <PageShell title={LEXICON.kiosk.title}>
      <div className="kiosk-page">
        <div className="kiosk-display card p-8 flex flex-col items-center justify-center min-h-[500px]">
          <div className="text-accent text-6xl font-mono">0</div>
          <p className="mt-4 text-text-dim">today</p>
          <div className="mt-8 w-full max-w-xs">
            <p className="label mb-2">24h</p>
            <div className="h-4 bg-line rounded-input overflow-hidden">
              <div className="h-full bg-accent w-1/2" />
            </div>
          </div>
          <div className="mt-8">
            <p className="label">last time</p>
            <p className="data-number text-xl" id="kiosk-last-time">—</p>
          </div>
          <div className="mt-4">
            <p className="label">active streak</p>
            <p className="data-number text-xl">0 days</p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}