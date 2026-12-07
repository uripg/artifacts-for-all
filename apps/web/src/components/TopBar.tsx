import { useState } from 'react';
import type { ArtifactType, PeerPresence } from '@afa/shared';
import {
  AppWindowIcon,
  BarChart3Icon,
  CheckIcon,
  ClipboardListIcon,
  ClockIcon,
  DownloadIcon,
  EyeIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FilmIcon,
  GitPullRequestIcon,
  HistoryIcon,
  HomeIcon,
  KanbanIcon,
  LayersIcon,
  MessageSquareIcon,
  MoonIcon,
  PencilIcon,
  PresentationIcon,
  Share2Icon,
  SunIcon,
  WifiIcon,
  WifiOffIcon,
  WorkflowIcon,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarGroup } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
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
  onOpenShare,
  exportOptions,
}: TopBarProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(title);

  const TYPE_ICON: Record<ArtifactType, typeof LayersIcon> = {
    canvas: LayersIcon,
    doc: FileTextIcon,
    sheet: FileSpreadsheetIcon,
    slides: PresentationIcon,
    app: AppWindowIcon,
    dashboard: BarChart3Icon,
    review: GitPullRequestIcon,
    diagram: WorkflowIcon,
    media: FilmIcon,
    board: KanbanIcon,
    form: ClipboardListIcon,
  };
  const TypeIcon = TYPE_ICON[type] || LayersIcon;

  const commitTitle = () => {
    setEditingTitle(false);
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== title) {
      onRenameTitle(trimmed);
    }
  };

  return (
    <header className="print:hidden relative z-30 flex h-12 shrink-0 items-center justify-between border-b border-border bg-card/95 px-3 backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-2">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onNavigateHome}
                aria-label="Home"
              />
            }
          >
            <HomeIcon />
          </TooltipTrigger>
          <TooltipContent>Home</TooltipContent>
        </Tooltip>

        <Badge variant="secondary" className="font-mono uppercase">
          <TypeIcon data-icon="inline-start" />
          {type}
        </Badge>

        {editingTitle && canEdit ? (
          <div className="flex items-center gap-1">
            <Input
              autoFocus
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle();
                if (e.key === 'Escape') setEditingTitle(false);
              }}
              className="h-7 w-56 text-sm font-semibold"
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
              setEditingTitle(true);
            }}
            className="max-w-xs truncate px-2 font-[510] text-foreground"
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
            className="hidden gap-1 font-mono text-[10.5px] text-amber-400 md:inline-flex"
            title="Free tier Pokkis auto-expire after 14 days"
          >
            <ClockIcon className="size-3" />
            {Math.max(0, Math.ceil((expiresAt - Date.now()) / 86_400_000))}d left
          </Badge>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <Badge
          variant={canEdit ? 'secondary' : 'outline'}
          className="hidden md:inline-flex"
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
            {connected ? (
              <WifiIcon className="size-3.5 text-emerald-500" />
            ) : (
              <WifiOffIcon className="size-3.5 text-amber-500" />
            )}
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
        >
          <HistoryIcon data-icon="inline-start" />
          <span className="hidden sm:inline">History</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={onToggleComments}
          title="Comments"
        >
          <MessageSquareIcon data-icon="inline-start" />
          <span className="hidden sm:inline">Comments</span>
          {unresolvedComments > 0 && (
            <Badge className="ml-0.5 h-4 bg-cta px-1.5 font-mono text-[10px] font-[510] text-cta-foreground">
              {unresolvedComments}
            </Badge>
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="outline" size="sm" />}
          >
            <DownloadIcon data-icon="inline-start" />
            <span className="hidden sm:inline">Export</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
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
          Share
        </Button>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="icon-sm"
                onClick={onToggleTheme}
                aria-label="Toggle theme"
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
