import { useEffect, useRef } from 'react';
import { mountScene, type SceneHandle } from '../motion/engine';
import { SCENES } from '../motion/scenes';
import '../motion/motion.css';

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** One product scene. It rests on its best frame, plays from the start while on screen, and stays still for reduced motion. */
export function MotionStage({ index, onLoop, className }: { index: number; onLoop?: () => void; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const loop = useRef(onLoop);
  loop.current = onLoop;
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const spec = SCENES[index]!;
    const h: SceneHandle = mountScene(host, spec, { onLoop: () => loop.current?.() });
    let fresh = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting || reduced()) return h.pause();
        if (fresh) h.seek(0);
        fresh = false;
        h.play();
      },
      { threshold: 0.35 },
    );
    io.observe(host);
    return () => {
      io.disconnect();
      h.destroy();
    };
  }, [index]);
  return <div ref={ref} className={'pm-stage ' + (className ?? '')} role="img" aria-label={SCENE_LABELS[index]} />;
}

const SCENE_LABELS = [
  'Artifacts are great, vendor lock-in is not: any coding agent, fully open source, efficiency first',
  'Claude Code, Codex, Cursor, OpenCode and Antigravity all make the same Pokki link; the code is MIT licensed and self-hostable',
  'On a canvas of 1,000 children an agent asks what it is for 46 tokens, while a Claude artifact has no search and takes 142,268 tokens to read',
  'The same 40-step document as HTML and as Markdown: 834 tokens against 653, and every pokki reads as Markdown',
  'Changing one line takes a 29-token patch in Pokki, against 275 for the artifact edit tool',
  'Ten kinds of live page against one HTML page',
  'A private link from one command, shared without leaving Pokki, and edits that appear live',
];
