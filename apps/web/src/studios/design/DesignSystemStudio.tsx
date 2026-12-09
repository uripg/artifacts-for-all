import { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  CSS_COLOR_RE,
  DesignTokenSchema,
  TOKEN_GROUPS,
  contrastChecks,
  resolveToken,
  tokenGroup,
  tokensCss,
  tokensJson,
  tokensTailwind,
  type CommentAnchor,
  type DesignComponent,
  type DesignSystemData,
  type DesignToken,
} from '@afa/shared';
import { CopyIcon, MessageSquareIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CodeEditor } from '@/components/code/CodeEditor';
import { CodeText } from '@/components/code/CodeText';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { getDesignConsumers } from '../../lib/api.js';

type Section = { kind: 'group'; group: (typeof TOKEN_GROUPS)[number] } | { kind: 'component'; id: string } | { kind: 'guidelines' } | { kind: 'assets' };

interface DesignSystemStudioProps {
  artifactId: string;
  data: DesignSystemData;
  canEdit: boolean;
  jumpAnchor?: { anchor: CommentAnchor; seq: number } | null;
  onChange: (next: DesignSystemData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
}

const fill = (html: string, variant: string, state: string) =>
  html.replace(/\{variant\}/g, variant).replace(/\{state\}/g, state === 'disabled' ? 'disabled' : state);

/** One component, every variant × state, in a script-less sandboxed frame wearing the tokens. */
function ComponentPreview({ ds, c, theme }: { ds: DesignSystemData; c: DesignComponent; theme: string }) {
  const variants = c.variants.length ? c.variants : ['default'];
  const states = c.states.length ? c.states : ['default'];
  const cells = variants
    .map((v) => `<div class="row"><span class="tag">${v}</span>${states.map((s) => `<div class="cell">${fill(c.html, v, s)}<small>${s}</small></div>`).join('')}</div>`)
    .join('');
  const srcDoc = `<!doctype html><html class="${theme}" data-theme="${theme}"><head><style>${tokensCss(ds)}
body{margin:0;padding:20px;background:var(--color-background,#fff);color:var(--color-foreground,#000);font-family:var(--font-body,system-ui)}
.row{display:flex;align-items:center;gap:20px;margin-bottom:16px;flex-wrap:wrap}.cell{display:flex;flex-direction:column;gap:6px;align-items:flex-start}
small,.tag{font:11px ui-monospace,monospace;opacity:.6;min-width:64px}
${c.css ?? ''}</style></head><body>${cells}</body></html>`;
  return <iframe title={`${c.title} preview`} sandbox="" srcDoc={srcDoc} className="h-64 w-full rounded-md border border-border bg-white" />;
}

export function DesignSystemStudio({ artifactId, data, canEdit, jumpAnchor, onChange, onSelectionAnchorChange, onOpenComments }: DesignSystemStudioProps) {
  const [theme, setTheme] = useState(data.themes[0] ?? 'light');
  const [section, setSection] = useState<Section>({ kind: 'group', group: 'Color' });
  const [exportTab, setExportTab] = useState<'css' | 'tailwind' | 'json'>('css');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [newToken, setNewToken] = useState({ id: '', value: '' });
  const [consumers, setConsumers] = useState<{ count: number; consumers?: Array<{ id: string; title: string; pin?: number }> } | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  useEffect(() => {
    getDesignConsumers(artifactId).then(setConsumers).catch(() => setConsumers(null));
  }, [artifactId]);

  useEffect(() => {
    if (!jumpAnchor?.seq) return;
    const { tokenId, componentId } = jumpAnchor.anchor;
    if (tokenId) {
      const t = data.tokens.find((x) => x.id === tokenId);
      if (t) setSection({ kind: 'group', group: tokenGroup(t) });
      setTimeout(() => document.getElementById(`ds-token-${tokenId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
    } else if (componentId) setSection({ kind: 'component', id: componentId });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpAnchor]);

  const exportText = useMemo(
    () => (exportTab === 'css' ? tokensCss(data) : exportTab === 'tailwind' ? tokensTailwind(data) : tokensJson(data)),
    [data, exportTab],
  );
  const checks = useMemo(() => contrastChecks(data, theme), [data, theme]);

  const select = (anchor: CommentAnchor | null) => onSelectionAnchorChange?.(anchor);

  /** Commit a value for this theme (a single value stays shared by every theme). Invalid input stays a draft. */
  const commitValue = (t: DesignToken, raw: string) => {
    const value = raw.trim();
    const before = resolveToken(data, t.id, theme);
    const nextValue = typeof t.value === 'object' && t.value !== null ? { ...t.value, [theme]: value } : value;
    const parsed = DesignTokenSchema.safeParse({ ...t, value: nextValue });
    if (!parsed.success || value === before) return;
    setDrafts((d) => {
      const { [t.id]: _, ...rest } = d;
      return rest;
    });
    onChange(
      { ...data, tokens: data.tokens.map((x) => (x.id === t.id ? parsed.data : x)) },
      { checkpoint: true, message: `${t.id}${typeof t.value === 'object' ? ` ${theme}` : ''} ${before ?? ''} → ${value}` },
    );
  };

  const addToken = () => {
    if (section.kind !== 'group') return;
    const id = newToken.id.trim();
    const value = newToken.value.trim();
    const type = CSS_COLOR_RE.test(value) ? 'color' : /^-?[\d.]+(px|rem|em|%)$/.test(value) ? 'dimension' : /^[\d.]+m?s$/.test(value) ? 'duration' : undefined;
    const parsed = DesignTokenSchema.safeParse({ id, type, value });
    if (!parsed.success || data.tokens.some((t) => t.id === id)) return;
    onChange({ ...data, tokens: [...data.tokens, parsed.data] }, { checkpoint: true, message: `Added ${id}` });
    setNewToken({ id: '', value: '' });
  };

  const removeToken = (t: DesignToken) =>
    onChange({ ...data, tokens: data.tokens.filter((x) => x.id !== t.id) }, { checkpoint: true, message: `Removed ${t.id}` });

  const updateComponent = (id: string, patch: Partial<DesignComponent>) =>
    onChange({ ...data, components: data.components.map((c) => (c.id === id ? { ...c, ...patch } : c)) });

  const navItem = (label: string, count: number | null, active: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      className={cn('flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] hover:bg-muted', active && 'bg-muted font-medium')}
    >
      <span>{label}</span>
      {count !== null && <span className="font-mono text-[11px] text-muted-foreground">{count}</span>}
    </button>
  );

  const groupTokens = section.kind === 'group' ? data.tokens.filter((t) => tokenGroup(t) === section.group) : [];
  const component = section.kind === 'component' ? data.components.find((c) => c.id === section.id) : undefined;

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-background">
      <div data-chrome className="afa-toolbar chrome-flow flex items-center gap-3 border-b border-border bg-background px-4 py-2">
        <span className="font-mono text-[12px] text-muted-foreground">
          used by {consumers?.count ?? 0} Pokki{consumers?.count === 1 ? '' : 's'}
        </span>
        {consumers?.consumers?.slice(0, 4).map((c) => (
          <a key={c.id} href={`/p/${c.id}`} className="truncate text-[12px] underline-offset-2 hover:underline">
            {c.title}
            {c.pin ? ` · v${c.pin}` : ''}
          </a>
        ))}
        <div className="ml-auto">
          <ToggleGroup value={[theme]} onValueChange={(v: string[]) => v[0] && setTheme(v[0])} size="sm" variant="outline">
            {data.themes.map((th) => (
              <ToggleGroupItem key={th} value={th} className="capitalize">
                {th}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      {/* Below lg the code panel moves under the tokens; phones stack the nav on top too. */}
      <div className="flex min-h-0 flex-1 max-lg:grid max-lg:grid-cols-[13rem_minmax(0,1fr)] max-lg:grid-rows-[minmax(0,1fr)_16rem] short:grid-rows-[minmax(0,1fr)_7rem] stack:grid-cols-1 stack:grid-rows-[auto_minmax(0,1fr)_14rem]">
        <ScrollArea className="w-52 shrink-0 border-r border-border max-lg:row-span-2 max-lg:w-auto stack:row-span-1 stack:max-h-36 stack:border-r-0 stack:border-b">
          <nav className="space-y-4 p-3">
            <div>
              <div className="px-2.5 pb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Foundations</div>
              {TOKEN_GROUPS.map((g) => {
                const n = data.tokens.filter((t) => tokenGroup(t) === g).length;
                return n ? navItem(g, n, section.kind === 'group' && section.group === g, () => setSection({ kind: 'group', group: g })) : null;
              })}
            </div>
            <div>
              <div className="px-2.5 pb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Components</div>
              {data.components.map((c) =>
                navItem(c.title, Math.max(c.variants.length, 1), section.kind === 'component' && section.id === c.id, () => {
                  setSection({ kind: 'component', id: c.id });
                  select({ componentId: c.id });
                }),
              )}
            </div>
            <div>
              <div className="px-2.5 pb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Other</div>
              {navItem('Guidelines', null, section.kind === 'guidelines', () => setSection({ kind: 'guidelines' }))}
              {navItem('Assets', data.assets.length, section.kind === 'assets', () => setSection({ kind: 'assets' }))}
            </div>
          </nav>
        </ScrollArea>

        <ScrollArea className="min-w-0 flex-1">
          <div className="space-y-6 p-6">
            {section.kind === 'group' && (
              <>
                <h2 className="text-[15px] font-semibold">
                  {section.group} tokens · <span className="text-muted-foreground">{theme}</span>
                </h2>
                <div className="space-y-1.5">
                  {groupTokens.map((t) => {
                    const resolved = resolveToken(data, t.id, theme) ?? '';
                    const draft = drafts[t.id];
                    const shown = draft ?? resolved;
                    const invalid = draft !== undefined && !DesignTokenSchema.safeParse({ ...t, alias: undefined, value: draft.trim() }).success;
                    const isColor = tokenGroup(t) === 'Color';
                    return (
                      <div
                        key={t.id}
                        id={`ds-token-${t.id}`}
                        onClick={() => select({ tokenId: t.id })}
                        className="group flex items-center gap-3 rounded-md border border-border px-3 py-2"
                      >
                        {isColor && (
                          <label className="relative size-8 shrink-0 cursor-pointer rounded-md border border-border" style={{ background: resolved }}>
                            {canEdit && !t.alias && /^#[0-9a-f]{6}$/i.test(resolved) && (
                              <input
                                type="color"
                                aria-label={`Pick ${t.id}`}
                                value={resolved}
                                onChange={(e) => commitValue(t, e.target.value)}
                                className="absolute inset-0 cursor-pointer opacity-0"
                              />
                            )}
                          </label>
                        )}
                        <span className="w-44 shrink-0 font-mono text-[12px]">{t.id}</span>
                        {t.alias ? (
                          <span className="font-mono text-[12px] text-muted-foreground">
                            → {t.alias} ({resolved})
                          </span>
                        ) : (
                          <Input
                            value={shown}
                            disabled={!canEdit}
                            aria-invalid={invalid || undefined}
                            onChange={(e) => setDrafts((d) => ({ ...d, [t.id]: e.target.value }))}
                            onBlur={() => draft !== undefined && commitValue(t, draft)}
                            onKeyDown={(e) => e.key === 'Enter' && draft !== undefined && commitValue(t, draft)}
                            className={cn('h-8 max-w-64 font-mono text-[12px]', invalid && 'border-destructive')}
                          />
                        )}
                        {typeof t.value === 'string' && data.themes.length > 1 && (
                          <span className="text-[11px] text-muted-foreground">all themes</span>
                        )}
                        <div className="ml-auto flex gap-1 opacity-0 group-hover:opacity-100">
                          <Button size="icon-sm" variant="ghost" aria-label="Comment on token" onClick={() => { select({ tokenId: t.id }); onOpenComments?.(); }}>
                            <MessageSquareIcon />
                          </Button>
                          {canEdit && (
                            <Button size="icon-sm" variant="ghost" aria-label={`Remove ${t.id}`} onClick={() => removeToken(t)}>
                              <Trash2Icon />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {canEdit && (
                    <div className="flex items-center gap-2 pt-2">
                      <Input placeholder={`${section.group.toLowerCase()}.name`} value={newToken.id} onChange={(e) => setNewToken((n) => ({ ...n, id: e.target.value }))} className="h-8 w-44 font-mono text-[12px]" />
                      <Input placeholder="value" value={newToken.value} onChange={(e) => setNewToken((n) => ({ ...n, value: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && addToken()} className="h-8 w-44 font-mono text-[12px]" />
                      <Button size="sm" variant="outline" onClick={addToken}>
                        <PlusIcon /> Add token
                      </Button>
                    </div>
                  )}
                </div>
                {section.group === 'Color' && checks.length > 0 && (
                  <div>
                    <h3 className="pb-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Contrast checks</h3>
                    <ul className="space-y-1 text-[13px]">
                      {checks.map((c) => (
                        <li key={`${c.fg}-${c.bg}`} className="flex items-center gap-2">
                          <span className="font-mono text-[12px]">
                            {c.fg.replace('color.', '')} on {c.bg.replace('color.', '')}
                          </span>
                          <span className="font-mono text-[12px] text-muted-foreground">{c.ratio}:1</span>
                          <Badge variant={c.level === 'fail' || c.level === 'AA large' ? 'destructive' : 'secondary'}>{c.level}</Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}

            {component && (
              <>
                <div className="flex items-center gap-2">
                  <h2 className="text-[15px] font-semibold">{component.title}</h2>
                  {component.variants.map((v) => (
                    <button key={v} type="button" onClick={() => select({ componentId: component.id, variant: v })}>
                      <Badge variant="outline">{v}</Badge>
                    </button>
                  ))}
                  <Button size="icon-sm" variant="ghost" className="ml-auto" aria-label="Comment on component" onClick={() => { select({ componentId: component.id }); onOpenComments?.(); }}>
                    <MessageSquareIcon />
                  </Button>
                </div>
                <ComponentPreview ds={data} c={component} theme={theme} />
                {component.guidance && (
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{component.guidance}</ReactMarkdown>
                  </div>
                )}
                {canEdit && (
                  <div className="grid gap-3 md:grid-cols-2">
                    <CodeEditor lang="html" ariaLabel="HTML" value={component.html} onChange={(html) => updateComponent(component.id, { html })} className="h-48" />
                    <CodeEditor lang="css" ariaLabel="CSS" value={component.css ?? ''} onChange={(css) => updateComponent(component.id, { css })} className="h-48" />
                    <CodeEditor lang="md" ariaLabel="Guidance" placeholder="When to use, do / don't (Markdown)" value={component.guidance ?? ''} onChange={(guidance) => updateComponent(component.id, { guidance })} className="h-32 md:col-span-2" />
                  </div>
                )}
              </>
            )}

            {section.kind === 'guidelines' && (
              <div className="grid gap-4 md:grid-cols-2">
                {canEdit && (
                  <CodeEditor lang="md" ariaLabel="Guidelines" value={data.guidelines} onChange={(guidelines) => onChange({ ...data, guidelines })} className="h-[60dvh]" />
                )}
                <div className={cn('prose prose-sm max-w-none dark:prose-invert', !canEdit && 'md:col-span-2')}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{data.guidelines || '_No guidelines yet._'}</ReactMarkdown>
                </div>
              </div>
            )}

            {section.kind === 'assets' && (
              <ul className="space-y-2 text-[13px]">
                {data.assets.length === 0 && <li className="text-muted-foreground">No assets yet. Upload logos and fonts with `pokki upload`, then list them in assets.</li>}
                {data.assets.map((a) => (
                  <li key={a.assetId} className="flex items-center gap-2">
                    <Badge variant="outline">{a.role}</Badge>
                    <a className="underline-offset-2 hover:underline" href={`/p/${artifactId}/assets/${a.assetId}`} target="_blank" rel="noreferrer">
                      {a.name ?? a.assetId}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ScrollArea>

        <div className="flex w-80 shrink-0 flex-col border-l border-border max-lg:min-h-0 max-lg:w-auto max-lg:border-l-0 max-lg:border-t">
          <div className="flex items-center gap-1 border-b border-border p-2">
            {(['css', 'tailwind', 'json'] as const).map((tab) => (
              <Button key={tab} size="sm" variant={exportTab === tab ? 'secondary' : 'ghost'} onClick={() => setExportTab(tab)}>
                {tab === 'css' ? 'CSS' : tab === 'tailwind' ? 'Tailwind' : 'JSON'}
              </Button>
            ))}
            <Button
              size="sm"
              variant="outline"
              className="ml-auto"
              onClick={() => {
                void navigator.clipboard.writeText(exportText);
                setCopied(true);
                window.clearTimeout(copyTimer.current);
                copyTimer.current = window.setTimeout(() => setCopied(false), 1200);
              }}
            >
              <CopyIcon /> {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
          <ScrollArea className="min-h-0 flex-1">
            <pre className="whitespace-pre-wrap p-3 font-mono text-[11px] leading-relaxed"><CodeText code={exportText} lang={exportTab === 'css' ? 'css' : exportTab === 'json' ? 'json' : 'js'} /></pre>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
