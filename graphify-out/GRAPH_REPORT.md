# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 188 files · ~143,975 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1505 nodes · 4368 edges · 78 communities (58 shown, 20 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `810225ed`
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
- context-menu.tsx
- bench-scale.mjs
- package.json
- src/utils.ts
- ArtifactPage.tsx
- shared.test.ts
- DashboardPage.tsx
- TopBar.tsx
- allowBuilds
- CliAuthPage.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- ref_vitest
- exceljs
- HtmlNode.tsx
- pokki
- App.tsx
- CommentAnchor
- src/index.ts
- @fontsource-variable/space-grotesk@^5.3.1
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
- worker/index.ts
- web/package.json
- sourceLoc.ts
- liveData.ts
- sheet.tsx
- access.ts
- authClient.ts
- applyInPlaceEdit
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- sandbox.ts
- CanvasStudio.tsx
- ArtifactNode.tsx
- TopBar.tsx
- asks-api.test.ts
- HomePage.tsx
- @tiptap/extension-task-list
- src/index.ts
- OverlayScope
- Pokki plugin for Claude Code
- exportPptx.ts
- channel.ts
- agent-view-cache.test.ts
- pptxgenjs
- react-markdown
- @tiptap/extension-placeholder
- DiagramNode

## God Nodes (most connected - your core abstractions)
1. `Button()` - 77 edges
2. `react` - 61 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 50 edges
5. `FormStudio()` - 42 edges
6. `Badge()` - 40 edges
7. `ArtifactPage()` - 40 edges
8. `lucide-react` - 39 edges
9. `ArtifactDO` - 39 edges
10. `DashboardStudio()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `JumpAnchorTarget` --references--> `CommentAnchor`  [EXTRACTED]
  apps/web/src/studios/canvas/CanvasStudio.tsx → packages/shared/src/types.ts
- `AskPanelProps` --references--> `AskMessage`  [EXTRACTED]
  apps/web/src/components/AskPanel.tsx → packages/shared/src/types.ts
- `TopBarProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts

