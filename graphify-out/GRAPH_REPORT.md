# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 125 files · ~98,394 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1175 nodes · 3276 edges · 47 communities (39 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `30a497c6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- react
- src/types.ts
- web/package.json
- src/index.ts
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- routes/api.ts
- betterAuth.ts
- devDependencies
- CommentsDrawer.tsx
- components.json
- FormStudio.tsx
- shared/package.json
- cli/package.json
- routes/api.ts
- ArtifactPage.tsx
- package.json
- worker/index.ts
- ArtifactNode.tsx
- shared.test.ts
- DashboardPage.tsx
- CliAuthPage.tsx
- allowBuilds
- lib/auth.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- CanvasStudio.tsx
- agentView.ts
- Pokki
- pokki
- access.ts
- worker.test.ts
- sheet.tsx
- ArtifactType
- progress.tsx
- HomePage.tsx
- App.tsx
- @fontsource-variable/space-grotesk@^5.3.1
- authClient.ts
- react-dom
- ref_vitest

## God Nodes (most connected - your core abstractions)
1. `Button()` - 72 edges
2. `react` - 56 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 46 edges
5. `FormStudio()` - 42 edges
6. `Badge()` - 38 edges
7. `ArtifactPage()` - 38 edges
8. `DashboardStudio()` - 37 edges
9. `lucide-react` - 37 edges
10. `BoardStudio()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts
- `WsAttachment` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/worker/do/ArtifactDO.ts → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (47 total, 8 thin omitted)

### Community 0 - "react"
Cohesion: 0.20
Nodes (12): class-variance-authority@^0.7.1, badgeVariants, ScrollBar(), ToggleGroupContext, Toggle(), toggleVariants, VersionDrawerProps, ArtifactView (+4 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (77): AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNode, ArtifactCanvasNodeSchema, ArtifactDataSchema, ArtifactSummarySchema (+69 more)

### Community 2 - "web/package.json"
Cohesion: 0.05
Nodes (61): dependencies, @afa/shared@workspace:*, cn@^0.5.2, docx@^9.16.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, lucide-react@^0.487.0 (+53 more)

### Community 3 - "src/index.ts"
Cohesion: 0.09
Nodes (36): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+28 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.25
Nodes (5): ArtifactDO, timingSafeEqualHex(), ArtifactData, defaultArtifactData(), parseArtifactData()

### Community 6 - "cli.ts"
Cohesion: 0.15
Nodes (19): apiJson(), authWriteHeaders(), formatBytes(), getConfigPath(), guessMimeType(), loadConfig(), main(), numFlag() (+11 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.12
Nodes (18): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+10 more)

### Community 8 - "routes/api.ts"
Cohesion: 0.06
Nodes (31): PEER_COLORS, pickColor(), AppDataSchema, AppUpsertFileRequestSchema, ArtifactComment, AssetMeta, BoardDataSchema, BoardMoveCardRequestSchema (+23 more)

### Community 9 - "betterAuth.ts"
Cohesion: 0.17
Nodes (15): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, applyPolarPlanUpdate(), BetterAuthInstance (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "CommentsDrawer.tsx"
Cohesion: 0.17
Nodes (16): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Tabs(), TabsList(), tabsListVariants (+8 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "FormStudio.tsx"
Cohesion: 0.05
Nodes (109): AccessSection(), ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps (+101 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "routes/api.ts"
Cohesion: 0.05
Nodes (22): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), rateLimit() (+14 more)

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.10
Nodes (33): ExportOption, VersionDrawer(), listFormResponses(), listVersions(), updateArtifact(), setRenderToken(), tokens, withRenderToken() (+25 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.14
Nodes (19): hono@^4.7.4, app, NO_UPGRADE_HEADER, isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC (+11 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.11
Nodes (16): ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview(), renderCanvasPortalPreview() (+8 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.14
Nodes (13): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, PlanTierSchema, SheetDataSchema (+5 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.10
Nodes (28): DotIcon(), DotIconKind, DotMeter(), P, PATTERNS, PokkiLogo(), daysLeft(), formatBytesShort() (+20 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (20): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle(), Alert() (+12 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "lib/auth.ts"
Cohesion: 0.21
Nodes (13): createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow, decodeBase64Bytes(), randomHumanCode(), randomToken() (+5 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.29
Nodes (6): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Setup

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "CanvasStudio.tsx"
Cohesion: 0.11
Nodes (24): Button(), buttonVariants, CanvasStudio(), CanvasStudioProps, isNodeInsidePage(), JumpAnchorTarget, NODE_TYPES, RemoteCursors() (+16 more)

### Community 32 - "agentView.ts"
Cohesion: 0.11
Nodes (23): agentViewHeader(), AgentViewInput, csv(), EDIT_HINTS, fence(), mdCell(), mdTable(), renderApp() (+15 more)

### Community 33 - "Pokki"
Cohesion: 0.15
Nodes (11): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Pokki (+3 more)

### Community 35 - "access.ts"
Cohesion: 0.22
Nodes (10): AccessRole, authCache, GrantRole, normalizeEmail(), PokkiAccess, RANK, renderSig(), signRenderToken() (+2 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.13
Nodes (19): decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser, hmacSha256Base64(), buildOgTags(), escapeAttr() (+11 more)

### Community 39 - "ArtifactType"
Cohesion: 0.15
Nodes (13): TopBarProps, KindInfo, RecentArtifactItem, DiagramStudioProps, WsAttachment, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES (+5 more)

### Community 40 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 41 - "HomePage.tsx"
Cohesion: 0.18
Nodes (15): INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal(), KIND_MAP (+7 more)

### Community 42 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 44 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

## Knowledge Gaps
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `web/package.json`, `src/index.ts`, `sheet.tsx`, `popover.tsx`, `SlidesStudio.tsx`, `progress.tsx`, `HomePage.tsx`, `App.tsx`, `CommentsDrawer.tsx`, `FormStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02531645569620253 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `web/package.json`, `sheet.tsx`, `popover.tsx`, `SlidesStudio.tsx`, `progress.tsx`, `HomePage.tsx`, `CommentsDrawer.tsx`, `FormStudio.tsx`, `context-menu.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.04547858276044421 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `routes/api.ts`, `Pokki`, `worker/index.ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0859465737514518 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._