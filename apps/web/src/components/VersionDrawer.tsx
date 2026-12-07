import { useEffect, useState } from 'react';
import type { ArtifactView, VersionSummary } from '@afa/shared';
import { RotateCcw, X } from 'lucide-react';
import { listVersions, restoreVersion } from '../lib/api.js';

interface VersionDrawerProps {
  artifactId: string;
  currentVersion: number;
  canEdit: boolean;
  editSecret: string | null;
  onClose: () => void;
  onRestored: (artifact: ArtifactView) => void;
}

export function VersionDrawer({
  artifactId,
  currentVersion,
  canEdit,
  editSecret,
  onClose,
  onRestored,
}: VersionDrawerProps) {
  const [versions, setVersions] = useState<VersionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    listVersions(artifactId)
      .then(setVersions)
      .finally(() => setLoading(false));
  }, [artifactId, currentVersion]);

  const handleRestore = async (ver: number) => {
    setRestoring(ver);
    try {
      const updated = await restoreVersion(artifactId, ver, editSecret);
      onRestored(updated);
    } finally {
      setRestoring(null);
    }
  };

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div>
          <h3 className="text-sm font-semibold">Version History</h3>
          <p className="text-[11px] text-zinc-500">Saved in Durable Object SQLite</p>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {loading ? (
          <div className="py-10 text-center text-xs text-zinc-500">Loading versions...</div>
        ) : (
          versions.map((v) => (
            <div
              key={v.version}
              className="rounded-xl border border-zinc-200 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900/70"
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="font-mono font-semibold text-indigo-500">v{v.version}</span>
                <span className="text-[11px] text-zinc-400">
                  {new Date(v.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="font-medium text-zinc-800 dark:text-zinc-200">{v.message}</div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-500">
                <span>by {v.author}</span>
                {canEdit && v.version !== currentVersion && (
                  <button
                    disabled={restoring !== null}
                    onClick={() => handleRestore(v.version)}
                    className="inline-flex items-center gap-1 text-indigo-500 hover:underline disabled:opacity-50"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {restoring === v.version ? 'Restoring...' : 'Restore'}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
