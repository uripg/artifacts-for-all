import { useEffect, useRef, useState } from 'react';
import type { AskMessage } from '@afa/shared';
import { BotIcon, Link2Icon, SendIcon, UserIcon, XIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { listAsks, postAsk } from '../lib/api.js';

interface AskPanelProps {
  artifactId: string;
  // The listening agent's name, or null while none is connected.
  agentName: string | null;
  // Last agent seen listening, for the offline line.
  lastAgentName: string | null;
  messages: AskMessage[];
  onMessages: (messages: AskMessage[]) => void;
  // What is selected on the page, e.g. "index.html:L42"; sent along as the ask's context.
  contextLabel?: string | null;
  onClose: () => void;
}

export function AskPanel({ artifactId, agentName, lastAgentName, messages, onMessages, contextLabel, onClose }: AskPanelProps) {
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [withContext, setWithContext] = useState(true);
  const sendingRef = useRef(false); // Cmd+Enter skips the disabled button
  const [viaWebhook, setViaWebhook] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listAsks(artifactId)
      .then(onMessages)
      .catch((err: Error) => setError(err.message));
    // onMessages is a state setter; load once per pokki
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artifactId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  const name = agentName ?? lastAgentName ?? 'the agent';

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text || sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    setError(null);
    try {
      const { message: created, delivery: sentTo } = await postAsk(artifactId, {
        body: text,
        context: withContext && contextLabel ? contextLabel : undefined,
      });
      setViaWebhook(sentTo === 'webhook');
      setBody('');
      if (!messages.some((m) => m.id === created.id)) onMessages([...messages, created]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send');
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-border bg-card max-md:absolute max-md:inset-0 max-md:z-40 max-md:w-full max-md:border-l-0" aria-label={`Ask ${name}`}>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-[510] tracking-[-0.011em] text-foreground">Ask {name}</h3>
          <p className="text-[11px] text-muted-foreground">
            {agentName ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-cta" aria-hidden /> Listening now
              </span>
            ) : viaWebhook ? (
              'No agent is listening; your last ask went to the webhook.'
            ) : (
              `Offline. Asks wait here and reach ${name} when it listens again.`
            )}
          </p>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close ask panel">
          <XIcon />
        </Button>
      </div>

      <Separator />

      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-2 p-3">
          {messages.length === 0 ? (
            <p className="px-1 py-6 text-center text-xs text-muted-foreground">
              Ask {name} to change something on this pokki. Only people who can ask (you, and editors if you allow it) see these threads.
            </p>
          ) : (
            messages.map((m, i) => {
              const agent = m.role === 'agent';
              const firstOfThread = messages[i - 1]?.threadId !== m.threadId;
              return (
                <Card key={m.id} size="sm" className={agent ? 'bg-muted/60' : undefined}>
                  <CardContent className="flex flex-col gap-1.5 text-xs">
                    <div className="flex items-center gap-1.5">
                      {agent ? <BotIcon className="size-3.5 text-muted-foreground" /> : <UserIcon className="size-3.5 text-muted-foreground" />}
                      <span className="truncate font-[510] text-foreground">{m.sender}</span>
                      <Badge variant="outline" className="h-4 px-1.5 text-[10px] text-muted-foreground">
                        {m.role}
                      </Badge>
                      {firstOfThread && (
                        <span className="ml-auto font-mono text-[10px] text-muted-foreground">#{m.threadId}</span>
                      )}
                    </div>
                    {m.context && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Link2Icon className="size-3" /> {m.context}
                      </span>
                    )}
                    <p className="whitespace-pre-wrap leading-relaxed text-foreground">{m.body}</p>
                    <span className="text-[10px] text-muted-foreground">{new Date(m.createdAt).toLocaleTimeString()}</span>
                  </CardContent>
                </Card>
              );
            })
          )}
          <div ref={endRef} />
        </div>
      </ScrollArea>

      <Separator />

      <form onSubmit={send} className="flex flex-col gap-2 p-3">
        {contextLabel && (
          <Button
            type="button"
            variant={withContext ? 'secondary' : 'outline'}
            size="xs"
            onClick={() => setWithContext((v) => !v)}
            className="justify-start rounded-[6px]"
            aria-pressed={withContext}
            title="Send the current selection with the ask"
          >
            <Link2Icon data-icon="inline-start" />
            <span className="truncate">{withContext ? `About: ${contextLabel}` : 'Not linked to the selection'}</span>
          </Button>
        )}
        <div className="flex gap-1.5">
          <Textarea
            rows={2}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void send(e);
            }}
            placeholder={`Ask ${name}…`}
            aria-label={`Ask ${name}`}
            className="min-h-14 flex-1 text-xs"
          />
          <Button type="submit" variant="cta" size="icon" disabled={sending || !body.trim()} aria-label="Send ask" className="self-stretch">
            <SendIcon />
          </Button>
        </div>
        {error && <p className="text-[11px] text-destructive" role="alert">{error}</p>}
      </form>
    </aside>
  );
}
