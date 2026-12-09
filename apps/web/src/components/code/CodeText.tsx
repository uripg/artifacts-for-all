import { useEffect, useMemo, useState } from 'react';
import { highlightSegments } from '@/lib/code/highlight';
import { loadLanguage, peekLanguage, resolveLang } from '@/lib/code/languages';

// Past this the highlight would cost more than it helps; show the text as it is.
const MAX_CHARS = 100_000;

/** Highlighted code as inline text. Put it inside your own <pre><code>, so layout stays yours. */
export function CodeText({ code, lang }: { code: string; lang?: string | null }) {
  const l = resolveLang(lang);
  const [ready, setReady] = useState(0);
  useEffect(() => {
    if (l === 'text' || peekLanguage(l)) return;
    let off = false;
    void loadLanguage(l).then(() => !off && setReady((n) => n + 1));
    return () => {
      off = true;
    };
  }, [l]);
  const segs = useMemo(() => {
    const support = peekLanguage(l);
    return support && code.length <= MAX_CHARS ? highlightSegments(code, support) : null;
    // ready: the grammar finished loading
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, l, ready]);
  if (!segs) return <>{code}</>;
  return (
    <>
      {segs.map((s, i) =>
        s.cls ? (
          <span key={i} className={s.cls}>
            {s.text}
          </span>
        ) : (
          s.text
        ),
      )}
    </>
  );
}
