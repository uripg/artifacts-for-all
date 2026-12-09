import { PokkiWordmark } from '@/components/brand/dots';
import { ThemeToggle } from '@/components/brand/site';

interface PrivacyPageProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

// What Pokki measures and why (apps/docs/tracking-plan.md). Keep it in step with that file.
const SECTIONS: Array<[string, string[]]> = [
  [
    'What we never collect',
    [
      'The content of your pokkis, their titles, comments, asks, files or page data.',
      'Edit links and their secrets, API tokens, or what you type into a pokki.',
      'Advertising or cross-site tracking. We set no analytics cookies and do not use local storage for analytics.',
    ],
  ],
  [
    'Product analytics (PostHog, EU)',
    [
      'Page views with the address cut to its path, with ids replaced, and no query or fragment.',
      'Counts of actions such as "a doc pokki was created", "a comment was posted" or "an app was connected", with labels like the pokki kind and whether it came from the CLI, an MCP app or the web.',
      'When you are signed in, these actions are tied to a one-way hash of your account id, never your name or email. Visitors who are not signed in are counted without a profile.',
      'If your browser sends Global Privacy Control or Do Not Track, the browser sends no analytics at all.',
    ],
  ],
  [
    'Error monitoring (Sentry, EU)',
    [
      'When something breaks, the error, the page or API route it happened on, and the browser or runtime version.',
      'No cookies, request headers, request bodies, query strings, IP addresses or account details are sent, and secrets in links are filtered out.',
    ],
  ],
  [
    'Why, and your choices',
    [
      'We use this to keep Pokki working and to learn which features help, under our legitimate interest in running a reliable service.',
      'PostHog and Sentry process this data for us on servers in the EU. Analytics events are kept no longer than the providers\' default retention.',
      'To ask what we hold about your account, or to have it deleted, contact us from the email on your account.',
    ],
  ],
];

export function PrivacyPage({ theme, onToggleTheme, onNavigate }: PrivacyPageProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-3xl flex-col gap-10 px-6 py-8">
        <header className="flex items-center justify-between">
          <button type="button" onClick={() => onNavigate('/')} aria-label="Pokki home">
            <PokkiWordmark />
          </button>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </header>
        <main className="flex flex-col gap-8">
          <h1 className="text-[40px] leading-[1.05] font-semibold tracking-[-0.02em]">Privacy</h1>
          <p className="text-[16px] leading-[25px] text-muted-foreground">
            Pokki measures how it is used and when it breaks, without cookies and without reading what you make.
          </p>
          {SECTIONS.map(([title, items]) => (
            <section key={title} className="flex flex-col gap-3">
              <h2 className="text-[22px] font-semibold">{title}</h2>
              <ul className="flex list-disc flex-col gap-2 pl-5 text-[15px] leading-[23px] text-muted-foreground">
                {items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>
          ))}
          <section className="flex flex-col gap-3">
            <h2 className="text-[22px] font-semibold">Contact</h2>
            <p className="text-[15px] leading-[23px] text-muted-foreground">
              Questions about privacy:{' '}
              <a className="underline" href="mailto:pokki@kedalen.dev">
                pokki@kedalen.dev
              </a>
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
