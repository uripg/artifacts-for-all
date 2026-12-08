import type { ArtifactType } from '@afa/shared';
import { cn } from 'cn';

/** 5×5 dot patterns, one per kind. 'X' is a lit dot. */
const PATTERNS: Record<ArtifactType | 'check', string[]> = {
  canvas: ['XXXXX', 'X...X', 'X.X.X', 'X...X', 'XXXXX'],
  doc: ['XXX..', '.....', 'XXXXX', '.....', 'XXXX.'],
  sheet: ['XXXXX', 'X.X.X', 'XXXXX', 'X.X.X', 'XXXXX'],
  slides: ['XXXXX', 'X...X', 'XXXXX', '..X..', '.XXX.'],
  app: ['X.X..', '.....', 'XXXXX', 'X...X', 'XXXXX'],
  dashboard: ['....X', '..X.X', '..X.X', 'X.X.X', 'XXXXX'],
  review: ['..X..', '.XXX.', '..X..', '.....', '.XXX.'],
  diagram: ['XX...', 'XXX..', '..X..', '..XXX', '...XX'],
  media: ['X....', 'XXX..', 'XXXXX', 'XXX..', 'X....'],
  board: ['X.X.X', 'X.X.X', 'X.X..', 'X....', '.....'],
  form: ['X.XXX', '.....', 'X.XXX', '.....', 'X.XX.'],
  check: ['....X', '...X.', 'X.X..', '.X...', '.....'],
};

export type DotIconKind = keyof typeof PATTERNS;

/** A kind's dot icon. Lit dots use currentColor; with `grid`, unlit dots show faintly. */
export function DotIcon({
  kind,
  grid = false,
  className,
  label,
}: {
  kind: DotIconKind;
  grid?: boolean;
  className?: string;
  label?: string;
}) {
  const rows = PATTERNS[kind] ?? PATTERNS.doc;
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn('size-6 shrink-0', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {rows.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === 'X' ? (
            <circle key={`${x}-${y}`} cx={4 + x * 8} cy={4 + y * 8} r={3} fill="currentColor" />
          ) : grid ? (
            <circle key={`${x}-${y}`} cx={4 + x * 8} cy={4 + y * 8} r={1.2} fill="var(--dot-off)" />
          ) : null,
        ),
      )}
    </svg>
  );
}

const P = ['XXXX.', 'X...X', 'X...X', 'X...X', 'XXXX.', 'X....', 'X....', 'X....'];

/** The Pokki mark: a dot P with a sub-Pokki nested in its bowl. */
export function PokkiLogo({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={cn('size-7 shrink-0', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {P.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === 'X' ? <circle key={`${x}-${y}`} cx={20 + x * 10} cy={5 + y * 10} r={4.4} fill="currentColor" /> : null,
        ),
      )}
      <rect x={31} y={16} width={18} height={18} rx={5} fill="currentColor" />
    </svg>
  );
}

/** Logo plus wordmark. */
export function PokkiWordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 text-foreground', className)}>
      <PokkiLogo />
      <span className="text-[22px] font-semibold tracking-[-0.02em]">pokki</span>
    </span>
  );
}

/** A row of dots: `value` of `total` lit. Warn turns the lit dots orange. */
export function DotMeter({
  total,
  value,
  warn = false,
  label,
  className,
}: {
  total: number;
  value: number;
  warn?: boolean;
  label: string;
  className?: string;
}) {
  const lit = Math.max(0, Math.min(total, Math.round(value)));
  return (
    <svg
      viewBox={`0 0 ${total * 12} 12`}
      width={total * 12}
      height={12}
      className={cn('max-w-full shrink-0', className)}
      role="img"
      aria-label={label}
    >
      {Array.from({ length: total }, (_, i) => (
        <circle
          key={i}
          cx={6 + i * 12}
          cy={6}
          r={i < lit ? 4.5 : 2.2}
          fill={i < lit ? (warn ? 'var(--warn-dot)' : 'var(--dot-on)') : 'var(--dot-off)'}
        />
      ))}
    </svg>
  );
}

/** A small status dot. */
export function Dot({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn('inline-block size-2 shrink-0 rounded-full bg-dot-on', className)} />;
}
