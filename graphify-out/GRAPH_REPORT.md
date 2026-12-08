# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 133 files · ~104,931 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1261 nodes · 3409 edges · 61 communities (43 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `deacd0fd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- worker/index.ts
- src/types.ts
- dependencies
- SheetStudio.tsx
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- AppStudio.tsx
- drizzle-orm
- devDependencies
- CanvasStudio.tsx
- components.json
- sheet.tsx
- shared/package.json
- cli/package.json
- ArtifactDO.ts
- ArtifactPage.tsx
- package.json
- worker/index.ts
- ArtifactNode.tsx
- shared.test.ts
- DashboardPage.tsx
- CliAuthPage.tsx
- allowBuilds
- lib/api.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- agentView.ts
- src/utils.ts
- pokki
- web/package.json
- worker.test.ts
- progress.tsx
- ReviewStudio.tsx
- dots.tsx
- react
- @fontsource-variable/doto@^5.3.1
- App.tsx
- FormStudio.tsx
- BoardStudio.tsx
- shadcn@^4.24.1
- sha256Hex
- exportDocx.ts
- HomePage.tsx
- CommentAnchor
- @tiptap/markdown
- sandbox.ts
- @tiptap/pm
- @tiptap/starter-kit
- pptxgenjs
- react-markdown
- @univerjs/preset-sheets-core
- yjs@^13.6.24
- @tiptap/extension-placeholder
- zod@^3.25.0
- DiagramNode

## God Nodes (most connected - your core abstractions)
1. `Button()` - 72 edges
2. `react` - 56 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 46 edges
5. `FormStudio()` - 42 edges
6. `ArtifactPage()` - 38 edges
7. `Badge()` - 38 edges
8. `DashboardStudio()` - 37 edges
9. `lucide-react` - 37 edges
10. `BoardStudio()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `TopBarProps` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (61 total, 18 thin omitted)

### Community 0 - "worker/index.ts"
Cohesion: 0.14
Nodes (20): app, handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), roleAllows(), agentViewLinks(), buildOgTags() (+12 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (102): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema (+94 more)

### Community 2 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, better-auth@^1.7.29, cn@^0.5.2, @fontsource/space-mono@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, @polar-sh/sdk@^1.5.0 (+17 more)

### Community 3 - "SheetStudio.tsx"
Cohesion: 0.09
Nodes (36): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+28 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.14
Nodes (13): ArtifactDO, sha256Hex(), Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki (+5 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (25): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+17 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.12
Nodes (19): TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+11 more)

### Community 8 - "AppStudio.tsx"
Cohesion: 0.16
Nodes (23): ShareModal(), ShareModalProps, AlertTitle(), Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader() (+15 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "CanvasStudio.tsx"
Cohesion: 0.13
Nodes (25): Button(), buttonVariants, Textarea(), tokens, withRenderToken(), CanvasStudioProps, JumpAnchorTarget, NODE_TYPES (+17 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.04
Nodes (20): PEER_COLORS, pickColor(), WsAttachment, resolveAuthUserCached(), decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner(), resolveCommentIdentity() (+12 more)

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.13
Nodes (27): ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), upsertRecentArtifact(), AppStudio, ArtifactPage() (+19 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.09
Nodes (31): account, authSchema, session, user, verification, AuthContext, createCliToken(), getUserUsage() (+23 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (18): getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview() (+10 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.11
Nodes (19): renderAgentBody(), describeChanges(), lineDiff(), BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactType (+11 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.13
Nodes (18): PokkiLogo(), DropdownMenuLabel(), deletePokki(), listCliTokens(), listMyPokkis(), logout(), revokeCliToken(), KIND_MAP (+10 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (21): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle(), Alert() (+13 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "lib/api.ts"
Cohesion: 0.11
Nodes (27): AccessSection(), Switch(), VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), clearFormResponses(), createArtifact() (+19 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.25
Nodes (7): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 32 - "agentView.ts"
Cohesion: 0.07
Nodes (39): agentViewHeader(), AgentViewInput, anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS (+31 more)

### Community 33 - "src/utils.ts"
Cohesion: 0.19
Nodes (14): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls(), Container, FORBIDDEN_KEYS (+6 more)

### Community 35 - "web/package.json"
Cohesion: 0.10
Nodes (19): @afa/shared@workspace:*, exceljs@^4.4.0, @polar-sh/better-auth@^3.0.0, react-dom@^19.1.0, @tiptap/extension-image@^3.35.2, @tiptap/extension-task-item@^3.35.2, tw-animate-css@^1.4.0, @afa/shared (+11 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.12
Nodes (23): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+15 more)

### Community 37 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 38 - "ReviewStudio.tsx"
Cohesion: 0.11
Nodes (31): ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, SelectContent(), SelectGroup(), SelectItem() (+23 more)

### Community 39 - "dots.tsx"
Cohesion: 0.33
Nodes (4): DotIconKind, DotMeter(), P, PATTERNS

### Community 40 - "react"
Cohesion: 0.14
Nodes (22): class-variance-authority@^0.7.1, CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge(), badgeVariants (+14 more)

### Community 42 - "App.tsx"
Cohesion: 0.27
Nodes (4): App(), getStoredTheme(), RecentArtifactItem, setStoredTheme()

### Community 43 - "FormStudio.tsx"
Cohesion: 0.16
Nodes (22): SelectionActionBar(), SelectionActionButton(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Checkbox() (+14 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.09
Nodes (21): Field(), FieldLabel(), fieldVariants, Label(), AssigneeAvatar(), AVATAR_TONES, BoardStudio(), BoardStudioProps (+13 more)

### Community 46 - "sha256Hex"
Cohesion: 0.07
Nodes (8): render, store, Conflict, board, Board, fakeSql(), makeDO(), WRITE_TOKEN

### Community 47 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 48 - "HomePage.tsx"
Cohesion: 0.16
Nodes (19): DotIcon(), daysLeft(), formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), timeAgo() (+11 more)

### Community 49 - "CommentAnchor"
Cohesion: 0.67
Nodes (3): DiagramStudioProps, CommentAnchor, DiagramData

### Community 51 - "sandbox.ts"
Cohesion: 0.31
Nodes (9): isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), buildAppHtml(), safeInlineScript(), safeInlineStyle(), sandboxRouter, AppData (+1 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 477 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `CanvasStudio.tsx` to `dependencies`, `SheetStudio.tsx`, `SlidesStudio.tsx`, `AppStudio.tsx`, `sheet.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `lib/api.ts`, `popover.tsx`, `web/package.json`, `progress.tsx`, `ReviewStudio.tsx`, `react`, `App.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `HomePage.tsx`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `worker/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13768115942028986 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.019230769230769232 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `CanvasStudio.tsx` to `dependencies`, `web/package.json`, `progress.tsx`, `ReviewStudio.tsx`, `dots.tsx`, `react`, `SlidesStudio.tsx`, `AppStudio.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `sheet.tsx`, `HomePage.tsx`, `context-menu.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `popover.tsx`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._