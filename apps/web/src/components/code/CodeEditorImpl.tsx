import { useCallback, useEffect, useRef, useState } from 'react';
import { Annotation, Compartment, EditorState, Prec, type Extension } from '@codemirror/state';
import { EditorView, drawSelection, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, placeholder as cmPlaceholder } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentLess, indentMore } from '@codemirror/commands';
import { bracketMatching, foldGutter, foldKeymap, indentOnInput, indentUnit, syntaxHighlighting, syntaxTree } from '@codemirror/language';
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import { linter, lintGutter, lintKeymap, type Diagnostic } from '@codemirror/lint';
import { classHighlighter } from '@lezer/highlight';
import { WandSparklesIcon } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { canFormat, formatCode } from '@/lib/code/format';
import { loadLanguage, resolveLang, type CodeLang } from '@/lib/code/languages';
import type { CodeEditorProps } from './CodeEditor';

const external = Annotation.define<boolean>();

// Colours come from the app's CSS variables, so the editor follows light and dark with no second theme.
const theme = EditorView.theme({
  '&': { height: '100%', color: 'inherit', backgroundColor: 'transparent', fontSize: '12px' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.65', overflow: 'auto' },
  '.cm-content': { padding: '8px 0', caretColor: 'currentColor' },
  '.cm-line': { padding: '0 10px' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'currentColor', borderLeftWidth: '2px' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'inherit', opacity: 0.55, border: 'none', paddingLeft: '4px' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in oklab, currentColor 6%, transparent)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', opacity: 1 },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
    backgroundColor: 'color-mix(in oklab, currentColor 24%, transparent)',
  },
  '.cm-selectionMatch': { backgroundColor: 'color-mix(in oklab, currentColor 14%, transparent)' },
  '&.cm-focused .cm-matchingBracket': { backgroundColor: 'color-mix(in oklab, currentColor 20%, transparent)', outline: 'none' },
  '.cm-searchMatch': { backgroundColor: 'color-mix(in oklab, var(--cta) 40%, transparent)' },
  '.cm-searchMatch-selected': { backgroundColor: 'color-mix(in oklab, var(--cta) 75%, transparent)' },
  '.cm-foldPlaceholder': { backgroundColor: 'var(--accent)', border: 'none', color: 'var(--muted-foreground)' },
  '.cm-placeholder': { color: 'inherit', opacity: 0.5 },
  '.cm-tooltip': { backgroundColor: 'var(--popover)', color: 'var(--popover-foreground)', border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.35)' },
  '.cm-tooltip-autocomplete > ul': { fontFamily: 'var(--font-mono)', fontSize: '12px', maxHeight: '14em' },
  '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' },
  '.cm-completionDetail': { color: 'var(--muted-foreground)' },
  '.cm-panels': { backgroundColor: 'var(--popover)', color: 'var(--popover-foreground)', borderColor: 'var(--border)' },
  '.cm-panel.cm-search input, .cm-panel.cm-search button': { fontSize: '12px' },
  '.cm-panel.cm-search input': { backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--foreground)' },
  '.cm-lintRange-error': { backgroundImage: 'none', textDecoration: 'underline wavy var(--destructive)', textUnderlineOffset: '3px' },
  '.cm-diagnostic-error': { borderLeftColor: 'var(--destructive)' },
});

// Lezer marks code it could not parse as error nodes, which is enough for red squiggles in every language.
const syntaxLint = linter(
  (view) => {
    const out: Diagnostic[] = [];
    syntaxTree(view.state).iterate({
      enter(n) {
        if (n.type.isError && out.length < 50) {
          const from = Math.min(n.from, view.state.doc.length);
          out.push({ from, to: Math.min(Math.max(n.to, from + 1), view.state.doc.length), severity: 'error', message: 'Syntax error' });
        }
      },
    });
    return out;
  },
  { delay: 400 },
);

async function langExtensions(lang: CodeLang): Promise<Extension[]> {
  const support = await loadLanguage(lang);
  const out: Extension[] = [];
  if (support) out.push(support);
  if (lang === 'json') {
    const { jsonParseLinter } = await import('@codemirror/lang-json');
    out.push(linter(jsonParseLinter(), { delay: 400 }));
  } else if (support) {
    out.push(syntaxLint);
  }
  if (lang === 'html' || lang === 'css') {
    const { abbreviationTracker } = await import('@emmetio/codemirror6-plugin');
    out.push(abbreviationTracker());
  }
  return out;
}

