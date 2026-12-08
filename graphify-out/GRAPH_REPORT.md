# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 155 files · ~123,711 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1338 nodes · 3867 edges · 65 communities (53 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a43e9f92`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/index.ts
- src/types.ts
- web/package.json
- lib/api.ts
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- ArtifactDO.ts
- bench-tokens.mjs
- devDependencies
- authClient.ts
- components.json
- ArtifactNode.tsx
- shared/package.json
- cli/package.json
- commentIdentity.ts
- bench-scale.mjs
- package.json
- src/utils.ts
- ArtifactPage.tsx
- shared.test.ts
- DashboardPage.tsx
- schema.ts
- allowBuilds
- CliAuthPage.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- ref_vitest
- agentView.ts
- pokki
- exportDocx.ts
- og.ts
- src/index.ts
- Button
- src/index.ts
- HomePage.tsx
- worker/index.ts
- search-api.test.ts
- SlidesData
- App.tsx
- routes/api.ts
- worker.test.ts
- outline.test.ts
- sheet.tsx
- Pokki
- sourceLoc.ts
- progress.tsx
- DocStudio.tsx
- do-asks.test.ts
- runtime.ts
- address.ts
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- DiagramNode
- asks-api.test.ts
- FormResponse
- PeerPresence

## God Nodes (most connected - your core abstractions)
1. `Button()` - 74 edges
2. `react` - 57 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 46 edges
5. `FormStudio()` - 42 edges
6. `Badge()` - 40 edges
7. `ArtifactPage()` - 40 edges
8. `ArtifactDO` - 39 edges
9. `lucide-react` - 38 edges
10. `DashboardStudio()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `AskPanelProps` --references--> `AskMessage`  [EXTRACTED]
  apps/web/src/components/AskPanel.tsx → packages/shared/src/types.ts
- `TopBarProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (65 total, 12 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.21
Nodes (16): AuthContext, createCliToken(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+8 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (76): RFC-6901, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema, ArtifactSummarySchema (+68 more)

### Community 2 - "web/package.json"
Cohesion: 0.05
Nodes (51): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1 (+43 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.10
Nodes (26): VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), AuthMeResponse, clearFormResponses(), createArtifact(), createCanvasSubArtifact() (+18 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.16
Nodes (7): AskPanelProps, ArtifactDO, sha256Hex(), ArtifactData, AskMessage, defaultArtifactData(), parseArtifactData()

### Community 6 - "cli.ts"
Cohesion: 0.13
Nodes (35): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+27 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.14
Nodes (15): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+7 more)

### Community 8 - "ArtifactDO.ts"
Cohesion: 0.06
Nodes (31): PEER_COLORS, pickColor(), AppDataSchema, AppUpsertFileRequestSchema, AskRole, AskSettingsRequestSchema, BoardDataSchema, BoardMoveCardRequestSchema (+23 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "ArtifactNode.tsx"
Cohesion: 0.16
Nodes (20): TopBarProps, getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS (+12 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "commentIdentity.ts"
Cohesion: 0.29
Nodes (6): ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.22
Nodes (15): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), COLLECTION_ADDRESS, Container, duplicateId() (+7 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.16
Nodes (23): formatAnchorLabel(), formatTimecodeShort(), listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage() (+15 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.20
Nodes (9): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, PlanTierSchema, SheetDataSchema (+1 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.12
Nodes (26): DotIconKind, DotMeter(), P, PATTERNS, PokkiLogo(), PokkiWordmark(), CodeChip(), daysLeft() (+18 more)

### Community 24 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (19): DotIcon(), Provider, ProviderButtons(), PROVIDERS, initials(), ThemeToggle(), Alert(), AlertDescription() (+11 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 32 - "agentView.ts"
Cohesion: 0.10
Nodes (31): agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS, fence() (+23 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 36 - "og.ts"
Cohesion: 0.22
Nodes (8): app, agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS, apiRouter

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (33): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+25 more)

### Community 38 - "Button"
Cohesion: 0.05
Nodes (138): AccessSection(), AskPanel(), CommentsDrawer(), hasAnchor(), ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar() (+130 more)

### Community 39 - "src/index.ts"
Cohesion: 0.25
Nodes (7): renderAgentBody(), describeChanges(), lineDiff(), BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE

### Community 40 - "HomePage.tsx"
Cohesion: 0.23
Nodes (15): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+7 more)

### Community 41 - "worker/index.ts"
Cohesion: 0.13
Nodes (17): getUserUsage(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests() (+9 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.14
Nodes (8): DELETED, FOREIGN, GATED, GRANDCHILD, GRANTED, OPEN, ROOT, USERS

### Community 43 - "SlidesData"
Cohesion: 0.47
Nodes (5): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesStudioProps, SlidesData

### Community 44 - "App.tsx"
Cohesion: 0.23
Nodes (6): App(), getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setStoredTheme(), upsertRecentArtifact()

### Community 45 - "routes/api.ts"
Cohesion: 0.13
Nodes (33): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate(), askHeaders() (+25 more)

### Community 47 - "worker.test.ts"
Cohesion: 0.16
Nodes (18): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+10 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 50 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.27
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 53 - "DocStudio.tsx"
Cohesion: 0.11
Nodes (20): @tiptap/extension-image@^3.35.2, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/extension-task-list@^3.35.2, @tiptap/markdown@^3.35.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, @tiptap/starter-kit@^3.35.2 (+12 more)

### Community 55 - "runtime.ts"
Cohesion: 0.29
Nodes (6): KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES, serializeKvValue(), validateKvKey()

### Community 56 - "address.ts"
Cohesion: 0.47
Nodes (4): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix()

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.17
Nodes (5): Conflict, ALL_MIGRATIONS, fakeSql(), makeDO(), WRITE_TOKEN

### Community 63 - "FormResponse"
Cohesion: 0.29
Nodes (6): FormStudioProps, AgentViewInput, fixtures, tiptap, FormData, FormResponse

### Community 66 - "PeerPresence"
Cohesion: 0.13
Nodes (21): CommentsDrawerProps, AppStudioProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, DiagramStudioProps, MediaStudioProps (+13 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 443 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `Pokki`, `og.ts`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02564102564102564 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `popover.tsx`, `web/package.json`, `src/index.ts`, `SlidesStudio.tsx`, `HomePage.tsx`, `App.tsx`, `ArtifactNode.tsx`, `context-menu.tsx`, `sheet.tsx`, `progress.tsx`, `ArtifactPage.tsx`, `DocStudio.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05279034690799397 - nodes in this community are weakly interconnected._
- **Why does `ArtifactType` connect `ArtifactNode.tsx` to `agentView.ts`, `src/types.ts`, `lib/api.ts`, `Button`, `SlidesStudio.tsx`, `ArtifactDO.ts`, `worker/index.ts`, `cli.ts`, `src/index.ts`, `App.tsx`, `routes/api.ts`, `DashboardPage.tsx`, `FormResponse`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `lib/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10317460317460317 - nodes in this community are weakly interconnected._