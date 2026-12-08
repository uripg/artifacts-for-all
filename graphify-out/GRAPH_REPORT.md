# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 192 files · ~144,872 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1521 nodes · 4399 edges · 84 communities (65 shown, 19 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `94a3d5d0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- plans.ts
- src/types.ts
- dependencies
- lib/api.ts
- compilerOptions
- ArtifactDO
- cli.ts
- agentView.ts
- Pokki
- bench-tokens.mjs
- devDependencies
- lib/auth.ts
- components.json
- address.ts
- shared/package.json
- cli/package.json
- ArtifactDO.ts
- Badge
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
- exceljs
- CanvasStudio.tsx
- pokki
- App.tsx
- CommentAnchor
- src/index.ts
- react
- remark-gfm
- caps.test.ts
- ArtifactType
- search-api.test.ts
- do-asks.test.ts
- catalog.test.ts
- resolveAccess
- exportDocx.ts
- schema.ts
- outline.test.ts
- og.ts
- web/package.json
- sourceLoc.ts
- liveData.ts
- fence
- worker.test.ts
- authClient.ts
- applyInPlaceEdit
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- sandbox.ts
- AppStudio.tsx
- ArtifactNode.tsx
- TopBar.tsx
- asks-api.test.ts
- HomePage.tsx
- ArtifactComment
- src/index.ts
- context-menu.tsx
- placeComments
- progress.tsx
- Pokki plugin for Claude Code
- exportPptx.ts
- rateLimit.ts
- channel.ts
- agent-view-cache.test.ts
- forwardableKey
- @fontsource/space-mono@^5.3.1
- parse5
- react-dom
- react-markdown
- @tiptap/extension-placeholder
- DiagramNode

## God Nodes (most connected - your core abstractions)
1. `Button()` - 77 edges
2. `react` - 62 edges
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
- `WsAttachment` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/worker/do/ArtifactDO.ts → packages/shared/src/types.ts
- `sandboxKey()` --calls--> `forwardableKey()`  [EXTRACTED]
  apps/web/src/lib/keyBridge.ts → packages/shared/src/keyBridge.ts
- `AuthMeResponse` --references--> `AccountUsage`  [EXTRACTED]
  apps/web/src/lib/api.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts

