import { useEffect, useState } from 'react';
import { CompassIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { getListing, setListing, type Listing, type ListingSettings } from '../lib/api.js';

const LABELS = { off: 'Off', workspace: 'Workspace', public: 'Everyone' } as const;

// Owner and signed-in editors: describe this pokki and list it on Explore. Hidden for everyone else.
export function ExploreSection({ artifactId }: { artifactId: string }) {
  const [saved, setSaved] = useState<ListingSettings | null>(null);
  const [listed, setListed] = useState<Listing>(null);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const adopt = (s: ListingSettings) => {
    setSaved(s);
    setListed(s.listed);
    setDescription(s.description ?? '');
  };
  useEffect(() => {
    getListing(artifactId).then(adopt, () => setSaved(null));
  }, [artifactId]);
  if (!saved) return null;

  const dirty = listed !== saved.listed || description.trim() !== (saved.description ?? '');
  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      adopt(await setListing(artifactId, { listed, description: description.trim() || null }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save');
    } finally {
      setBusy(false);
    }
  };
  // Public needs the owner and a pokki that opens by link; a workspace listing needs a workspace.
  const canPublic = saved.owner && !saved.requireSignIn;
  const options = (['off', 'workspace', 'public'] as const).filter(
    (o) => o === 'off' || (o === 'workspace' ? saved.workspaceId : canPublic || saved.listed === 'public'),
  );

  return (
    <div className="flex flex-col gap-2 rounded-md border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <span id="explore-listing" className="flex items-center gap-1.5 text-xs font-medium">
          <CompassIcon className="size-3.5" />
          List on Explore
        </span>
        <div role="group" aria-labelledby="explore-listing" className="flex gap-1">
          {options.map((o) => (
            <Button
              key={o}
              size="xs"
              variant={(listed ?? 'off') === o ? 'default' : 'outline'}
              aria-pressed={(listed ?? 'off') === o}
              disabled={busy}
              onClick={() => setListed(o === 'off' ? null : o)}
            >
              {LABELS[o]}
            </Button>
          ))}
        </div>
      </div>
      <p className="text-[11px] text-muted-foreground">
        {listed === 'public'
          ? 'Anyone can find this pokki on Explore, see your name and handle, and remix it into their own copy.'
          : listed === 'workspace'
            ? 'Members of its workspace can find it on their Explore page and remix it.'
            : saved.owner && saved.requireSignIn
              ? 'Sign-in-only pokkis can be listed for their workspace, not for everyone.'
              : 'Not on Explore. Only people with the link can open it.'}
      </p>
      <Textarea
        aria-label="Description"
        placeholder="What is this pokki? Shown on its Explore card."
        maxLength={280}
        rows={2}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="text-xs"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-destructive">{error}</span>
        <Button size="xs" disabled={busy || !dirty} onClick={() => void save()}>
          {busy ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </div>
  );
}
