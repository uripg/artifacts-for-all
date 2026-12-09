import { useEffect, useState } from 'react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DotIcon, PokkiWordmark } from '@/components/brand/dots';
import { ThemeToggle, initials, timeAgo } from '@/components/brand/site';
import { KIND_MAP, KINDS } from '../lib/kinds.js';
import {
  claimHandle,
  getMe,
  getProfile,
  listExplore,
  listWorkspaces,
  remixPokki,
  type AuthMeResponse,
  type ExplorePokki,
  type ExploreProfile,
  type WorkspaceSummary,
} from '../lib/api.js';

interface ExplorePageProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
  /** A handle: this is that person's profile (/u/<handle>), showing only what they listed publicly. */
  profile?: string;
}

const CHIP = 'inline-flex h-9 items-center rounded-full border border-border px-3.5 text-[14px] font-semibold';
const SMALL_CHIP = 'inline-flex h-7 items-center rounded-full border border-border px-2.5 text-[12px] font-semibold';
const chipOn = (on: boolean) => (on ? 'border-foreground bg-foreground text-background' : 'bg-card');

// Pokkis people chose to list: everyone's public ones, or one of your workspaces'. Open one, or remix it.
export function ExplorePage({ theme, onToggleTheme, onNavigate, profile }: ExplorePageProps) {
  const [me, setMe] = useState<AuthMeResponse['user'] | undefined>(undefined);
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([]);
  const [scope, setScope] = useState(''); // '' is everyone, else a workspace id
  const [q, setQ] = useState('');
  const by = profile ?? '';
  const [kind, setKind] = useState('');
  const [sort, setSort] = useState<'' | 'popular'>('');
  const [featured, setFeatured] = useState<ExplorePokki[]>([]);
  const [person, setPerson] = useState<ExploreProfile | null | undefined>(undefined); // null: no such handle
  const [pokkis, setPokkis] = useState<ExplorePokki[] | null>(null);
  const [next, setNext] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [remixing, setRemixing] = useState<string | null>(null);

  useEffect(() => {
    void getMe().then((r) => {
      setMe(r.user);
      if (r.user && !r.user.guest) listWorkspaces().then(setWorkspaces, () => undefined);
    });
  }, []);

  // The team's picks sit above the public page; a profile shows its person instead.
  useEffect(() => {
    if (profile) getProfile(profile).then(setPerson, () => setPerson(null));
    else listExplore({ featured: '1' }).then((r) => setFeatured(r.pokkis), () => undefined);
  }, [profile]);

  // Typing waits a moment before it searches; a stale answer never replaces a newer one.
  useEffect(() => {
    let stale = false;
    const timer = window.setTimeout(() => {
      listExplore({ workspace: scope, q, by, kind, sort }).then(
        (r) => {
          if (stale) return;
          setPokkis(r.pokkis);
          setNext(r.next);
          setError(null);
        },
        (err) => !stale && setError(err instanceof Error ? err.message : 'Could not load Explore'),
      );
    }, 200);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [scope, q, by, kind, sort]);

  const more = () =>
    next &&
    listExplore({ workspace: scope, q, by, kind, sort, before: next }).then((r) => {
      setPokkis((p) => [...(p ?? []), ...r.pokkis]);
      setNext(r.next);
    });

  const remix = async (id: string) => {
    if (!me) return onNavigate('/sign-in');
    setRemixing(id);
    setError(null);
    try {
      window.location.assign(await remixPokki(id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remix');
      setRemixing(null);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-5 pb-20 sm:px-10">
        <nav className="flex flex-wrap items-center justify-between gap-4 py-5">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            aria-label="Pokki home"
          >
            <PokkiWordmark />
          </a>
          <div className="flex items-center gap-2">
            <a href="https://docs.pokki.me" className="px-2 text-[14px] font-semibold text-muted-foreground hover:text-foreground">Docs</a>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            {me !== undefined && (
              <Button size="lg" variant={me ? 'default' : 'outline'} onClick={() => onNavigate(me ? '/dashboard' : '/sign-in')}>
                {me ? 'Dashboard' : 'Sign in'}
              </Button>
            )}
          </div>
        </nav>

        {profile ? (
          <header className="flex flex-wrap items-center gap-4">
            <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card text-[20px] font-semibold" aria-hidden="true">
              {person?.image ? <img src={person.image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" /> : initials(person?.name ?? profile)}
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="truncate text-[32px] leading-[1.1] font-semibold tracking-[-0.02em]">{person?.name ?? `@${profile}`}</h1>
              <p className="text-[14px] text-muted-foreground">
                <span className="font-mono">@{profile}</span>
                {person && ` · ${person.listed} listed · ${person.remixes} ${person.remixes === 1 ? 'remix' : 'remixes'}`}
                {person === null && ' · nobody has this handle'}
              </p>
            </div>
            <Button variant="outline" className="ml-auto" onClick={() => onNavigate('/explore')}>
              All of Explore
            </Button>
          </header>
        ) : (
          <header className="flex flex-wrap items-end justify-between gap-5">
            <div className="flex flex-col gap-2">
              <h1 className="text-[40px] leading-[1.05] font-semibold tracking-[-0.02em]">Explore</h1>
              <p className="max-w-xl text-[16px] leading-[25px] text-muted-foreground">
                Pokkis people chose to share. Open one, or remix it into your own copy. List yours from its Share dialog or with{' '}
                <code className="font-mono text-[14px]">pokki access &lt;id&gt; --explore public</code>.
              </p>
            </div>
            {me && !me.guest && <HandleClaim handle={me.handle ?? null} onClaimed={(handle) => setMe({ ...me, handle })} onOpen={(handle) => onNavigate(`/u/${handle}`)} />}
          </header>
        )}

        {!profile && !scope && !q && !kind && featured.length > 0 && (
          <section aria-labelledby="featured-title" className="flex flex-col gap-4 rounded-[28px] border border-border bg-card p-5 sm:p-7">
            <h2 id="featured-title" className="text-[20px] font-semibold">Featured</h2>
            <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {featured.slice(0, 6).map((p) => (
                <ExploreCard key={p.id} pokki={p} busy={remixing === p.id} onOpen={() => onNavigate(`/p/${p.id}`)} onRemix={() => void remix(p.id)} onAuthor={(h) => onNavigate(`/u/${h}`)} />
              ))}
            </div>
          </section>
        )}

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {!profile &&
              [{ id: '', name: 'Everyone' }, ...workspaces].map((w) => (
                <button key={w.id} type="button" aria-pressed={scope === w.id} onClick={() => setScope(w.id)} className={cn(CHIP, chipOn(scope === w.id))}>
                  {w.name}
                </button>
              ))}
            <Input
              type="search"
              aria-label="Search Explore"
              placeholder="Search titles and descriptions"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="ml-auto h-9 w-full sm:w-72"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <div role="group" aria-label="Kind" className="flex flex-wrap gap-1.5">
              {[{ type: '', short: 'All kinds' }, ...KINDS].map((k) => (
                <button key={k.type} type="button" aria-pressed={kind === k.type} onClick={() => setKind(k.type)} className={cn(SMALL_CHIP, chipOn(kind === k.type))}>
                  {k.short}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Order" className="ml-auto flex gap-1.5">
              {([['', 'Newest'], ['popular', 'Most remixed']] as const).map(([value, label]) => (
                <button key={value} type="button" aria-pressed={sort === value} onClick={() => setSort(value)} className={cn(SMALL_CHIP, chipOn(sort === value))}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && <p role="alert" className="text-[14px] text-destructive">{error}</p>}
        {pokkis?.length === 0 && (
          <p className="py-16 text-center text-[15px] text-muted-foreground">
            {q || kind ? 'Nothing matches.' : profile ? 'Nothing listed publicly yet.' : scope ? 'Nothing is listed in this workspace yet.' : 'Nothing is listed yet. Be the first.'}
          </p>
        )}
        <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {pokkis?.map((p) => (
            <ExploreCard key={p.id} pokki={p} busy={remixing === p.id} onOpen={() => onNavigate(`/p/${p.id}`)} onRemix={() => void remix(p.id)} onAuthor={(h) => onNavigate(`/u/${h}`)} />
          ))}
        </div>
        {next && (
          <Button variant="outline" className="self-center" onClick={() => void more()}>
            Show more
          </Button>
        )}
      </div>
    </div>
  );
}

function ExploreCard({
  pokki: p,
  busy,
  onOpen,
  onRemix,
  onAuthor,
}: {
  pokki: ExplorePokki;
  busy: boolean;
  onOpen: () => void;
  onRemix: () => void;
  onAuthor: (handle: string) => void;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <article className="group flex flex-col gap-2.5">
      <a
        href={`/p/${p.id}`}
        onClick={(e) => {
          e.preventDefault();
          onOpen();
        }}
        className="flex flex-col gap-2.5 rounded-[20px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] border border-border bg-muted transition-colors group-hover:border-foreground/40">
          {failed ? (
            <div className="grid size-full place-items-center">
              <DotIcon kind={p.type} grid className="size-10 text-dot-on" />
            </div>
          ) : (
            <img
              src={`/api/v1/artifacts/${p.id}/preview.svg?v=${p.version}`}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setFailed(true)}
              className="size-full object-cover"
            />
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-1 px-1">
          <span className="truncate text-[15px] font-semibold">{p.title}</span>
          {p.description && <span className="line-clamp-2 text-[13px] leading-[19px] text-muted-foreground">{p.description}</span>}
        </div>
      </a>
      <div className="flex items-center gap-2 px-1">
        <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card text-[10px] font-semibold" aria-hidden="true">
          {p.authorImage ? <img src={p.authorImage} alt="" referrerPolicy="no-referrer" className="size-full object-cover" /> : initials(p.author)}
        </span>
        <span className="min-w-0 flex-1 truncate text-[12px] text-muted-foreground">
          {p.authorHandle ? (
            <button type="button" onClick={() => onAuthor(p.authorHandle!)} className="font-mono text-foreground hover:underline" aria-label={`Profile of @${p.authorHandle}`}>
              @{p.authorHandle}
            </button>
          ) : (
            (p.author ?? 'Someone')
          )}{' '}
          · {KIND_MAP[p.type]?.short ?? p.type} · {timeAgo(p.listedAt)}
          {p.remixes > 0 && ` · ${p.remixes} ${p.remixes === 1 ? 'remix' : 'remixes'}`}
        </span>
        <Button size="xs" variant="outline" disabled={busy} onClick={onRemix}>
          {busy ? 'Remixing…' : 'Remix'}
        </Button>
      </div>
    </article>
  );
}

// Your @handle: the name on what you list. Claim one, or change it.
function HandleClaim({ handle, onClaimed, onOpen }: { handle: string | null; onClaimed: (handle: string) => void; onOpen: (handle: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(handle ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (handle && !editing) {
    return (
      <div className="flex items-center gap-2 text-[14px]">
        <button type="button" onClick={() => onOpen(handle)} className="font-mono font-semibold hover:underline" aria-label="Your profile">
          @{handle}
        </button>
        <Button size="xs" variant="ghost" onClick={() => setEditing(true)}>
          Change
        </Button>
      </div>
    );
  }
  return (
    <form
      className="flex flex-col gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        claimHandle(value)
          .then((h) => {
            onClaimed(h);
            setEditing(false);
          }, (err) => setError(err instanceof Error ? err.message : 'Could not claim that handle'))
          .finally(() => setBusy(false));
      }}
    >
      <div className="flex items-center gap-1.5">
        <Input
          aria-label="Your handle"
          aria-invalid={error ? true : undefined}
          placeholder="your-handle"
          required
          minLength={3}
          maxLength={21}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-9 w-44 font-mono"
        />
        <Button type="submit" disabled={busy}>
          {handle ? 'Save' : 'Claim handle'}
        </Button>
      </div>
      {error && <p role="alert" className="text-[12px] text-destructive">{error}</p>}
    </form>
  );
}
