import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CopyIcon, LockIcon, PencilIcon, RefreshCwIcon, TerminalIcon } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { rotateEditSecret } from '../lib/api.js';
import { AccessSection } from './AccessSection.js';
import { ExploreSection } from './ExploreSection.js';

interface ShareModalProps {
  artifactId: string;
  editSecret: string | null;
  canEdit?: boolean;
  onEditSecretRotated?: (editSecret: string) => void;
  onClose: () => void;
}

export function ShareModal({
  artifactId,
  editSecret,
  canEdit = false,
  onEditSecretRotated,
  onClose,
}: ShareModalProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const copiedTimerRef = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(copiedTimerRef.current), []);
  const [rotating, setRotating] = useState(false);
  const [rotateError, setRotateError] = useState<string | null>(null);

  const rotate = async () => {
    setRotating(true);
    setRotateError(null);
    try {
      const res = await rotateEditSecret(artifactId);
      onEditSecretRotated?.(res.editSecret);
    } catch (err) {
      setRotateError(err instanceof Error ? err.message : 'Failed to rotate edit link');
    } finally {
      setRotating(false);
    }
  };
  const origin = window.location.origin;
  const viewUrl = `${origin}/p/${artifactId}`;
  const editUrl = editSecret ? `${viewUrl}#edit=${editSecret}` : null;

  const copy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => setCopied(null), 1500);
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Share Private Pokki</DialogTitle>
          <DialogDescription>
            Private by default (<code>noindex, nofollow</code>). Only people with the exact UUID link
            can access it.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <Card size="sm">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-1.5 text-xs font-medium">
                <LockIcon className="size-3.5 text-foreground" />
                View + Comment URL
                <Badge variant="secondary">Public link</Badge>
              </CardTitle>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => copy('view', viewUrl)}
              >
                {copied === 'view' ? (
                  <CheckIcon data-icon="inline-start" />
                ) : (
                  <CopyIcon data-icon="inline-start" />
                )}
                {copied === 'view' ? 'Copied' : 'Copy'}
              </Button>
            </CardHeader>
            <CardContent>
              <Input readOnly value={viewUrl} className="font-mono text-xs" />
            </CardContent>
          </Card>

          {editUrl && (
            <Alert>
              <PencilIcon />
              <AlertTitle className="flex items-center justify-between gap-2">
                <span>Browser Edit URL (keep secret)</span>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => copy('edit', editUrl)}
                >
                  {copied === 'edit' ? (
                    <CheckIcon data-icon="inline-start" />
                  ) : (
                    <CopyIcon data-icon="inline-start" />
                  )}
                  {copied === 'edit' ? 'Copied' : 'Copy'}
                </Button>
              </AlertTitle>
              <AlertDescription className="mt-1">
                <Input readOnly value={editUrl} className="font-mono text-xs" />
              </AlertDescription>
            </Alert>
          )}

          {canEdit && (
            <div className="flex flex-col gap-1">
              <Button variant="outline" size="xs" onClick={() => void rotate()} disabled={rotating}>
                <RefreshCwIcon data-icon="inline-start" />
                {rotating ? 'Rotating…' : 'Rotate edit link (owner)'}
              </Button>
              <p className="text-[11px] text-muted-foreground">
                Old edit links stop working and open editors drop to view-only.
              </p>
              {rotateError && <p className="text-[11px] text-destructive">{rotateError}</p>}
            </div>
          )}

          {canEdit && <AccessSection artifactId={artifactId} />}
          {canEdit && <ExploreSection artifactId={artifactId} />}

          <Card size="sm">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <TerminalIcon className="size-3.5" />
                Agent / CLI Reference
              </CardTitle>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => copy('cli', `pokki comments ${artifactId}`)}
              >
                {copied === 'cli' ? (
                  <CheckIcon data-icon="inline-start" />
                ) : (
                  <CopyIcon data-icon="inline-start" />
                )}
                {copied === 'cli' ? 'Copied' : 'Copy'}
              </Button>
            </CardHeader>
            <CardContent>
              <Input
                readOnly
                value={`pokki comments ${artifactId}`}
                className="font-mono text-xs"
              />
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
