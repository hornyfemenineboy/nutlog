'use client';

import { useEffect, useState } from 'react';
import { repo } from '@/lib/repo';
import { PageShell } from '@/components/ui/page-shell';
import { LEXICON } from '@/lib/lexicon';
import { formatBytes } from '@/lib/format';

export default async function SettingsPage() {
  const [quota, setQuota] = useState<{ percent: number } | null>(null);
  const [settings, setSettings] = useState<Record<string, unknown>>({});

  useEffect(() => {
    let mounted = true;
    repo.checkStorageQuota().then((q) => {
      if (mounted) setQuota(q);
    });
    repo.getSettings().then((s) => {
      if (mounted) setSettings(s);
    });
    return () => { mounted = false; };
  }, []);

  return (
    <PageShell title={LEXICON.nav.settings}>
      <div className="settings-page">
        <div className="settings-section card p-6 mb-6">
          <h2 className="text-text mb-4">{LEXICON.settings.publishSnapshot}</h2>
          <p className="text-text-dim text-sm mb-4">
            writes the local database to public/data/snapshot.json and copies pending media into public/media/
          </p>
          <button className="btn btn-primary">
            {LEXICON.settings.publishSnapshot}
          </button>
        </div>

        <div className="settings-section card p-6 mb-6">
          <h2 className="text-text mb-4">{LEXICON.settings.backup}</h2>
          <div className="flex gap-2 mb-4">
            <button className="btn btn-secondary">{LEXICON.backup.export}</button>
            <button className="btn btn-secondary">{LEXICON.backup.import}</button>
          </div>
          <p className="text-text-dim text-sm">{LEXICON.backup.warning14Days}</p>
        </div>

        <div className="settings-section card p-6 mb-6">
          <h2 className="text-text mb-4">{LEXICON.settings.storage}</h2>
          <div className="mb-2">
            {quota ? (
              <span className="data-number">{quota.percent}%</span>
            ) : (
              <span className="text-faint">—</span>
            )}{' '}
            <span className="text-text-dim">used</span>
          </div>
          {quota && quota.percent > 70 && (
            <p className="text-warn text-sm">{LEXICON.errors.storageFull(quota.percent)}</p>
          )}
        </div>

        <div className="settings-section card p-6">
          <h2 className="text-text mb-4">{LEXICON.settings.data}</h2>
          <p className="text-text-dim text-sm mb-4">
            if you log something, it stays in your browser, not mine.
          </p>
          <button className="btn btn-danger">
            clear all local data
          </button>
        </div>

        <div className="mt-8 text-text-dim text-xs">
          <p>or4acle</p>
          <p className="font-mono">{new Date().toISOString().split('T')[0]}</p>
        </div>
      </div>
    </PageShell>
  );
}