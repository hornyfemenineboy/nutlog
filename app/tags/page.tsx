import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';

export const dynamic = 'force-static';

export default async function TagsPage() {
  const tags = await repo.getTags();

  if (tags.length === 0) {
    return (
      <PageShell title={LEXICON.nav.tags}>
        <div className="empty-state">
          <p>No tags yet. Tags are created when you log sessions.</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={LEXICON.nav.tags}>
      <div className="tags-page">
        <div className="tag-list">
          {tags.map((t) => (
            <div key={t.id} className="tag-row card p-4 mb-3 flex justify-between items-center">
              <span className="text-text">{t.label}</span>
              <span className="data-number text-faint">0 sessions</span>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}