# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 176 files · ~138,905 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1573 nodes · 4169 edges · 85 communities (57 shown, 28 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a9c51bcd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- lib/auth.ts
- src/types.ts
- dependencies
- WorkspaceView.tsx
- compilerOptions
- ArtifactDO
- cli.ts
- agentView.ts
- Badge
- bench-tokens.mjs
- devDependencies
- lib/api.ts
- components.json
- src/index.ts
- shared/package.json
- cli/package.json
- ArtifactDO.ts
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
- src/index.ts
- CanvasStudio.tsx
- pokki
- App.tsx
- CommentAnchor
- src/index.ts
- react
- agentView.test.ts
- caps.test.ts
- search-api.test.ts
- do-asks.test.ts
- rateLimit.ts
- routes/api.ts
- @tiptap/pm
- schema.ts
- outline.test.ts
- worker/index.ts
- Pokki
- sourceLoc.ts
- progress.tsx
- sheet.tsx
- worker.test.ts
- authClient.ts
- applyInPlaceEdit
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- BoardStudio.tsx
- ArtifactNode.tsx
- TopBar.tsx
- asks-api.test.ts
- HomePage.tsx
- exceljs
- catalog.test.ts
- billing.ts
- web/package.json
- @fontsource/space-mono@^5.3.1
- @fontsource-variable/space-grotesk@^5.3.1
- @polar-sh/sdk
- exportPptx.ts
- pptxgenjs
- remark-gfm
- agent-view-cache.test.ts
- react-dom
- @univerjs/preset-sheets-core
- @tiptap/extension-table
- yjs@^13.6.24
- AskMessage
- @tiptap/extension-placeholder
- tw-animate-css@^1.4.0
- DiagramNode

## God Nodes (most connected - your core abstractions)
1. `Button()` - 77 edges
2. `react` - 59 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 50 edges
5. `FormStudio()` - 42 edges
6. `ArtifactPage()` - 40 edges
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

## Communities (85 total, 28 thin omitted)

### Community 0 - "lib/auth.ts"
Cohesion: 0.10
Nodes (20): AuthContext, createCliToken(), getUserUsage(), getWorkspaceUsage(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL, UserRow (+12 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (109): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+101 more)

### Community 2 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, docx@^9.16.2, lucide-react@^0.487.0, react@^19.1.0, react-markdown@^10.1.0, shadcn@^4.24.1 (+15 more)

### Community 3 - "WorkspaceView.tsx"
Cohesion: 0.18
Nodes (16): DotIcon(), DotIconKind, P, PATTERNS, timeAgo(), listWorkspaceMembers(), listWorkspacePokkis(), removeWorkspaceMember() (+8 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.13
Nodes (12): ArtifactDO, aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError (+4 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "agentView.ts"
Cohesion: 0.07
Nodes (41): agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines() (+33 more)

### Community 8 - "Badge"
Cohesion: 0.22
Nodes (18): AskPanel(), CommentsDrawer(), hasAnchor(), Badge(), badgeVariants, Card(), CardContent(), ScrollArea() (+10 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.12
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "lib/api.ts"
Cohesion: 0.09
Nodes (15): accessFetch(), addGrant(), authHeaders(), clearFormResponses(), createArtifact(), createCanvasSubArtifact(), getAccess(), getCanvasSubSecrets() (+7 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "src/index.ts"
Cohesion: 0.47
Nodes (4): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix()

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.04
Nodes (9): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+1 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.13
Nodes (21): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), COLLECTION_ADDRESS (+13 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.15
Nodes (23): formatAnchorLabel(), formatTimecodeShort(), listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), upsertRecentArtifact(), AppStudio (+15 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (10): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, defaultArtifactData(), SheetDataSchema (+2 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.15
Nodes (23): DotMeter(), PokkiLogo(), daysLeft(), initials(), DropdownMenuLabel(), DropdownMenuSeparator(), createWorkspace(), deletePokki() (+15 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.14
Nodes (31): ShareModal(), ShareModalProps, AlertTitle(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), Dialog() (+23 more)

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

### Community 32 - "src/index.ts"
Cohesion: 0.13
Nodes (16): TopBarProps, KIND_MAP, KindInfo, KINDS, RecentArtifactItem, ArtifactNodeData, ArtifactTypeMeta, renderAgentBody() (+8 more)

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.08
Nodes (41): Button(), buttonVariants, Toggle(), kvRequest(), uploadAsset(), resolveClientSandboxOrigin(), editSource(), InPlaceMessage (+33 more)

### Community 35 - "App.tsx"
Cohesion: 0.31
Nodes (3): App(), getStoredTheme(), setStoredTheme()

### Community 36 - "CommentAnchor"
Cohesion: 0.29
Nodes (11): CommentsDrawerProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DiagramStudioProps, FormStudioProps, MediaStudioProps, ReviewStudioProps (+3 more)

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "react"
Cohesion: 0.11
Nodes (10): FieldSeparator(), fieldVariants, Label(), TabsList(), tabsListVariants, ToggleGroupContext, toggleVariants, class-variance-authority (+2 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 44 - "rateLimit.ts"
Cohesion: 0.50
Nodes (4): Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests()

### Community 45 - "routes/api.ts"
Cohesion: 0.06
Nodes (30): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), workspaceRole(), isPokkiOwner() (+22 more)

### Community 47 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "worker/index.ts"
Cohesion: 0.10
Nodes (18): hono@^4.7.4, app, agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS (+10 more)

### Community 50 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 54 - "worker.test.ts"
Cohesion: 0.13
Nodes (22): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+14 more)

### Community 55 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.11
Nodes (6): ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN, app

### Community 61 - "BoardStudio.tsx"
Cohesion: 0.13
Nodes (49): AccessSection(), ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps (+41 more)

### Community 62 - "ArtifactNode.tsx"
Cohesion: 0.13
Nodes (22): VersionDrawerProps, getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview() (+14 more)

### Community 63 - "TopBar.tsx"
Cohesion: 0.10
Nodes (24): @tiptap/react@^3.35.2, ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent() (+16 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.19
Nodes (19): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+11 more)

### Community 68 - "billing.ts"
Cohesion: 0.10
Nodes (31): applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth(), planOfProduct(), syncUserPokkiRetention(), getCatalog(), memo, refreshCatalog() (+23 more)

### Community 69 - "web/package.json"
Cohesion: 0.11
Nodes (17): @afa/shared@workspace:*, @fontsource-variable/doto@^5.3.1, parse5@^8.1.1, @tiptap/extension-image@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/extension-task-list@^3.35.2, @afa/shared, license (+9 more)

### Community 73 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 597 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`, `Pokki`, `billing.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `lib/auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10037878787878787 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Badge` to `dependencies`, `WorkspaceView.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`, `App.tsx`, `src/index.ts`, `react`, `popover.tsx`, `progress.tsx`, `sheet.tsx`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `TopBar.tsx`, `HomePage.tsx`, `web/package.json`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.01818181818181818 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `CanvasStudio.tsx` to `HomePage.tsx`, `dependencies`, `WorkspaceView.tsx`, `web/package.json`, `react`, `src/index.ts`, `Badge`, `context-menu.tsx`, `sheet.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `TopBar.tsx`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._