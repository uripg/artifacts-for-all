import { useRef, useState } from 'react';
import { useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';
import type { ArtifactType, PeerPresence } from '@afa/shared';
import {
  BotIcon,
  CheckIcon,
  DownloadIcon,
  EyeIcon,
  HistoryIcon,
  MoreHorizontalIcon,
  MessageSquareIcon,
  MoonIcon,
  PencilIcon,
  Share2Icon,
  SunIcon,
} from 'lucide-react';
import { cn } from 'cn';
import { DotIcon, PokkiLogo } from '@/components/brand/dots';
import { KIND_MAP } from '../lib/kinds.js';
import { Avatar, AvatarFallback, AvatarGroup } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export interface ExportOption {
  label: string;
  onClick: () => void | Promise<void>;
}

interface TopBarProps {
  title: string;
  type: ArtifactType;
  version: number;
  expiresAt?: number | null;
  canEdit: boolean;
  connected: boolean;
  peers: PeerPresence[];
  unresolvedComments: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigateHome: () => void;
  onRenameTitle: (nextTitle: string) => void;
  onToggleHistory: () => void;
  onToggleComments: () => void;
  // Name of the listening agent when the viewer may ask it; the button is hidden otherwise.
  askAgent?: string | null;
  // While the agent is busy or between listens the button stays, marked offline.
  askAgentOnline?: boolean;
  onToggleAsk?: () => void;
  onOpenShare: () => void;
  exportOptions: ExportOption[];
}

export function TopBar({
  title,
  type,
  version,
  expiresAt,
  canEdit,
  connected,
  peers,
  unresolvedComments,
  theme,
  onToggleTheme,
  onNavigateHome,
  onRenameTitle,
  onToggleHistory,
  onToggleComments,
  askAgent,
  askAgentOnline,
  onToggleAsk,
  onOpenShare,
  exportOptions,
}: TopBarProps) {
  // Mod+Shift+E opens this menu (T-052).
  const [exportOpen, setExportOpen] = useState(false);
  useHotkey(useAppHotkeys()['pokki.export'], () => setExportOpen(true), { enabled: exportOptions.length > 0, ignoreInputs: true });
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(title);
  // Enter, the Check button and the blur that follows can each commit: only the first renames.
  const titleDoneRef = useRef(false);

  const commitTitle = () => {
    if (titleDoneRef.current) return;
    titleDoneRef.current = true;
    setEditingTitle(false);
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== title) {
      onRenameTitle(trimmed);
    }
  };

  return (
    <header className="print:hidden relative z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-background/95 px-2 backdrop-blur-md sm:gap-3 sm:px-3">
      <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                onClick={onNavigateHome}
                aria-label="Home"
              />
            }
          >
            <PokkiLogo className="size-6" />
          </TooltipTrigger>
          <TooltipContent>Home</TooltipContent>
        </Tooltip>

        <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-secondary py-0 pr-1.5 pl-1.5 text-[12px] font-semibold sm:pr-3" title={KIND_MAP[type]?.short ?? type}>
          <DotIcon kind={type} className="size-5 text-dot-on" />
          <span className="hidden sm:inline">{KIND_MAP[type]?.short ?? type}</span>
        </span>

        {editingTitle && canEdit ? (
          <div className="flex items-center gap-1">
            <Input
              autoFocus
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle();
                if (e.key === 'Escape') {
                  titleDoneRef.current = true;
                  setEditingTitle(false);
                }
              }}
              className="h-7 w-40 text-sm font-semibold sm:w-56"
            />
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={commitTitle}
              aria-label="Save title"
            >
              <CheckIcon />
            </Button>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (!canEdit) return;
              setDraftTitle(title);
              titleDoneRef.current = false;
              setEditingTitle(true);
            }}
            className="min-w-0 max-w-xs shrink truncate px-1.5 font-[510] text-foreground sm:px-2"
            title={canEdit ? 'Click to rename' : title}
          >
            <span className="truncate">{title}</span>
          </Button>
        )}

        <Badge variant="outline" className="hidden font-mono text-[11px] sm:inline-flex">
          v{version}
        </Badge>

        {expiresAt && (
          <Badge
            variant="outline"
            className="hidden gap-1.5 border-warn-dot font-mono text-[11px] text-warn lg:inline-flex"
            title="Free tier Pokkis auto-expire after 14 days"
          >
            <span className="size-1.5 rounded-full bg-warn-dot" aria-hidden="true" />
            {Math.max(0, Math.ceil((expiresAt - Date.now()) / 86_400_000))}d left
          </Badge>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <Badge
          variant={canEdit ? 'secondary' : 'outline'}
          className="hidden xl:inline-flex"
        >
          {canEdit ? <PencilIcon data-icon="inline-start" /> : <EyeIcon data-icon="inline-start" />}
          {canEdit ? 'Editing' : 'View & Comment'}
        </Badge>

        <Tooltip>
          <TooltipTrigger
            render={
              <Badge
                variant="outline"
                className="hidden h-7 gap-1.5 px-2.5 sm:inline-flex"
              />
            }
          >
            <span
              className={cn('size-2 rounded-full', connected ? 'bg-dot-on' : 'animate-pulse bg-warn-dot')}
              aria-label={connected ? 'Live' : 'Reconnecting'}
            />
            <span>{peers.length + 1}</span>
            {peers.length > 0 && (
              <AvatarGroup className="ml-0.5">
                {peers.slice(0, 5).map((p) => (
                  <Avatar key={p.clientId} size="sm" className="size-4">
                    <AvatarFallback
                      style={{ backgroundColor: p.color }}
                      className="text-[9px] font-bold text-white"
                    >
                      {p.name.slice(0, 1).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </AvatarGroup>
            )}
          </TooltipTrigger>
          <TooltipContent>
            {connected
              ? `Connected (${peers.length + 1} active)`
              : 'Reconnecting...'}
          </TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="mx-0.5 hidden h-5 sm:block" />

        <Button
          variant="outline"
          size="sm"
          onClick={onToggleHistory}
          title="Version history"
          className="hidden sm:inline-flex"
        >
          <HistoryIcon data-icon="inline-start" />
          <span className="hidden lg:inline">History</span>
        </Button>

        {askAgent && (
          <Button
            variant={askAgentOnline ? 'cta' : 'outline'}
            size="sm"
            onClick={onToggleAsk}
            title={askAgentOnline ? `Ask ${askAgent}` : `Ask ${askAgent} (offline: your ask waits until it listens)`}
          >
            <BotIcon data-icon="inline-start" />
            <span className="hidden max-w-40 truncate md:inline">Ask {askAgent}</span>
            {!askAgentOnline && <span className="hidden text-[10px] text-muted-foreground md:inline">offline</span>}
          </Button>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={onToggleComments}
          title="Comments"
        >
          <MessageSquareIcon data-icon="inline-start" />
          <span className="hidden lg:inline">Comments</span>
          {unresolvedComments > 0 && (
            <Badge className="ml-0.5 h-4 bg-cta px-1.5 font-mono text-[10px] font-[510] text-cta-foreground">
              {unresolvedComments}
            </Badge>
          )}
        </Button>

        <DropdownMenu open={exportOpen} onOpenChange={setExportOpen}>
          <DropdownMenuTrigger
            render={<Button variant="outline" size="sm" aria-label="More" />}
          >
            <MoreHorizontalIcon className="sm:hidden" />
            <DownloadIcon data-icon="inline-start" className="hidden sm:block" />
            <span className="hidden lg:inline">Export</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            {/* On phones History and the theme switch live in this menu instead of the bar. */}
            <DropdownMenuGroup className="sm:hidden">
              <DropdownMenuItem onClick={onToggleHistory}>
                <HistoryIcon /> Version history
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onToggleTheme}>
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />} {theme === 'dark' ? 'Light theme' : 'Dark theme'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </DropdownMenuGroup>
            <DropdownMenuGroup>
              {exportOptions.map((opt) => (
                <DropdownMenuItem
                  key={opt.label}
                  onClick={() => void opt.onClick()}
                >
                  {opt.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="paper" size="sm" onClick={onOpenShare}>
          <Share2Icon data-icon="inline-start" />
          <span className="hidden sm:inline">Share</span>
        </Button>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="icon-sm"
                onClick={onToggleTheme}
                aria-label="Toggle theme"
                className="hidden sm:inline-flex"
              />
            }
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </TooltipTrigger>
          <TooltipContent>Toggle theme</TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
