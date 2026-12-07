import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export type ContextMenuEntry =
  | { type: 'separator' }
  | {
      type?: 'item';
      label: string;
      icon?: React.ReactNode;
      shortcut?: string;
      danger?: boolean;
      disabled?: boolean;
      onSelect: () => void;
    };

interface ContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuEntry[];
  onClose: () => void;
}

export function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: x, top: y });

  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
    const maxTop = Math.max(8, window.innerHeight - rect.height - 8);
    setPos({
      left: Math.min(Math.max(8, x), maxLeft),
      top: Math.min(Math.max(8, y), maxTop),
    });
  }, [x, y, items.length]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onWheel = () => onClose();

    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onWheel);
    };
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      role="menu"
      onContextMenu={(e) => e.preventDefault()}
      style={{ left: `${pos.left}px`, top: `${pos.top}px` }}
      className="afa-context-menu fixed z-50 min-w-48 rounded-xl border border-zinc-200 bg-white/95 p-1.5 text-xs text-zinc-800 shadow-2xl backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95 dark:text-zinc-100"
    >
      {items.map((entry, idx) => {
        if (entry.type === 'separator') {
          return <div key={`sep-${idx}`} className="my-1 h-px bg-zinc-200 dark:bg-zinc-800" />;
        }
        return (
          <button
            key={`${entry.label}-${idx}`}
            type="button"
            role="menuitem"
            disabled={entry.disabled}
            onClick={() => {
              if (entry.disabled) return;
              onClose();
              entry.onSelect();
            }}
            className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left transition ${
              entry.disabled
                ? 'cursor-not-allowed opacity-40'
                : entry.danger
                  ? 'text-red-600 hover:bg-red-500/10 dark:text-red-400'
                  : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <span className="flex items-center gap-2 truncate">
              {entry.icon && <span className="shrink-0">{entry.icon}</span>}
              <span className="truncate font-medium">{entry.label}</span>
            </span>
            {entry.shortcut && (
              <span className="shrink-0 font-mono text-[10px] text-zinc-400">
                {entry.shortcut}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface SelectionActionBarProps {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export function SelectionActionBar({ className = '', style, children }: SelectionActionBarProps) {
  return (
    <div
      style={style}
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className={`pointer-events-auto flex items-center gap-1 rounded-xl border border-zinc-200 bg-white/95 p-1 text-xs text-zinc-800 shadow-xl backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95 dark:text-zinc-100 ${className}`}
    >
      {children}
    </div>
  );
}

interface SelectionActionButtonProps {
  icon?: React.ReactNode;
  label?: string;
  title?: string;
  active?: boolean;
  danger?: boolean;
  onClick: () => void;
}

export function SelectionActionButton({
  icon,
  label,
  title,
  active,
  danger,
  onClick,
}: SelectionActionButtonProps) {
  return (
    <button
      type="button"
      title={title || label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
        danger
          ? 'text-red-600 hover:bg-red-500/10 dark:text-red-400'
          : active
            ? 'bg-indigo-600 text-white'
            : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
      }`}
    >
      {icon}
      {label && <span>{label}</span>}
    </button>
  );
}
