// Pure decisions for the CLI's polling loops, kept apart from cli.ts so tests can import them.

export type PollStep =
  | { next: 'wait' }
  | { next: 'retry'; why: string }
  | { next: 'approved'; body: Record<string, unknown> }
  | { next: 'fail'; message: string };

const again = 'Run `pokki login` again.';

/** What one answer from POST /auth/device/poll means: keep waiting, retry a blip, sign in, or stop. */
export function devicePollStep(status: number, body: unknown): PollStep {
  const b = body && typeof body === 'object' ? (body as Record<string, unknown>) : undefined;
  if (status >= 500 || status === 429) return { next: 'retry', why: `HTTP ${status}` };
  if (b?.status === 'consumed') return { next: 'fail', message: `This code was already used. ${again}` };
  if (status === 410 || b?.status === 'expired') return { next: 'fail', message: `Device code expired. ${again}` };
  if (status >= 400) return { next: 'fail', message: `Sign-in failed: ${typeof b?.error === 'string' ? b.error : `HTTP ${status}`}. ${again}` };
  // A 2xx that is not JSON is a proxy or captive page in the way, not the server's answer.
  if (!b) return { next: 'retry', why: 'the answer was not JSON' };
  if (b.status === 'pending') return { next: 'wait' };
  if (b.status === 'denied') return { next: 'fail', message: 'Sign-in was denied in the browser.' };
  if (b.status === 'approved') {
    return typeof b.token === 'string' && b.token
      ? { next: 'approved', body: b }
      : { next: 'fail', message: `The sign-in was approved but no token came back. ${again}` };
  }
  return { next: 'fail', message: `Unexpected sign-in answer ${JSON.stringify(b.status ?? null)}. ${again}` };
}

/** Reconnect and retry delay: 2s, 4s, … up to 30s. */
export const backoffMs = (attempt: number) => Math.min(30_000, 1000 * 2 ** Math.min(Math.max(attempt, 1), 5));

/** --interval for watch --tree: seconds, 1 or more (0 or NaN would poll in a hot loop). */
export function intervalSeconds(v: string | undefined): number {
  if (v === undefined) return 5;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 1) throw new Error('--interval takes seconds, 1 or more');
  return n;
}