## Import Cycles
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`

## Communities (78 total, 20 thin omitted)

### Community 0 - "plans.ts"
Cohesion: 0.12
Nodes (21): AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS, aiAccountFor(), aiCreditsUsed(), aiPeriod(), chargeAiCredit(), refundAiCredit() (+13 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (77): RFC-6901, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNode, ArtifactCanvasNodeSchema, ArtifactDataSchema (+69 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, hono@^4.7.4, lucide-react@^0.487.0, parse5@^8.1.1, react@^19.1.0 (+20 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.13
Nodes (27): DotIcon(), timeAgo(), authHeaders(), AuthMeResponse, clearFormResponses(), createCanvasSubArtifact(), getCanvasSubSecrets(), listWorkspaceMembers() (+19 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.15
Nodes (9): AskPanelProps, ArtifactDO, timingSafeEqualHex(), deriveSummary(), renderAgentBody(), ArtifactData, AskMessage, defaultArtifactData() (+1 more)

### Community 6 - "cli.ts"
Cohesion: 0.13
Nodes (34): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+26 more)

### Community 7 - "agentView.ts"
Cohesion: 0.09
Nodes (33): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS (+25 more)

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
Cohesion: 0.12
Nodes (14): createCliToken(), getUserUsage(), getWorkspaceUsage(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL, UserRow, workspaceLimits() (+6 more)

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
Nodes (38): PEER_COLORS, pickColor(), KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES, serializeKvValue(), validateKvKey() (+30 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.16
Nodes (18): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), COLLECTION_ADDRESS (+10 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.14
Nodes (24): formatAnchorLabel(), formatTimecodeShort(), listFormResponses(), updateArtifact(), setRenderToken(), tokens, withRenderToken(), AppStudio (+16 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.15
Nodes (12): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+4 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.16
Nodes (23): DotMeter(), PokkiLogo(), daysLeft(), DropdownMenuLabel(), createArtifact(), createWorkspace(), deletePokki(), listCliTokens() (+15 more)

### Community 24 - "TopBar.tsx"
Cohesion: 0.27
Nodes (8): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), Tooltip(), TooltipContent(), TooltipTrigger()

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (20): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle(), Alert() (+12 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 33 - "HtmlNode.tsx"
Cohesion: 0.29
Nodes (12): editSource(), InPlaceMessage, Picked, pickedAnchor(), useEditInPlace(), usePicker(), hashString(), HtmlNode() (+4 more)

### Community 35 - "App.tsx"
Cohesion: 0.33
Nodes (4): App(), getStoredTheme(), RecentArtifactItem, setStoredTheme()

### Community 36 - "CommentAnchor"
Cohesion: 0.10
Nodes (28): CommentsDrawerProps, AppStudioProps, BoardStudioProps, CanvasStudioProps, DashboardStudioProps, DiagramStudioProps, DocStudioProps, FormStudioProps (+20 more)

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (33): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+25 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 41 - "ArtifactType"
Cohesion: 0.15
Nodes (11): DotIconKind, P, PATTERNS, TopBarProps, WorkspacePokki, KIND_MAP, KindInfo, KINDS (+3 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 45 - "resolveAccess"
Cohesion: 0.13
Nodes (34): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), accessGate(), askHeaders() (+26 more)

### Community 46 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 47 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "worker/index.ts"
Cohesion: 0.11
Nodes (20): app, NO_UPGRADE_HEADER, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+12 more)

### Community 50 - "web/package.json"
Cohesion: 0.09
Nodes (21): @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, @polar-sh/sdk@^1.5.0, @tiptap/extension-image@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/markdown@^3.35.2, @tiptap/pm@^3.35.2, @ui-sdk/core@0.1.0-beta.24 (+13 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "liveData.ts"
Cohesion: 0.22
Nodes (12): aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError, LiveSecret (+4 more)

### Community 54 - "access.ts"
Cohesion: 0.14
Nodes (12): AccessRole, authCache, GrantRole, normalizeEmail(), PokkiAccess, RANK, renderSig(), signRenderToken() (+4 more)

### Community 55 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.17
Nodes (8): retitle(), describeChanges(), lineDiff(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.12
Nodes (5): ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN

### Community 60 - "sandbox.ts"
Cohesion: 0.21
Nodes (9): Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests(), buildAppHtml(), safeInlineScript(), safeInlineStyle(), sandboxRouter (+1 more)

### Community 61 - "CanvasStudio.tsx"
Cohesion: 0.05
Nodes (138): AccessSection(), AskPanel(), CommentsDrawer(), hasAnchor(), ContextMenu(), ContextMenuEntry, ContextMenuProps, MenuKeys() (+130 more)

### Community 62 - "ArtifactNode.tsx"
Cohesion: 0.18
Nodes (18): VersionDrawerProps, getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview() (+10 more)

### Community 63 - "TopBar.tsx"
Cohesion: 0.16
Nodes (16): DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem(), DropdownMenuSeparator(), DropdownMenuTrigger(), Toggle(), uploadAsset() (+8 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.19
Nodes (19): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+11 more)

### Community 68 - "src/index.ts"
Cohesion: 0.16
Nodes (25): applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth(), planOfProduct(), syncUserPokkiRetention(), CatalogUnavailableError, getCatalog(), memo (+17 more)

### Community 69 - "OverlayScope"
Cohesion: 0.11
Nodes (14): react-dom@^19.1.0, @tanstack/react-hotkeys@^0.33.0, OverlayScope(), PopoverContent(), AppHotkeyId, appHotkeys, ariaKeys(), definitions (+6 more)

### Community 72 - "Pokki plugin for Claude Code"
Cohesion: 0.50
Nodes (3): Channel (two-way, research preview), Monitor (listening), Pokki plugin for Claude Code

### Community 73 - "exportPptx.ts"
Cohesion: 0.47
Nodes (5): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesStudioProps, SlidesData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 497 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `CanvasStudio.tsx` to `HomePage.tsx`, `dependencies`, `App.tsx`, `HtmlNode.tsx`, `OverlayScope`, `lib/api.ts`, `src/index.ts`, `context-menu.tsx`, `web/package.json`, `sheet.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `TopBar.tsx`, `CliAuthPage.tsx`, `ArtifactNode.tsx`, `TopBar.tsx`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `plans.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12333333333333334 - nodes in this community are weakly interconnected._
- **Why does `ArtifactType` connect `ArtifactType` to `src/types.ts`, `App.tsx`, `lib/api.ts`, `CommentAnchor`, `cli.ts`, `agentView.ts`, `resolveAccess`, `ArtifactDO.ts`, `shared.test.ts`, `DashboardPage.tsx`, `TopBar.tsx`, `applyInPlaceEdit`, `sandbox.ts`, `CanvasStudio.tsx`, `ArtifactNode.tsx`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02564102564102564 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`, `Pokki`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._