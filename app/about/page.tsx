import { LEXICON } from '@/lib/lexicon';
import { PageShell } from '@/components/ui/page-shell';

export const dynamic = 'force-static';

export default function AboutPage() {
  return (
    <PageShell title="about">
      <div className="about-page">
        {LEXICON.about.map((line, i) => (
          <p key={i} className="mb-4 leading-relaxed">
            {line}
          </p>
        ))}
      </div>
    </PageShell>
  );
}