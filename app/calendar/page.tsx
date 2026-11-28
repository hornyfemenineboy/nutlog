import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default function CalendarPage() {
  return (
    <PageShell title="calendar">
      <div className="calendar-page">
        <div className="calendar-3d card h-[600px]">
          <div className="flex h-full items-center justify-center">
            <p className="text-text-dim">{LEXICON.calendar3d.fallback}</p>
          </div>
        </div>
        <p className="mt-4 text-xs text-faint">{LEXICON.calendar3d.clickForSummary}</p>
      </div>
    </PageShell>
  );
}