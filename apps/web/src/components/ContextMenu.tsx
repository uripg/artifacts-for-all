import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HotkeysProvider, useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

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
    const onWheel = () => onClose();

    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('wheel', onWheel);
    };
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      role="menu"
      data-slot="context-menu-content"
      onContextMenu={(e) => e.preventDefault()}
      style={{ left: `${pos.left}px`, top: `${pos.top}px` }}
      className="afa-context-menu fixed z-50 flex min-w-48 flex-col gap-0.5 rounded-[8px] border border-border bg-popover/98 p-1 text-popover-foreground shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-md outline-none"
    >
      <HotkeysProvider scope="menu" exclusive>
        <MenuKeys onClose={onClose} />
      </HotkeysProvider>
      {items.map((entry, idx) => {
        if (entry.type === 'separator') {
          return <Separator key={`sep-${idx}`} className="my-1" />;
        }
        return (
          <Button
            key={`${entry.label}-${idx}`}
            type="button"
            role="menuitem"
            variant="ghost"
            size="sm"
            disabled={entry.disabled}
            onClick={() => {
              if (entry.disabled) return;
              onClose();
              entry.onSelect();
            }}
            className={cn(
              'h-7 w-full justify-between rounded-[6px] px-2 font-normal',
              entry.danger &&
                'text-destructive hover:bg-destructive/10 hover:text-destructive',
            )}
          >
            <span className="flex min-w-0 items-center gap-2 truncate">
              {entry.icon && <span className="shrink-0">{entry.icon}</span>}
              <span className="truncate font-medium">{entry.label}</span>
            </span>
            {entry.shortcut && (
              <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground">
                {entry.shortcut}
              </span>
            )}
          </Button>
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

export function SelectionActionBar({ className, style, children }: SelectionActionBarProps) {
  return (
    <div
      data-slot="selection-action-bar"
      style={style}
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        'pointer-events-auto flex items-center gap-1 rounded-[8px] border border-border bg-popover/98 p-1 text-popover-foreground shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md',
        className,
      )}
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
  /** A key badge (KeyHint) shown while its modifier is held. */
  hint?: React.ReactNode;
  onClick: () => void;
}

export function SelectionActionButton({
  icon,
  label,
  title,
  active,
  danger,
  hint,
  onClick,
}: SelectionActionButtonProps) {
  return (
    <Button
      type="button"
      title={title || label}
      variant={danger ? 'destructive' : active ? 'default' : 'ghost'}
      size={label ? 'xs' : 'icon-xs'}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="rounded-[6px]"
    >
      {icon}
      {label && <span>{label}</span>}
      {hint}
    </Button>
  );
}

// The open menu owns the keyboard; Escape closes it.
function MenuKeys({ onClose }: { onClose: () => void }) {
  useHotkey(useAppHotkeys()['menu.close'], onClose);
  return null;
}
