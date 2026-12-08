import { useMemo, useState } from 'react';
import { useAppHotkeyList, useAppHotkeys, useHotkey, useHotkeyHint } from '@tanstack/react-hotkeys';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { cn } from 'cn';
import { displayHotkey, runHotkey, type AppHotkeyId } from '../lib/hotkeys.js';

// The command palette (Mod+K) and the shortcut cheat sheet (?), both read from the app hotkey
// registry, so they list every command with the binding the user has now (T-051).

type Item = ReturnType<typeof useAppHotkeyList>[number];
const nameOf = (it: Item) => String((it.appHotkey.meta as { name?: string } | undefined)?.name ?? it.appHotkey.id);
const groupOf = (it: Item) => String((it.appHotkey.meta as { group?: string } | undefined)?.group ?? 'Other');
// The open palette's own scope suspends the page's commands; they run once it closes.
const usableNow = (it: Item) => it.status === 'active' || it.status === 'suspended';
const bindingOf = (it: Item) => (it.appHotkey.hotkey ? displayHotkey(it.appHotkey.hotkey as string | string[]) : 'Unassigned');

export function CheatSheetList() {
  const items = useAppHotkeyList();
  const groups = useMemo(() => {
    const m = new Map<string, Item[]>();
    for (const it of items) m.set(groupOf(it), [...(m.get(groupOf(it)) ?? []), it]);
    return [...m];
  }, [items]);
  return (
    <div className="grid max-h-[65vh] gap-4 overflow-y-auto pr-1">
      {groups.map(([group, list]) => (
        <section key={group} aria-label={group}>
          <h3 className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{group}</h3>
          <ul className="grid gap-1">
            {list.map((it) => (
              <li key={it.appHotkey.id} data-id={it.appHotkey.id} className="flex items-center justify-between gap-3">
                <span>{nameOf(it)}</span>
                <span className="flex items-center gap-1.5">
                  {it.isCustom && <span className="text-[10px] text-muted-foreground">custom</span>}
                  <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px]">{bindingOf(it)}</kbd>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Palette({ onDone }: { onDone: () => void }) {
  const items = useAppHotkeyList();
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const shown = items.filter((it) => `${nameOf(it)} ${groupOf(it)}`.toLowerCase().includes(query.trim().toLowerCase()));
  const run = (it: Item | undefined) => {
    if (!it || !usableNow(it) || !it.appHotkey.hotkey || it.appHotkey.id === 'app.palette') return;
    onDone();
    const hotkey = it.appHotkey.hotkey as string | string[];
    // After the palette's own scope is gone, the command's registration hears its keys.
    window.setTimeout(() => runHotkey(hotkey), 60);
  };
  return (
    <div className="grid gap-3">
      <Input
        autoFocus
        aria-label="Search commands"
        placeholder="Type a command…"
        role="combobox"
        aria-expanded
        aria-controls="command-list"
        aria-activedescendant={shown[at] ? `cmd-${shown[at]!.appHotkey.id}` : undefined}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setAt(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') setAt((i) => Math.min(shown.length - 1, i + 1));
          else if (e.key === 'ArrowUp') setAt((i) => Math.max(0, i - 1));
          else if (e.key === 'Enter') run(shown[at]);
          else return;
          e.preventDefault();
        }}
      />
      <ul id="command-list" role="listbox" aria-label="Commands" className="grid max-h-[55vh] gap-0.5 overflow-y-auto">
        {shown.map((it, i) => {
          const usable = usableNow(it);
          return (
            <li
              key={it.appHotkey.id}
              id={`cmd-${it.appHotkey.id}`}
              role="option"
              aria-selected={i === at}
              aria-disabled={!usable}
              onMouseEnter={() => setAt(i)}
              onClick={() => run(it)}
              className={cn(
                'flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-1.5',
                i === at && 'bg-accent',
                !usable && 'cursor-default opacity-50',
              )}
            >
              <span>
                {nameOf(it)} <span className="text-xs text-muted-foreground">· {groupOf(it)}</span>
              </span>
              <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px]">{bindingOf(it)}</kbd>
            </li>
          );
        })}
        {!shown.length && <li className="px-2 py-1.5 text-muted-foreground">No matching command</li>}
      </ul>
    </div>
  );
}

export function CommandCenter() {
  const [open, setOpen] = useState<'palette' | 'cheatsheet' | null>(null);
  const keys = useAppHotkeys();
  useHotkey(keys['app.palette'], () => setOpen('palette'));
  useHotkey(keys['app.cheatsheet'], () => setOpen('cheatsheet'));
  return (
    <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
      {open && (
        <DialogContent className="sm:max-w-lg">
          <DialogTitle>{open === 'palette' ? 'Commands' : 'Keyboard shortcuts'}</DialogTitle>
          {open === 'palette' ? <Palette onDone={() => setOpen(null)} /> : <CheatSheetList />}
        </DialogContent>
      )}
    </Dialog>
  );
}

/** A key badge shown on a button while the user holds a modifier of its command. */
export function KeyHint({ id }: { id: AppHotkeyId }) {
  const hotkey = useAppHotkeys()[id]?.hotkey as string | null | undefined;
  const show = useHotkeyHint((hotkey || '') as never);
  if (!hotkey || !show) return null;
  return <kbd className="ml-1 rounded border bg-muted px-1 font-mono text-[10px]">{displayHotkey(hotkey)}</kbd>;
}