export default function CodeEditorImpl({ value, onChange, lang, readOnly = false, className, bare = false, autoFocus, onBlur, ariaLabel, placeholder, toolbar = true }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const resolved = resolveLang(lang);
  const langRef = useRef(resolved);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const slots = useRef({ lang: new Compartment(), ro: new Compartment() }).current;

  useEffect(() => {
    onChangeRef.current = onChange;
    langRef.current = resolved;
  });

  const runFormat = useCallback(async () => {
    const view = viewRef.current;
    if (!view || view.state.readOnly || !canFormat(langRef.current)) return;
    setBusy(true);
    setStatus(null);
    try {
      const before = view.state.doc.toString();
      const after = await formatCode(before, langRef.current);
      if (after !== before && view.state.doc.toString() === before) {
        view.dispatch({
          changes: { from: 0, to: before.length, insert: after },
          selection: { anchor: Math.min(view.state.selection.main.head, after.length) },
          userEvent: 'input.format',
        });
      }
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'Could not format');
    } finally {
      setBusy(false);
    }
  }, []);

  // Created once; value, language and read-only changes below reconfigure the same view.
  useEffect(() => {
    if (!host.current) return;
    const wide = window.innerWidth >= 640;
    let tabsMove = true; // Ctrl-M lets keyboard users Tab out of the editor, as in VS Code
    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          Prec.high(
            keymap.of([
              { key: 'Mod-Shift-f', run: () => (void runFormat(), true) },
              { key: 'Shift-Alt-f', run: () => (void runFormat(), true) },
              { key: 'Ctrl-m', run: () => ((tabsMove = !tabsMove), true) },
              { key: 'Tab', run: (v) => (tabsMove ? indentMore(v) : false), shift: (v) => (tabsMove ? indentLess(v) : false) },
            ]),
          ),
          wide ? [lineNumbers(), highlightActiveLineGutter(), foldGutter(), lintGutter()] : [],
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          autocompletion(),
          highlightActiveLine(),
          highlightSelectionMatches(),
          syntaxHighlighting(classHighlighter),
          indentUnit.of('  '),
          EditorState.tabSize.of(2),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ spellcheck: 'false', autocorrect: 'off', autocapitalize: 'off', ...(ariaLabel ? { 'aria-label': ariaLabel } : {}) }),
          placeholder ? cmPlaceholder(placeholder) : [],
          keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...foldKeymap, ...completionKeymap, ...lintKeymap]),
          theme,
          slots.lang.of([]),
          slots.ro.of([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged && !u.transactions.some((t) => t.annotation(external))) onChangeRef.current?.(u.state.doc.toString());
          }),
        ],
      }),
    });
    viewRef.current = view;
    if (autoFocus) view.focus();
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let stale = false;
    void langExtensions(resolved).then((ext) => {
      if (!stale) viewRef.current?.dispatch({ effects: slots.lang.reconfigure(ext) });
    });
    return () => {
      stale = true;
    };
  }, [resolved, slots]);

  useEffect(() => {
    viewRef.current?.dispatch({ effects: slots.ro.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]) });
  }, [readOnly, slots]);

  // A change that came from outside (another editor, an undo upstream) replaces the document.
  useEffect(() => {
    const view = viewRef.current;
    if (view && view.state.doc.toString() !== value) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value }, annotations: external.of(true) });
    }
  }, [value]);

  const showBar = toolbar && !readOnly && canFormat(resolved);
  return (
    <div
      className={cn('flex min-h-0 flex-col overflow-hidden text-card-foreground', !bare && 'rounded-[14px] border-[1.5px] border-border bg-foreground/[0.02] focus-within:border-foreground/50', className)}
      // Focus moving to the Format button is still "inside", so callers' onBlur (leave edit mode) does not fire.
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onBlur?.();
      }}
    >
      <div ref={host} data-slot="code-editor" className="min-h-0 flex-1 overflow-hidden" />
      {showBar && (
        <div className="flex shrink-0 items-center gap-2 border-t border-border/60 px-2 py-1 text-[11px] text-muted-foreground">
          <span className="font-mono uppercase">{resolved}</span>
          {status && (
            <span role="alert" className="min-w-0 flex-1 truncate text-destructive" title={status}>
              {status}
            </span>
          )}
          <Button type="button" variant="ghost" size="xs" disabled={busy} onClick={() => void runFormat()} title="Format (Shift+Alt+F)" className="ml-auto shrink-0">
            <WandSparklesIcon /> Format
          </Button>
        </div>
      )}
    </div>
  );
}
