import { useState } from 'react';
import type { OwnedPokkiSummary } from '@afa/shared';
import { CopyIcon, Trash2Icon } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { DotIcon } from '@/components/brand/dots';
import { daysLeft, timeAgo } from '@/components/brand/site';
import { KIND_MAP } from '../lib/kinds.js';

interface PokkiCardProps {
  pokki: OwnedPokkiSummary;
  expiryWarn: boolean;
  copied: boolean;
  onOpen: () => void;
  onCopy: () => void;
  onDelete: () => void;
}

/** A file-browser tile: the pokki's last saved look on top, its name and age below. */
export function PokkiCard({ pokki: p, expiryWarn, copied, onOpen, onCopy, onDelete }: PokkiCardProps) {
  // The version is in the address, so an edit shows a new thumbnail and an unedited pokki never downloads it twice.
  const src = `/api/v1/artifacts/${p.id}/preview.svg?v=${p.version}`;
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const d = daysLeft(p.expiresAt);
  return (
    <div className="group relative">
      <a
        href={p.editUrl}
        onClick={(e) => {
          e.preventDefault();
          onOpen();
        }}
        className="flex flex-col gap-2.5 rounded-[20px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div
          className={cn(
            'relative aspect-[16/10] overflow-hidden rounded-[18px] border border-border bg-muted transition-colors group-hover:border-foreground/40',
            state === 'loading' && 'animate-pulse',
          )}
        >
          {state === 'failed' ? (
            <div className="grid size-full place-items-center">
              <DotIcon kind={p.type} grid className="size-10 text-dot-on" />
            </div>
          ) : (
            <img
              src={src}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              onLoad={() => setState('ready')}
              onError={() => setState('failed')}
              className="size-full object-cover"
            />
          )}
          {expiryWarn && d !== null && (
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 font-mono text-[11px] text-warn backdrop-blur">
              <span className="size-1.5 rounded-full bg-warn-dot" aria-hidden="true" />
              {d === 0 ? 'Expires today' : `${d}d left`}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2.5 px-1">
          <DotIcon kind={p.type} grid className="size-6 shrink-0 text-dot-on" />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[14px] font-semibold">{p.title}</span>
            <span className="truncate text-[12px] text-muted-foreground">
              {KIND_MAP[p.type]?.short ?? p.type} · {timeAgo(p.updatedAt)}
            </span>
          </div>
        </div>
      </a>
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
        <Button variant="outline" size="icon" className="bg-background/90 backdrop-blur" onClick={onCopy} aria-label={copied ? 'Link copied' : 'Copy link'}>
          <CopyIcon />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label={`Delete ${p.title}`}
          className="bg-background/90 text-muted-foreground backdrop-blur hover:text-destructive"
          onClick={onDelete}
        >
          <Trash2Icon />
        </Button>
      </div>
    </div>
  );
}
