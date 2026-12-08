# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 174 files · ~137,015 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1486 nodes · 4221 edges · 87 communities (61 shown, 26 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4a2f95a5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- lib/auth.ts
- src/types.ts
- dependencies
- lib/api.ts
- compilerOptions
- ArtifactDO
- cli.ts
- agentView.ts
- Badge
- bench-tokens.mjs
- devDependencies
- Button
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
- ArtifactType
- CanvasStudio.tsx
- pokki
- docx
- DocStudio.tsx
- src/index.ts
- react
- plans.ts
- caps.test.ts
- search-api.test.ts
- do-asks.test.ts
- routes/auth.ts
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
- worker/index.ts
- BoardStudio.tsx
- ArtifactNode.tsx
- TopBar.tsx
- asks-api.test.ts
- HomePage.tsx
- ArtifactComment
- catalog.test.ts
- billing.ts
- web/package.json
- dots.tsx
- exportDocx.ts
- exportPptx.ts
- team-billing.test.ts
- remark-gfm
- agent-view-cache.test.ts
- @fontsource-variable/doto@^5.3.1
- parse5
- @tiptap/extension-table
- @tiptap/markdown
- shadcn@^4.24.1
- @tiptap/extension-placeholder
- @tiptap/extension-task-item
- tw-animate-css@^1.4.0
- @univerjs/presets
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
10. `DashboardStudio()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `CommentsDrawerProps` --references--> `CommentAnchor`  [EXTRACTED]
  apps/web/src/components/CommentsDrawer.tsx → packages/shared/src/types.ts
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts
- `JumpAnchorTarget` --references--> `CommentAnchor`  [EXTRACTED]
  apps/web/src/studios/canvas/CanvasStudio.tsx → packages/shared/src/types.ts
- `FormStudioProps` --references--> `CommentAnchor`  [EXTRACTED]
  apps/web/src/studios/form/FormStudio.tsx → packages/shared/src/types.ts

## Import Cycles
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`

## Communities (87 total, 26 thin omitted)

