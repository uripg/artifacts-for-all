import { Suspense, lazy } from 'react';
import { cn } from 'cn';
import { Textarea } from '@/components/ui/textarea';

export interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  /** A language name, extension or file path: "html", "ts", "src/a.css". Unknown means plain text. */
  lang?: string | null;
  readOnly?: boolean;
  /** Give the editor a height (h-48, h-full in a sized parent): it scrolls inside it. */
  className?: string;
  /** No border or background, for editors that fill a panel. */
  bare?: boolean;
  autoFocus?: boolean;
  /** Fires when focus leaves the editor and its Format bar. */
  onBlur?: () => void;
  ariaLabel?: string;
  placeholder?: string;
  /** The Format / language bar under the editor. Default on. */
  toolbar?: boolean;
}

const Impl = lazy(() => import('./CodeEditorImpl'));

/** Syntax-highlighted editor with autocomplete, bracket handling, folding, search, lint and Prettier formatting. */
export function CodeEditor(props: CodeEditorProps) {
  return (
    <Suspense
      // Until the editor chunk arrives the text is already there and editable.
      fallback={
        <Textarea
          value={props.value}
          readOnly={props.readOnly || !props.onChange}
          onChange={(e) => props.onChange?.(e.target.value)}
          autoFocus={props.autoFocus}
          spellCheck={false}
          aria-label={props.ariaLabel}
          className={cn('h-full min-h-0 font-mono text-xs', props.bare && 'rounded-none border-0 bg-transparent shadow-none', props.className)}
        />
      }
    >
      <Impl {...props} />
    </Suspense>
  );
}
