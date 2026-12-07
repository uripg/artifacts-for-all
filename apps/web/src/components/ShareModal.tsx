import { useState } from 'react';
import { Check, Copy, Lock, Pencil, X } from 'lucide-react';

interface ShareModalProps {
  artifactId: string;
  editSecret: string | null;
  onClose: () => void;
}

export function ShareModal({ artifactId, editSecret, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const origin = window.location.origin;
  const viewUrl = `${origin}/a/${artifactId}`;
  const editUrl = editSecret ? `${viewUrl}#edit=${editSecret}` : null;

  const copy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Share Private Artifact</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Private by default (`noindex, nofollow`). Only people with the exact UUID link can access it.
        </p>

        <div className="space-y-3">
          <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
              <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <Lock className="h-3.5 w-3.5 text-emerald-500" />
                View + Comment URL
              </span>
              <button
                onClick={() => copy('view', viewUrl)}
                className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {copied === 'view' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied === 'view' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="truncate font-mono text-xs text-zinc-500">{viewUrl}</div>
          </div>

          {editUrl && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
              <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                  <Pencil className="h-3.5 w-3.5" />
                  Browser Edit URL (keep secret)
                </span>
                <button
                  onClick={() => copy('edit', editUrl)}
                  className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {copied === 'edit' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied === 'edit' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="truncate font-mono text-xs text-zinc-500">{editUrl}</div>
            </div>
          )}

          <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <div className="mb-1 flex items-center justify-between text-xs font-medium text-zinc-500">
              <span>Agent / CLI Reference</span>
              <button
                onClick={() => copy('cli', `afa comments ${artifactId}`)}
                className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {copied === 'cli' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied === 'cli' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <code className="block font-mono text-xs text-zinc-700 dark:text-zinc-300">
              afa comments {artifactId}
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
