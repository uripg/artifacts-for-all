# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 195 files · ~147,607 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1637 nodes · 4383 edges · 86 communities (59 shown, 27 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `eee8f2c3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Badge
- src/types.ts
- dependencies
- WorkspaceView.tsx
- compilerOptions
- ArtifactDO
- cli.ts
- agentView.ts
- Pokki
- bench-tokens.mjs
- devDependencies
- routes/auth.ts
- components.json
- src/index.ts
- shared/package.json
- cli/package.json
- lib/api.ts
- react
- bench-scale.mjs
- package.json
- src/utils.ts
- ArtifactPage.tsx
- shared.test.ts
- DashboardPage.tsx
- FormStudio.tsx
- allowBuilds
- CliAuthPage.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- ref_vitest
- resolveAccess
- CanvasStudio.tsx
- pokki
- App.tsx
- CommentAnchor
- src/index.ts
- history.ts
- context-menu.tsx
- caps.test.ts
- sheet.tsx
- search-api.test.ts
- access.ts
- avatar.tsx
- routes/api.ts
- exportDocx.ts
- schema.ts
- outline.test.ts
- popover.tsx
- web/package.json
- sourceLoc.ts
- @fontsource-variable/space-grotesk@^5.3.1
- catalog.test.ts
- worker.test.ts
- better-auth
- applyInPlaceEdit
- changes.test.ts
- worker/__tests__/patch-range.test.ts
- doHarness.ts
- worker/index.ts
- AppStudio.tsx
- ArtifactNode.tsx
- TopBar.tsx
- asks-api.test.ts
- HomePage.tsx
- @tiptap/extension-image
- lib/auth.ts
- OverlayScope
- AskMessage
- docx
- Pokki plugin for Claude Code
- exportPptx.ts
- exceljs
- channel.ts
- agent-view-cache.test.ts
- @fontsource-variable/doto@^5.3.1
- remark-gfm
- shadcn@^4.24.1
- @tiptap/extension-task-item
- @tiptap/extension-task-list
- tw-animate-css@^1.4.0
- @univerjs/preset-sheets-core
- yjs@^13.6.24
- DiagramNode

## God Nodes (most connected - your core abstractions)
1. `Button()` - 77 edges
2. `react` - 63 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 50 edges
5. `ArtifactPage()` - 42 edges
6. `FormStudio()` - 42 edges
7. `Badge()` - 40 edges
8. `ArtifactDO` - 39 edges
9. `lucide-react` - 39 edges
10. `DashboardStudio()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `ArtifactNodeData` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts
- `ArtifactTypeMeta` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts

## Import Cycles
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`

## Communities (86 total, 27 thin omitted)

### Community 0 - "Badge"
Cohesion: 0.20
Nodes (19): AskPanel(), CommentsDrawer(), hasAnchor(), ShareModal(), ShareModalProps, AlertTitle(), Badge(), badgeVariants (+11 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (109): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+101 more)

### Community 2 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource/space-mono@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, parse5@^8.1.1, @polar-sh/better-auth@^3.0.0 (+18 more)

