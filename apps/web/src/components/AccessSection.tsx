import { useEffect, useState } from 'react';
import { UsersIcon, XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  addGrant,
  getAccess,
  removeGrant,
  setRequireSignIn,
  type PokkiAccessSettings,
} from '../lib/api.js';

// Owner-only: who can open this pokki when sign-in is required. Hidden for everyone else.
export function AccessSection({ artifactId }: { artifactId: string }) {
  const [settings, setSettings] = useState<PokkiAccessSettings | null>(null);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('viewer');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Only the first load hides the section (not the owner); a later failed reload keeps the last settings.
  useEffect(() => {
    getAccess(artifactId)
      .then(setSettings)
      .catch(() => setSettings(null));
  }, [artifactId]);

  if (!settings) return null;

  const run = async (fn: () => Promise<unknown>) => {
    if (busy) return false;
    setError(null);
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
      return false;
    } finally {
      setBusy(false);
    }
    await getAccess(artifactId).then(setSettings, (err) =>
      setError(`Saved, but the list could not refresh: ${err instanceof Error ? err.message : 'request failed'}`),
    );
    return true;
  };

  return (
    <div className="flex flex-col gap-2 rounded-md border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="require-sign-in" className="flex items-center gap-1.5 text-xs font-medium">
          <UsersIcon className="size-3.5" />
          Only invited people (sign-in required)
        </label>
        <Switch
          id="require-sign-in"
          checked={settings.requireSignIn}
          disabled={busy}
          onCheckedChange={(v: boolean) => void run(() => setRequireSignIn(artifactId, v))}
        />
      </div>
      <p className="text-[11px] text-muted-foreground">
        When on, links alone stop working: people sign in with a verified email you granted. No email is sent.
      </p>
      <form
        className="flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          void run(() => addGrant(artifactId, email, role)).then((ok) => ok && setEmail(''));
        }}
      >
        <Input
          type="email"
          required
          aria-label="Email to grant"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-7 text-xs"
        />
        <Select value={role} onValueChange={(v) => v && setRole(v)}>
          <SelectTrigger size="sm" aria-label="Role" className="h-7 w-32 shrink-0 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="viewer">Viewer</SelectItem>
              <SelectItem value="commenter">Commenter</SelectItem>
              <SelectItem value="editor">Editor</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button type="submit" size="xs" disabled={busy}>
          Grant
        </Button>
      </form>
      {settings.grants.map((g) => (
        <div key={g.email} className="flex items-center justify-between text-xs">
          <span className="truncate">
            {g.email} <span className="text-muted-foreground">· {g.role}</span>
          </span>
          <Button
            variant="ghost"
            size="xs"
            disabled={busy}
            aria-label={`Remove ${g.email}`}
            onClick={() => void run(() => removeGrant(artifactId, g.email))}
          >
            <XIcon />
          </Button>
        </div>
      ))}
      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  );
}
