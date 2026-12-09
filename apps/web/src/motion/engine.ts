// A tiny timeline engine for the product motion scenes. A scene is markup plus a clock: elements carry
//   data-at / data-until   shown (class "on") from t=at until t=until
//   data-lit               class "lit" from t=lit on (a dim thing that lights up)
//   data-type + data-at    typed out at data-speed characters a second
//   data-prog="a,b"        sets --p from 0 to 1 between t=a and t=b (eased)
// and an optional tick(t, root) for anything else. State is a pure function of t, so seek() and looping are exact.

export interface SceneSpec {
  id: string;
  /** Seconds of one loop. */
  duration: number;
  /** The moment where everything worth seeing is on screen: the still frame and the thumbnail. */
  poster: number;
  html: string;
  tick?: (t: number, root: HTMLElement) => void;
}

export interface SceneHandle {
  play(): void;
  pause(): void;
  seek(t: number): void;
  readonly playing: boolean;
  readonly time: number;
  readonly duration: number;
  destroy(): void;
}

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const num = (v: string | undefined) => (v === undefined || v === '' ? null : Number(v));

export function mountScene(host: HTMLElement, spec: SceneSpec, opts: { autoplay?: boolean; onLoop?: () => void } = {}): SceneHandle {
  host.innerHTML = spec.html;
  host.dataset.scene = spec.id;
  const q = <T extends HTMLElement>(sel: string) => Array.from(host.querySelectorAll<T>(sel));
  const timed = q('[data-at]:not([data-type])').map((el) => ({ el, at: num(el.dataset.at)!, until: num(el.dataset.until) }));
  const lit = q('[data-lit]').map((el) => ({ el, at: num(el.dataset.lit)! }));
  const typed = q('[data-type]').map((el) => ({
    el,
    at: num(el.dataset.at)!,
    text: el.dataset.type ?? '',
    speed: num(el.dataset.speed) ?? 30,
    until: num(el.dataset.until),
  }));
  const prog = q('[data-prog]').map((el) => {
    const [a, b] = (el.dataset.prog ?? '0,1').split(',').map(Number);
    return { el, a: a!, b: b! };
  });

  let t = spec.poster;
  let playing = false;
  let raf = 0;
  let last = 0;
  let snapTimer = 0;

  const render = (time: number) => {
    for (const x of timed) x.el.classList.toggle('on', time >= x.at && (x.until === null || time < x.until));
    for (const x of lit) x.el.classList.toggle('lit', time >= x.at);
    for (const x of typed) {
      const n = clamp(Math.floor((time - x.at) * x.speed), 0, x.text.length);
      const shown = time >= x.at && (x.until === null || time < x.until);
      x.el.textContent = shown ? x.text.slice(0, n) : '';
      x.el.classList.toggle('typing', shown && n < x.text.length);
      x.el.classList.toggle('on', shown);
    }
    for (const x of prog) x.el.style.setProperty('--p', String(ease(clamp((time - x.a) / (x.b - x.a)))));
    spec.tick?.(time, host);
  };

  // A jump (seek, loop) must not animate: every transition is off for one frame.
  const snap = (time: number) => {
    host.classList.add('pm-snap');
    render(time);
    cancelAnimationFrame(snapTimer);
    snapTimer = requestAnimationFrame(() => snapTimer = requestAnimationFrame(() => host.classList.remove('pm-snap')));
  };

  const frame = (now: number) => {
    if (!playing) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const prev = t;
    t += dt;
    if (t >= spec.duration) {
      t -= spec.duration;
      snap(t);
      opts.onLoop?.();
    } else if (prev !== t) {
      render(t);
    }
    raf = requestAnimationFrame(frame);
  };

  snap(t);

  const handle: SceneHandle = {
    play() {
      if (playing) return;
      playing = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    pause() {
      playing = false;
      cancelAnimationFrame(raf);
    },
    seek(time) {
      t = clamp(time, 0, spec.duration - 0.001);
      snap(t);
    },
    get playing() {
      return playing;
    },
    get time() {
      return t;
    },
    duration: spec.duration,
    destroy() {
      handle.pause();
      cancelAnimationFrame(snapTimer);
      host.innerHTML = '';
    },
  };
  if (opts.autoplay) handle.play();
  return handle;
}
