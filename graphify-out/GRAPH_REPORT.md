# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 130 files · ~102,550 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1231 nodes · 3457 edges · 59 communities (47 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `42c19acd`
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
- src/index.ts
- schema.ts
- devDependencies
- CanvasStudio.tsx
- components.json
- sheet.tsx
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
- lib/api.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- react
- agentView.ts
- exportPptx.ts
- pokki
- web/package.json
- worker.test.ts
- progress.tsx
- FormStudio.tsx
- dots.tsx
- CommentsDrawer.tsx
- field.tsx
- App.tsx
- SlidesStudio.tsx
- commentIdentity.ts
- og.ts
- sha256Hex
- exportDocx.ts
- RemotePresenceExtension.ts
- PeerPresence
- ArtifactComment
- @fontsource/space-mono@^5.3.1
- @fontsource-variable/doto@^5.3.1
- @polar-sh/better-auth
- pptxgenjs
- react-markdown
- remark-gfm
- @tiptap/extension-table
- @univerjs/presets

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
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `WsAttachment` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/worker/do/ArtifactDO.ts → packages/shared/src/types.ts
- `createCanvasSubArtifact()` --calls--> `buildArtifactUrls()`  [EXTRACTED]
  apps/web/worker/routes/api.ts → packages/shared/src/utils.ts
- `renderAgentView()` --calls--> `toAgentMarkdown()`  [EXTRACTED]
  apps/web/worker/routes/api.ts → packages/shared/src/agentView.ts

## Import Cycles
- None detected.

## Communities (59 total, 12 thin omitted)

### Community 0 - "worker/index.ts"
Cohesion: 0.16
Nodes (19): app, handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), accessGate(), apiRouter (+11 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (68): AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema, ArtifactSummarySchema, AssetSchema (+60 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, better-auth@^1.7.29, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, @polar-sh/sdk@^1.5.0 (+20 more)

### Community 3 - "SheetStudio.tsx"
Cohesion: 0.09
Nodes (36): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+28 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (15): ArtifactDO, pickColor(), ArtifactData, defaultArtifactData(), Access model, Architecture, For agents: the CLI, License (+7 more)

### Community 6 - "cli.ts"
Cohesion: 0.12
Nodes (24): apiJson(), apiText(), authWriteHeaders(), Comment, commentLine(), emit(), formatBytes(), getConfigPath() (+16 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.16
Nodes (15): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+7 more)

### Community 8 - "src/index.ts"
Cohesion: 0.19
Nodes (11): KIND_MAP, KindInfo, renderAgentBody(), describeChanges(), lineDiff(), BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES (+3 more)

### Community 9 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "CanvasStudio.tsx"
Cohesion: 0.13
Nodes (24): Button(), buttonVariants, Textarea(), CanvasStudio(), CanvasStudioProps, isNodeInsidePage(), JumpAnchorTarget, NODE_TYPES (+16 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "routes/api.ts"
Cohesion: 0.03
Nodes (32): PEER_COLORS, SUB_ARTIFACT_DEFAULT_SIZES, trustedHeaders, AppDataSchema, AppUpsertFileRequestSchema, BoardDataSchema, BoardMoveCardRequestSchema, BoardUpsertCardRequestSchema (+24 more)

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.14
Nodes (25): ExportOption, VersionDrawerProps, getArtifact(), listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), AppStudio (+17 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.10
Nodes (33): AuthContext, createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance (+25 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.14
Nodes (11): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, PlanTierSchema, SheetDataSchema (+3 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.09
Nodes (36): DotMeter(), PokkiLogo(), daysLeft(), formatBytesShort(), initials(), INK_CARD, INK_CHIP, INK_MUTED (+28 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.17
Nodes (19): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert(), AlertDescription() (+11 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "lib/api.ts"
Cohesion: 0.12
Nodes (25): AccessSection(), Switch(), VersionDrawer(), accessFetch(), addGrant(), authHeaders(), AuthMeResponse, createArtifact() (+17 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.25
Nodes (7): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "react"
Cohesion: 0.13
Nodes (10): ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, badgeVariants, ScrollBar(), toggleVariants, class-variance-authority, cn (+2 more)

### Community 32 - "agentView.ts"
Cohesion: 0.08
Nodes (36): agentViewHeader(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS, fence() (+28 more)

### Community 33 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 35 - "web/package.json"
Cohesion: 0.09
Nodes (21): @afa/shared@workspace:*, exceljs@^4.4.0, shadcn@^4.24.1, @tiptap/extension-image@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/extension-task-list@^3.35.2, @univerjs/preset-sheets-core@^1.6.3, zod@^3.25.0 (+13 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.12
Nodes (24): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+16 more)

### Community 37 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 38 - "FormStudio.tsx"
Cohesion: 0.07
Nodes (92): ContextMenu(), ContextMenuEntry, SelectionActionBar(), SelectionActionButton(), ShareModal(), ShareModalProps, AlertTitle(), Badge() (+84 more)

### Community 39 - "dots.tsx"
Cohesion: 0.33
Nodes (4): DotIcon(), DotIconKind, P, PATTERNS

### Community 40 - "CommentsDrawer.tsx"
Cohesion: 0.25
Nodes (11): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Tabs(), TabsList(), tabsListVariants (+3 more)

### Community 41 - "field.tsx"
Cohesion: 0.18
Nodes (3): FieldSeparator(), fieldVariants, Label()

### Community 42 - "App.tsx"
Cohesion: 0.23
Nodes (6): App(), getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setStoredTheme(), upsertRecentArtifact()

### Community 43 - "SlidesStudio.tsx"
Cohesion: 0.22
Nodes (6): tokens, withRenderToken(), makeTemplateSlide(), SlidesStudioProps, SlideStage(), THEMES

### Community 44 - "commentIdentity.ts"
Cohesion: 0.20
Nodes (9): decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser, closeSockets(), getPokkiRow() (+1 more)

### Community 45 - "og.ts"
Cohesion: 0.28
Nodes (6): agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS

### Community 46 - "sha256Hex"
Cohesion: 0.10
Nodes (6): sha256Hex(), render, store, fakeSql(), makeDO(), WRITE_TOKEN

### Community 47 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 48 - "RemotePresenceExtension.ts"
Cohesion: 0.29
Nodes (6): @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, RemotePresenceExtension, remotePresenceKey, @tiptap/pm, @tiptap/react

### Community 49 - "PeerPresence"
Cohesion: 0.33
Nodes (6): TopBarProps, DiagramStudioProps, WsAttachment, CommentAnchor, DiagramData, PeerPresence

### Community 50 - "ArtifactComment"
Cohesion: 0.33
Nodes (5): AgentViewInput, fixtures, tiptap, ArtifactComment, FormResponse

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `dependencies`, `web/package.json`, `SheetStudio.tsx`, `progress.tsx`, `FormStudio.tsx`, `SlidesStudio.tsx`, `CommentsDrawer.tsx`, `field.tsx`, `App.tsx`, `CanvasStudio.tsx`, `SlidesStudio.tsx`, `sheet.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `lib/api.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02857142857142857 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `routes/api.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `dependencies`, `web/package.json`, `progress.tsx`, `FormStudio.tsx`, `dots.tsx`, `CommentsDrawer.tsx`, `SlidesStudio.tsx`, `field.tsx`, `CanvasStudio.tsx`, `SlidesStudio.tsx`, `sheet.tsx`, `context-menu.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `SheetStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0859465737514518 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._