## Import Cycles
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`

## Communities (84 total, 19 thin omitted)

### Community 0 - "plans.ts"
Cohesion: 0.13
Nodes (22): AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS, aiAccountFor(), aiCreditsUsed(), aiPeriod(), chargeAiCredit(), refundAiCredit() (+14 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (75): RFC-6901, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema, ArtifactSummarySchema (+67 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, cn@^0.5.2, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, @polar-sh/sdk@^1.5.0, react@^19.1.0 (+21 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.09
Nodes (34): timeAgo(), accessFetch(), addGrant(), authHeaders(), AuthMeResponse, clearFormResponses(), createArtifact(), createCanvasSubArtifact() (+26 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.14
Nodes (10): AskPanelProps, ArtifactDO, deriveSummary(), renderAgentBody(), describeChanges(), lineDiff(), ArtifactData, AskMessage (+2 more)

### Community 6 - "cli.ts"
Cohesion: 0.13
Nodes (33): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+25 more)

### Community 7 - "agentView.ts"
Cohesion: 0.10
Nodes (20): anchorLabel(), commentLines(), EDIT_HINTS, flat(), mdCell(), mdTable(), mediaRef(), oneLine() (+12 more)

### Community 8 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.08
Nodes (25): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0 (+17 more)

### Community 11 - "lib/auth.ts"
Cohesion: 0.11
Nodes (17): createCliToken(), getUserUsage(), getWorkspaceUsage(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL, UserRow, workspaceLimits() (+9 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "address.ts"
Cohesion: 0.47
Nodes (4): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix()

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.05
Nodes (38): PEER_COLORS, pickColor(), WsAttachment, NO_UPGRADE_HEADER, KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES (+30 more)

### Community 17 - "Badge"
Cohesion: 0.16
Nodes (23): AskPanel(), CommentsDrawer(), formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge(), badgeVariants, CardContent() (+15 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.16
Nodes (19): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), COLLECTION_ADDRESS (+11 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.15
Nodes (23): VersionDrawerProps, listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage(), ArtifactPageProps (+15 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.15
Nodes (12): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+4 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.14
Nodes (24): DotIconKind, DotMeter(), P, PATTERNS, PokkiLogo(), PokkiWordmark(), CodeChip(), daysLeft() (+16 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.18
Nodes (22): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardDescription(), CardHeader(), CardTitle(), Checkbox() (+14 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (18): DotIcon(), Provider, ProviderButtons(), PROVIDERS, initials(), Alert(), AlertDescription(), alertVariants (+10 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.12
Nodes (37): Button(), buttonVariants, Textarea(), uploadAsset(), resolveClientSandboxOrigin(), editSource(), InPlaceMessage, Picked (+29 more)

### Community 35 - "App.tsx"
Cohesion: 0.16
Nodes (8): App(), KeyMessage, sandboxKey(), useSandboxKeyBridge(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 36 - "CommentAnchor"
Cohesion: 0.31
Nodes (11): AppStudioProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, DiagramStudioProps, FormStudioProps, ReviewStudioProps (+3 more)

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "react"
Cohesion: 0.11
Nodes (12): class-variance-authority@^0.7.1, FieldSeparator(), fieldVariants, Label(), Switch(), ToggleGroupContext, Toggle(), toggleVariants (+4 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 41 - "ArtifactType"
Cohesion: 0.22
Nodes (9): TopBarProps, WorkspacePokki, KIND_MAP, KindInfo, KINDS, RecentArtifactItem, ArtifactNodeData, ArtifactTypeMeta (+1 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 45 - "resolveAccess"
Cohesion: 0.13
Nodes (32): app, handleWs(), resolveAccess(), resolveAuthUserCached(), roleAllows(), accessGate(), apiRouter, askHeaders() (+24 more)

### Community 46 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 47 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "og.ts"
Cohesion: 0.28
Nodes (6): agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS

### Community 50 - "web/package.json"
Cohesion: 0.09
Nodes (21): @afa/shared@workspace:*, pptxgenjs@^4.0.1, @tiptap/extension-image@^3.35.2, @tiptap/extension-task-list@^3.35.2, @tiptap/markdown@^3.35.2, tw-animate-css@^1.4.0, @univerjs/presets@^1.6.3, yjs@^13.6.24 (+13 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "liveData.ts"
Cohesion: 0.23
Nodes (11): aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError, LiveSecret (+3 more)

### Community 53 - "fence"
Cohesion: 0.22
Nodes (10): csv(), fence(), miniDiff(), renderApp(), renderCanvas(), renderCanvasNode(), renderDashboard(), renderReview() (+2 more)

### Community 54 - "worker.test.ts"
Cohesion: 0.09
Nodes (26): AccessRole, authCache, GrantRole, isGrantRole(), normalizeEmail(), PokkiAccess, RANK, renderSig() (+18 more)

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
Nodes (5): ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN

### Community 60 - "sandbox.ts"
Cohesion: 0.20
Nodes (7): isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), buildAppHtml(), safeInlineScript(), safeInlineStyle(), sandboxRouter

### Community 61 - "AppStudio.tsx"
Cohesion: 0.12
Nodes (60): AccessSection(), ContextMenu(), ContextMenuEntry, ContextMenuProps, MenuKeys(), SelectionActionBar(), SelectionActionBarProps, SelectionActionButton() (+52 more)

### Community 62 - "ArtifactNode.tsx"
Cohesion: 0.19
Nodes (17): getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview(), renderCanvasPortalPreview() (+9 more)

### Community 63 - "TopBar.tsx"
Cohesion: 0.12
Nodes (19): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+11 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.19
Nodes (19): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), ThemeToggle(), useCopy(), createBillingCheckout() (+11 more)

### Community 66 - "ArtifactComment"
Cohesion: 0.22
Nodes (8): CommentsDrawerProps, MediaStudioProps, AgentViewInput, fixtures, tiptap, ArtifactComment, FormResponse, MediaData

### Community 68 - "src/index.ts"
Cohesion: 0.15
Nodes (24): applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth(), planOfProduct(), syncUserPokkiRetention(), CatalogUnavailableError, getCatalog(), memo (+16 more)

### Community 69 - "context-menu.tsx"
Cohesion: 0.06
Nodes (15): @tanstack/react-hotkeys@^0.33.0, ContextMenuContent(), OverlayScope(), PopoverContent(), SheetContent(), SheetOverlay(), AppHotkeyId, appHotkeys (+7 more)

### Community 70 - "placeComments"
Cohesion: 0.38
Nodes (7): agentViewSection(), anchorAddress(), blockEnd(), fenceEnds(), findAddress(), placeComments(), searchSections()

### Community 71 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 72 - "Pokki plugin for Claude Code"
Cohesion: 0.50
Nodes (3): Channel (two-way, research preview), Monitor (listening), Pokki plugin for Claude Code

### Community 73 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 74 - "rateLimit.ts"
Cohesion: 0.40
Nodes (5): Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests(), hono

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 506 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `HomePage.tsx`, `dependencies`, `App.tsx`, `CanvasStudio.tsx`, `context-menu.tsx`, `lib/api.ts`, `progress.tsx`, `src/index.ts`, `Badge`, `web/package.json`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `AppStudio.tsx`, `ArtifactNode.tsx`, `TopBar.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `plans.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12666666666666668 - nodes in this community are weakly interconnected._
- **Why does `ArtifactType` connect `ArtifactType` to `CanvasStudio.tsx`, `ArtifactComment`, `App.tsx`, `lib/api.ts`, `ArtifactDO`, `cli.ts`, `agentView.ts`, `src/types.ts`, `resolveAccess`, `ArtifactDO.ts`, `shared.test.ts`, `DashboardPage.tsx`, `sandbox.ts`, `ArtifactNode.tsx`, `TopBar.tsx`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.025974025974025976 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `Pokki`, `resolveAccess`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._