### Community 3 - "WorkspaceView.tsx"
Cohesion: 0.18
Nodes (16): DotIcon(), DotIconKind, P, PATTERNS, timeAgo(), listWorkspaceMembers(), listWorkspacePokkis(), removeWorkspaceMember() (+8 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (13): ArtifactDO, pickColor(), aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE (+5 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "agentView.ts"
Cohesion: 0.07
Nodes (41): agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines() (+33 more)

### Community 8 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.08
Nodes (25): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0 (+17 more)

### Community 11 - "routes/auth.ts"
Cohesion: 0.14
Nodes (14): createCliToken(), mapUserRow(), resolveAuthUser(), randomToken(), sha256Hex(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit() (+6 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "src/index.ts"
Cohesion: 0.19
Nodes (10): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix(), renderAgentBody(), toAgentMarkdown(), describeChanges(), lineDiff() (+2 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "lib/api.ts"
Cohesion: 0.09
Nodes (18): accessFetch(), addGrant(), applyArtifactOps(), authHeaders(), createArtifact(), getAccess(), listAsks(), listVersions() (+10 more)

### Community 17 - "react"
Cohesion: 0.12
Nodes (14): FieldSeparator(), fieldVariants, Label(), TabsList(), tabsListVariants, ToggleGroupContext, toggleVariants, Tooltip() (+6 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.13
Nodes (22): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), canonical() (+14 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.08
Nodes (20): formatAnchorLabel(), formatTimecodeShort(), ExportOption, listFormResponses(), setRenderToken(), AppStudio, ArtifactPage(), ArtifactPageProps (+12 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.10
Nodes (19): TopBarProps, ArtifactNodeData, ArtifactTypeMeta, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactType (+11 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.13
Nodes (25): DotMeter(), PokkiLogo(), daysLeft(), initials(), DropdownMenuLabel(), createWorkspace(), deletePokki(), listCliTokens() (+17 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.17
Nodes (21): CardDescription(), CardHeader(), CardTitle(), Checkbox(), Progress(), ProgressIndicator(), ProgressTrack(), Switch() (+13 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (20): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert(), AlertDescription() (+12 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 32 - "resolveAccess"
Cohesion: 0.18
Nodes (20): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), accessGate(), askHeaders(), cardLine() (+12 more)

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.09
Nodes (51): ContextMenuEntry, ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps, Button(), buttonVariants, Textarea() (+43 more)

### Community 35 - "App.tsx"
Cohesion: 0.13
Nodes (11): App(), KeyMessage, sandboxKey(), useSandboxKeyBridge(), getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setEditSecretForArtifact() (+3 more)

### Community 36 - "CommentAnchor"
Cohesion: 0.22
Nodes (16): CommentsDrawerProps, AppStudioProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, DiagramStudioProps, DocStudioProps (+8 more)

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (35): SheetStudio, escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode() (+27 more)

### Community 38 - "history.ts"
Cohesion: 0.19
Nodes (11): Change, Collections, diffStep(), Entity, esc(), mergeSteps(), sameJson(), Step (+3 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 43 - "access.ts"
Cohesion: 0.10
Nodes (11): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+3 more)

### Community 44 - "avatar.tsx"
Cohesion: 0.29
Nodes (3): Avatar(), AvatarFallback(), AvatarGroup()

### Community 45 - "routes/api.ts"
Cohesion: 0.03
Nodes (16): PEER_COLORS, WsAttachment, AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS, aiAccountFor(), aiCreditsUsed(), aiPeriod() (+8 more)

### Community 46 - "exportDocx.ts"
Cohesion: 0.70
Nodes (4): convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns()

### Community 47 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 50 - "web/package.json"
Cohesion: 0.11
Nodes (17): @afa/shared@workspace:*, @polar-sh/sdk@^1.5.0, @tiptap/extension-table@^3.35.2, @tiptap/pm@^3.35.2, @tiptap/starter-kit@^3.35.2, zod@^3.25.0, @afa/shared, zod (+9 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 54 - "worker.test.ts"
Cohesion: 0.11
Nodes (24): renderSig(), signRenderToken(), verifyRenderToken(), ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner(), resolveCommentIdentity() (+16 more)

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.10
Nodes (8): Msg, board, Board, ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN

### Community 60 - "worker/index.ts"
Cohesion: 0.13
Nodes (16): app, agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS, isLocalHost() (+8 more)

### Community 61 - "AppStudio.tsx"
Cohesion: 0.13
Nodes (50): AccessSection(), ContextMenu(), SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogFooter(), DialogHeader() (+42 more)

### Community 62 - "ArtifactNode.tsx"
Cohesion: 0.13
Nodes (22): VersionDrawerProps, getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview() (+14 more)

### Community 63 - "TopBar.tsx"
Cohesion: 0.17
Nodes (13): @tiptap/react@^3.35.2, TopBar(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem(), DropdownMenuSeparator(), DropdownMenuTrigger() (+5 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.19
Nodes (18): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+10 more)

### Community 68 - "lib/auth.ts"
Cohesion: 0.09
Nodes (44): AuthContext, getUserUsage(), getWorkspaceUsage(), TOP_LEVEL_SQL, UserRow, workspaceLimits(), applyPolarPlanUpdate(), BetterAuthInstance (+36 more)

### Community 69 - "OverlayScope"
Cohesion: 0.17
Nodes (12): react-dom@^19.1.0, @tanstack/react-hotkeys@^0.33.0, OverlayScope(), AppHotkeyId, appHotkeys, ariaKeys(), definitions, RESERVED_CHORDS (+4 more)

### Community 72 - "Pokki plugin for Claude Code"
Cohesion: 0.50
Nodes (3): Channel (two-way, research preview), Monitor (listening), Pokki plugin for Claude Code

### Community 73 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 603 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `Badge`, `dependencies`, `WorkspaceView.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`, `App.tsx`, `src/index.ts`, `history.ts`, `context-menu.tsx`, `sheet.tsx`, `avatar.tsx`, `popover.tsx`, `web/package.json`, `AppStudio.tsx`, `ArtifactNode.tsx`, `TopBar.tsx`, `HomePage.tsx`, `OverlayScope`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.01818181818181818 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `Pokki`, `worker/index.ts`, `routes/api.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Why does `hono` connect `routes/auth.ts` to `dependencies`, `lib/auth.ts`, `routes/api.ts`, `web/package.json`, `worker/index.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._