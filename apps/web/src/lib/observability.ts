import * as Sentry from '@sentry/react';
import type { PostHog } from 'posthog-js';

// Errors to Sentry (pokkigroup/pokki-frontend) and product analytics to PostHog (EU), as in
// apps/docs/tracking-plan.md. Both are public keys. No cookies, no session replay, no content.
const SENTRY_DSN = 'https://6dd13bd6db953b8b6017f5b089d395cf@o4510493984817152.ingest.de.sentry.io/4512564754841680';
const POSTHOG_KEY = 'phc_ChGc6ngAVR7MnWZHJjsTLYU9YTL7LMr3ia2zrmjBM37Y';
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

/** Edit links carry their secret in the fragment (#edit=…) and OAuth puts codes in the query: filter both. */
export const scrubUrls = (s: string) =>
  s.replace(/#edit=[^"\s&]*/g, '#edit=[Filtered]').replace(/([?&](?:code|sig|state|token|edit|oauth_query)=)[^&#"\s]*/g, '$1[Filtered]');
const scrub = <T>(x: T): T => JSON.parse(scrubUrls(JSON.stringify(x))) as T;

/** For analytics: origin and path only, with ids replaced, so a pageview never names a pokki. */
export function analyticsUrl(u: string): string {
  try {
    const url = new URL(u, window.location.origin);
    return `${url.origin}${url.pathname.replace(UUID, ':id')}`;
  } catch {
    return '';
  }
}

let analytics: PostHog | null = null;
let loading = false; // true while posthog-js downloads; events wait in `pending`
const pending: Array<[string, Record<string, string | number | boolean> | undefined]> = [];

export function initObservability() {
  // Local dev and previews on localhost are "development" and send no analytics.
  const prod = !['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: prod ? 'production' : 'development',
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: prod ? 0.1 : 1.0,
    tracePropagationTargets: [/^\/(api|mcp)\//, new RegExp(`^${window.location.origin}/(api|mcp)/`)],
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
    beforeSend: scrub,
    beforeSendTransaction: scrub,
    beforeBreadcrumb: scrub,
  });

  // Global Privacy Control and Do Not Track switch analytics off entirely.
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (!prod || nav.globalPrivacyControl === true || nav.doNotTrack === '1') return;
  // posthog-js is a big part of the entry chunk and nothing paints on it: fetch it beside the app, not before it.
  loading = true;
  void import('posthog-js').then(({ default: posthog }) => {
    posthog.init(POSTHOG_KEY, {
      api_host: 'https://eu.i.posthog.com',
      defaults: '2026-08-30',
      cookieless_mode: 'always',
      person_profiles: 'never',
      autocapture: false,
      disable_session_recording: true,
      disable_surveys: true,
      // Errors go to Sentry, which scrubs secrets; PostHog's own exception capture stays off.
      capture_exceptions: false,
      before_send: (event) => {
        if (!event) return null;
        for (const [k, v] of Object.entries(event.properties)) {
          if (typeof v === 'string' && /url|referrer|pathname/i.test(k)) event.properties[k] = k.includes('pathname') ? v.replace(UUID, ':id') : analyticsUrl(v);
        }
        return event;
      },
    });
    analytics = posthog;
    loading = false;
    for (const [e, p] of pending.splice(0)) posthog.capture(e, p);
  });
}

/** A product event from the browser; properties must be labels, never content or ids. */
export function track(event: string, props?: Record<string, string | number | boolean>) {
  if (analytics) analytics.capture(event, props);
  else if (loading && pending.length < 50) pending.push([event, props]);
}
