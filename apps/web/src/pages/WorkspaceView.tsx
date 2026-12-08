import { useEffect, useState } from 'react';
import { XIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DotIcon } from '@/components/brand/dots';
import { timeAgo } from '@/components/brand/site';
import {
  listWorkspaceMembers,
  listWorkspacePokkis,
  removeWorkspaceMember,
  setWorkspaceMember,
  startTeamCheckout,
  type WorkspaceMember,
  type WorkspaceRole,
  type WorkspacePokki,
  type WorkspaceSummary,
} from '../lib/api.js';

type MemberRole = Exclude<WorkspaceRole, 'owner'>;
const ROLES: readonly MemberRole[] = ['viewer', 'commenter', 'editor'];

function RoleSelect({ value, onChange, disabled }: { value: MemberRole; onChange: (v: MemberRole) => void; disabled?: boolean }) {
  return (
    <Select value={value} onValueChange={(v) => v && onChange(v as MemberRole)} disabled={disabled}>
      <SelectTrigger size="sm" aria-label="Role" className="h-8 w-32 shrink-0 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {ROLES.map((r) => (
            <SelectItem key={r} value={r}>
              {r[0]!.toUpperCase() + r.slice(1)}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

// One workspace: its pokkis for every member, and members (invite, role, remove) for the owner.
export function WorkspaceView({
  workspace,
  ownEmail,
  onNavigate,
  onLeft,
}: {
  workspace: WorkspaceSummary;
  ownEmail: string;
  onNavigate: (path: string) => void;
  onLeft: () => void;
}) {
  const [members, setMembers] = useState<WorkspaceMember[] | null>(null);
  const [pokkis, setPokkis] = useState<WorkspacePokki[] | null>(null);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<MemberRole>('editor');
  const [busy, setBusy] = useState(false);
  const [seats, setSeats] = useState(3);
  const [error, setError] = useState<string | null>(null);
  const owner = workspace.role === 'owner';

  const reload = () =>
    Promise.all([listWorkspaceMembers(workspace.id), listWorkspacePokkis(workspace.id)])
      .then(([m, p]) => {
        setMembers(m);
        setPokkis(p);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load the workspace'));
  useEffect(() => {
    setMembers(null);
    setPokkis(null);
    void reload();
  }, [workspace.id]);

  // after: what to do once fn succeeds. Leaving passes onLeft, since reloading would fetch a workspace you are no longer in.
  const run = async (fn: () => Promise<unknown>, after: () => unknown = reload) => {
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
      return setBusy(false);
    }
    setBusy(false);
    await after();
  };

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[44px] leading-none font-black uppercase text-foreground sm:text-[56px] dark:text-cta">
            {workspace.name}
          </h1>
          <p className="text-[16px] text-muted-foreground">
            {workspace.seats > 0 ? `Team plan · ${workspace.seats} seats` : 'No seats yet'} · you are {workspace.role}
          </p>
        </div>
      </header>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {owner && workspace.seats === 0 && (
        <section className="flex flex-wrap items-center gap-3 rounded-[20px] border border-border bg-card p-[22px]">
          <div className="mr-auto flex flex-col gap-1">
            <h2 className="text-[20px] font-semibold">Buy seats</h2>
            <p className="text-[14px] text-muted-foreground">Each seat is one member. Prices are set in billing.</p>
          </div>
          <Input
            type="number"
            min="1"
            max="1000"
            value={String(seats)}
            onChange={(e) => setSeats(Math.max(1, Number(e.target.value) || 1))}
            aria-label="Seats"
            className="w-24"
          />
          {(['month', 'year'] as const).map((interval) => (
            <Button
              key={interval}
              variant={interval === 'year' ? 'default' : 'outline'}
              disabled={busy}
              onClick={() => {
                if (busy) return;
                setError(null);
                setBusy(true);
                // Stays busy until the redirect lands; only an error re-enables the buttons.
                startTeamCheckout(workspace.id, seats, interval).then(
                  (url) => window.location.assign(url),
                  (err) => {
                    setError(err instanceof Error ? err.message : 'Could not open checkout');
                    setBusy(false);
                  },
                );
              }}
            >
              {interval === 'year' ? 'Pay yearly' : 'Pay monthly'}
            </Button>
          ))}
        </section>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-[26px] font-semibold tracking-[-0.02em]">Pokkis</h2>
        {pokkis === null ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : pokkis.length === 0 ? (
          <p className="text-muted-foreground">
            Nothing here yet. Create one with{' '}
            <code className="font-mono">pokki create doc --title "Spec" --workspace {workspace.id}</code>
          </p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5">
            {pokkis.map((p) => (
              <a
                key={p.id}
                href={`/p/${p.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/p/${p.id}`);
                }}
                className="flex flex-col gap-3 rounded-[20px] border border-border bg-card p-[22px] hover:border-foreground/40"
              >
                <DotIcon kind={p.type} grid className="size-7 text-dot-on" />
                <span className="text-[17px] font-semibold">{p.title}</span>
                <span className="text-[13px] text-muted-foreground">
                  {p.ownerName ?? 'Someone'} · {timeAgo(p.updatedAt)}
                </span>
              </a>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-[26px] font-semibold tracking-[-0.02em]">Members</h2>
        {owner && (
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void run(() => setWorkspaceMember(workspace.id, email, role).then(() => setEmail('')));
            }}
          >
            <Input
              type="email"
              required
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email to invite"
              className="w-72"
            />
            <RoleSelect value={role} onChange={setRole} disabled={busy} />
            <Button type="submit" disabled={busy}>Invite</Button>
          </form>
        )}
        <ul className="flex flex-col divide-y divide-border rounded-[20px] border border-border bg-card">
          {(members ?? []).map((m) => {
            const isOwner = m.owner === true;
            const isSelf = m.email === ownEmail.toLowerCase();
            return (
              <li key={m.email} className="flex items-center gap-3 px-[22px] py-3">
                <span className="mr-auto truncate font-mono text-[14px]">{m.email}</span>
                {owner && !isOwner ? (
                  <RoleSelect value={m.role} disabled={busy} onChange={(v) => void run(() => setWorkspaceMember(workspace.id, m.email, v))} />
                ) : (
                  <span className="text-[13px] text-muted-foreground">{isOwner ? 'owner' : m.role}</span>
                )}
                {((owner && !isOwner) || (!owner && isSelf)) && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={isSelf ? 'Leave workspace' : `Remove ${m.email}`}
                    title={isSelf ? 'Leave workspace' : 'Remove'}
                    disabled={busy}                    onClick={() => void run(() => removeWorkspaceMember(workspace.id, m.email), isSelf ? onLeft : reload)}
                  >
                    <XIcon />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
