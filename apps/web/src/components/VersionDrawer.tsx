import { useEffect, useState } from 'react';
import type { ArtifactView, VersionSummary } from '@afa/shared';
import { RotateCcwIcon, XIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { listVersions, restoreVersion } from '../lib/api.js';

interface VersionDrawerProps {
  artifactId: string;
  currentVersion: number;
  canEdit: boolean;
  editSecret: string | null;
  onClose: () => void;
  /** Called right before a restore: drop the pending live edit so it cannot overwrite the restore. */
  onBeforeRestore?: () => void;
  onRestored: (artifact: ArtifactView) => void;
}

export function VersionDrawer({
  artifactId,
  currentVersion,
  canEdit,
  editSecret,
  onClose,
  onBeforeRestore,
  onRestored,
}: VersionDrawerProps) {
  const [versions, setVersions] = useState<VersionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    listVersions(artifactId)
      .then((rows) => {
        if (!active) return;
        setVersions(rows);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load versions');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [artifactId, currentVersion]);

  const handleRestore = async (ver: number) => {
    setRestoring(ver);
    setError(null);
    try {
      onBeforeRestore?.();
      const updated = await restoreVersion(artifactId, ver, editSecret);
      onRestored(updated);
    } catch (err) {
      setError(`Could not restore v${ver}: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setRestoring(null);
    }
  };

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-border bg-card max-md:absolute max-md:inset-0 max-md:z-40 max-md:w-full max-md:border-l-0">
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <h3 className="text-sm font-[510] tracking-[-0.011em] text-foreground">Version History</h3>
          <p className="text-[11px] text-muted-foreground">Saved in Durable Object SQLite</p>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close history">
          <XIcon />
        </Button>
      </div>

      <Separator />

      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-2.5 p-3">
          {error && (
            <p className="px-1 text-[11px] text-destructive" role="alert">
              {error}
            </p>
          )}
          {loading ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              Loading versions...
            </div>
          ) : (
            versions.map((v) => (
              <Card key={v.version} size="sm">
                <CardContent className="flex flex-col gap-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="font-mono text-[11px]">
                      v{v.version}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(v.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="font-medium text-foreground">{v.message}</div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>by {v.author}</span>
                    {canEdit && v.version !== currentVersion && (
                      <Button
                        variant="ghost"
                        size="xs"
                        disabled={restoring !== null}
                        onClick={() => handleRestore(v.version)}
                      >
                        <RotateCcwIcon data-icon="inline-start" />
                        {restoring === v.version ? 'Restoring...' : 'Restore'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}
