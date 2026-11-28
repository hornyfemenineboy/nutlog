import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default function EdgingPage() {
  return (
    <PageShell title={LEXICON.nav.edging}>
      <div className="edging-page">
        <div className="timer-card card p-6">
          <div className="timer-display">
            <span className="data-number text-4xl">00:00</span>
          </div>
          <div className="timer-controls mt-6 flex gap-2">
            <button className="btn btn-secondary">pause</button>
            <button className="btn btn-primary">resume</button>
          </div>
          <div className="timer-settings mt-6 grid grid-cols-2 gap-4">
            <div>
              <p className="label">interval</p>
              <input type="number" className="w-full border border-line bg-surface text-text rounded-input px-3 py-2" />
            </div>
            <div>
              <p className="label">target edges</p>
              <input type="number" className="w-full border border-line bg-surface text-text rounded-input px-3 py-2" />
            </div>
          </div>
          <div className="timer-resistance mt-4">
            <p className="label">resistance</p>
            <div className="resistance-bar h-2 bg-line rounded-input overflow-hidden">
              <div className="h-full bg-accent w-1/3" />
            </div>
          </div>
          <p className="mt-4 text-faint text-sm">
            {LEXICON.edging.edgesHeld}: <span className="data-number">0</span>
          </p>
        </div>
        <div className="mt-6">
          <p className="text-text-dim text-sm">{LEXICON.edging.weeklyResistance}</p>
        </div>
      </div>
    </PageShell>
  );
}