### Community 0 - "lib/auth.ts"
Cohesion: 0.13
Nodes (19): AuthContext, createCliToken(), getUserUsage(), getWorkspaceUsage(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL, UserRow (+11 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (75): RFC-6901, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema, ArtifactSummarySchema (+67 more)

### Community 2 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0 (+17 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.14
Nodes (23): DotIcon(), timeAgo(), createArtifact(), listAsks(), listVersions(), listWorkspaceMembers(), listWorkspacePokkis(), PokkiAccessSettings (+15 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.16
Nodes (8): AskPanelProps, ArtifactDO, deriveSummary(), renderAgentBody(), ArtifactData, AskMessage, defaultArtifactData(), parseArtifactData()

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (34): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+26 more)

### Community 7 - "agentView.ts"
Cohesion: 0.09
Nodes (32): agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS, fence() (+24 more)

### Community 8 - "Badge"
Cohesion: 0.13
Nodes (26): AskPanel(), CommentsDrawer(), formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge(), badgeVariants, FieldSeparator() (+18 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.12
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "Button"
Cohesion: 0.17
Nodes (19): AccessSection(), Button(), buttonVariants, Switch(), accessFetch(), addGrant(), getAccess(), removeGrant() (+11 more)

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
Nodes (38): PEER_COLORS, pickColor(), KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES, serializeKvValue(), validateKvKey() (+30 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.17
Nodes (18): EditOp, PatchRequestSchema, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), COLLECTION_ADDRESS, Container (+10 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.15
Nodes (23): listFormResponses(), updateArtifact(), setRenderToken(), tokens, withRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage() (+15 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.10
Nodes (12): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+4 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.18
Nodes (20): DotMeter(), PokkiLogo(), daysLeft(), initials(), DropdownMenuLabel(), createWorkspace(), deletePokki(), listCliTokens() (+12 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.19
Nodes (23): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+15 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.13
Nodes (23): App(), PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert() (+15 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 32 - "ArtifactType"
Cohesion: 0.15
Nodes (11): TopBarProps, WorkspacePokki, KIND_MAP, KindInfo, KINDS, getRecentArtifacts(), RecentArtifactItem, upsertRecentArtifact() (+3 more)

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.08
Nodes (29): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, kvRequest(), uploadAsset(), resolveClientSandboxOrigin(), editSource() (+21 more)

### Community 36 - "DocStudio.tsx"
Cohesion: 0.15
Nodes (20): BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, DiagramStudioProps, DocStudioProps, RemotePresenceExtension, remotePresenceKey (+12 more)

### Community 37 - "src/index.ts"
Cohesion: 0.08
Nodes (38): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+30 more)

### Community 38 - "react"
Cohesion: 0.15
Nodes (9): fieldVariants, Label(), ToggleGroupContext, Toggle(), toggleVariants, class-variance-authority, cn, react (+1 more)

### Community 39 - "plans.ts"
Cohesion: 0.16
Nodes (13): fakeD1(), catalogFromProducts(), CatalogPlan, count, MetaSchema, PlanCatalog, PlanLimits, PlanPrice (+5 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 44 - "routes/auth.ts"
Cohesion: 0.19
Nodes (7): randomHumanCode(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests(), authRouter, hono

### Community 45 - "routes/api.ts"
Cohesion: 0.10
Nodes (33): handleWs(), isGrantRole(), resolveAccess(), resolveAuthUserCached(), roleAllows(), workspaceRole(), isPokkiOwner(), accessGate() (+25 more)

### Community 47 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "worker/index.ts"
Cohesion: 0.13
Nodes (13): app, ASKER_ROLE_HEADER, decodeVerifiedUser(), VERIFIED_USER_HEADER, VerifiedUser, agentViewLinks(), buildOgTags(), escapeAttr() (+5 more)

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
Cohesion: 0.15
Nodes (19): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+11 more)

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
Cohesion: 0.13
Nodes (6): ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN, app

### Community 60 - "worker/index.ts"
Cohesion: 0.27
Nodes (7): isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), buildAppHtml(), safeInlineScript(), safeInlineStyle(), sandboxRouter

### Community 61 - "BoardStudio.tsx"
Cohesion: 0.14
Nodes (50): ContextMenu(), SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogFooter(), DialogHeader(), DialogOverlay() (+42 more)

### Community 62 - "ArtifactNode.tsx"
Cohesion: 0.18
Nodes (18): VersionDrawerProps, getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview() (+10 more)

### Community 63 - "TopBar.tsx"
Cohesion: 0.14
Nodes (15): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+7 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.19
Nodes (18): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+10 more)

### Community 66 - "ArtifactComment"
Cohesion: 0.25
Nodes (8): CommentsDrawerProps, FormStudioProps, MediaStudioProps, AgentViewInput, ArtifactComment, FormData, FormResponse, MediaData

### Community 68 - "billing.ts"
Cohesion: 0.21
Nodes (18): applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth(), planOfProduct(), syncUserPokkiRetention(), getCatalog(), memo, refreshCatalog() (+10 more)

### Community 69 - "web/package.json"
Cohesion: 0.10
Nodes (19): @fontsource/space-mono@^5.3.1, pptxgenjs@^4.0.1, react-dom@^19.1.0, react-markdown@^10.1.0, @ui-sdk/core@0.1.0-beta.24, @univerjs/preset-sheets-core@^1.6.3, zod@^3.25.0, zod (+11 more)

### Community 70 - "dots.tsx"
Cohesion: 0.40
Nodes (3): DotIconKind, P, PATTERNS

### Community 72 - "exportDocx.ts"
Cohesion: 0.70
Nodes (4): convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns()

### Community 73 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 513 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `dependencies`, `lib/api.ts`, `Badge`, `Button`, `context-menu.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`, `DocStudio.tsx`, `src/index.ts`, `popover.tsx`, `progress.tsx`, `sheet.tsx`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `TopBar.tsx`, `HomePage.tsx`, `web/package.json`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `lib/auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12666666666666668 - nodes in this community are weakly interconnected._
- **Why does `ArtifactType` connect `ArtifactType` to `CanvasStudio.tsx`, `ArtifactComment`, `lib/api.ts`, `src/types.ts`, `src/index.ts`, `dots.tsx`, `cli.ts`, `agentView.ts`, `routes/api.ts`, `ArtifactDO.ts`, `shared.test.ts`, `DashboardPage.tsx`, `ArtifactNode.tsx`, `TopBar.tsx`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02631578947368421 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `HomePage.tsx`, `dependencies`, `CanvasStudio.tsx`, `web/package.json`, `dots.tsx`, `Badge`, `popover.tsx`, `Button`, `context-menu.tsx`, `progress.tsx`, `sheet.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `TopBar.tsx`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._