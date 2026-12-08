# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 181 files · ~142,044 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1595 nodes · 4232 edges · 82 communities (60 shown, 22 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0df02bed`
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
- Badge
- bench-tokens.mjs
- devDependencies
- lib/auth.ts
- components.json
- address.ts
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
- App.tsx
- CommentAnchor
- src/index.ts
- react
- commentLines
- caps.test.ts
- renderAgentBody
- search-api.test.ts
- do-asks.test.ts
- catalog.test.ts
- routes/api.ts
- RemotePresenceExtension.ts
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
- exportDocx.ts
- BoardStudio.tsx
- ArtifactNode.tsx
- TopBar.tsx
- asks-api.test.ts
- HomePage.tsx
- worker/__tests__/patch-range.test.ts
- src/index.ts
- web/package.json
- @fontsource-variable/space-grotesk@^5.3.1
- @polar-sh/sdk
- exportPptx.ts
- react-dom
- react-markdown
- agent-view-cache.test.ts
- shadcn@^4.24.1
- zod@^3.25.0
- ArtifactView
- AskMessage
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

## Communities (82 total, 22 thin omitted)

### Community 0 - "plans.ts"
Cohesion: 0.16
Nodes (15): catalogFromProducts(), CatalogPlan, count, freePlan(), MetaSchema, PlanCatalog, planFor(), PlanLimits (+7 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (112): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+104 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, lucide-react@^0.487.0, parse5@^8.1.1 (+21 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.13
Nodes (18): timeAgo(), createArtifact(), listAsks(), listVersions(), listWorkspaceMembers(), listWorkspacePokkis(), PokkiAccessSettings, postAsk() (+10 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (15): ArtifactDO, sha256Hex(), timingSafeEqualHex(), aesKey(), b64(), Cell, cell(), fetchLiveRows() (+7 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "agentView.ts"
Cohesion: 0.10
Nodes (29): agentViewSection(), anchorAddress(), blockEnd(), csv(), EDIT_HINTS, fence(), fenceEnds(), findAddress() (+21 more)

### Community 8 - "Badge"
Cohesion: 0.16
Nodes (21): AskPanel(), CommentsDrawer(), formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Card(), CardContent(), ScrollArea() (+13 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.12
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "lib/auth.ts"
Cohesion: 0.11
Nodes (14): aiCreditsUsed(), AuthContext, createCliToken(), getUserUsage(), getWorkspaceUsage(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL (+6 more)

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
Cohesion: 0.03
Nodes (15): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+7 more)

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
Cohesion: 0.14
Nodes (23): listFormResponses(), updateArtifact(), setRenderToken(), tokens, withRenderToken(), setEditSecretForArtifact(), upsertRecentArtifact(), AppStudio (+15 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.10
Nodes (14): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+6 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.12
Nodes (26): DotIconKind, DotMeter(), P, PATTERNS, PokkiLogo(), daysLeft(), initials(), DropdownMenuLabel() (+18 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.14
Nodes (30): ShareModal(), ShareModalProps, AlertTitle(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), Dialog() (+22 more)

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

### Community 32 - "ArtifactType"
Cohesion: 0.33
Nodes (6): TopBarProps, ArtifactNodeData, ArtifactTypeMeta, AgentViewInput, ArtifactType, FormResponse

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.09
Nodes (37): Badge(), badgeVariants, Button(), buttonVariants, Textarea(), resolveClientSandboxOrigin(), editSource(), InPlaceMessage (+29 more)

### Community 35 - "App.tsx"
Cohesion: 0.27
Nodes (4): App(), getStoredTheme(), RecentArtifactItem, setStoredTheme()

### Community 36 - "CommentAnchor"
Cohesion: 0.14
Nodes (20): CommentsDrawerProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DiagramStudioProps, DocStudioProps, FormStudioProps, MediaStudioProps (+12 more)

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (34): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+26 more)

### Community 38 - "react"
Cohesion: 0.10
Nodes (9): FieldSeparator(), fieldVariants, Label(), ToggleGroupContext, toggleVariants, class-variance-authority, cn, react (+1 more)

### Community 39 - "commentLines"
Cohesion: 0.28
Nodes (8): agentViewHeader(), anchorLabel(), cardSummary(), commentLines(), deriveSummary(), flat(), oneLine(), toAgentMarkdown()

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 41 - "renderAgentBody"
Cohesion: 0.53
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.06
Nodes (32): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), rateLimit(), tooManyRequests() (+24 more)

### Community 46 - "RemotePresenceExtension.ts"
Cohesion: 0.29
Nodes (6): @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, RemotePresenceExtension, remotePresenceKey, @tiptap/pm, @tiptap/react

### Community 47 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "worker/index.ts"
Cohesion: 0.10
Nodes (16): app, agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS, isLocalHost() (+8 more)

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
Cohesion: 0.12
Nodes (18): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+10 more)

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
Cohesion: 0.10
Nodes (7): Conflict, ALL_MIGRATIONS, fakeD1(), fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN

### Community 60 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 61 - "BoardStudio.tsx"
Cohesion: 0.10
Nodes (59): AccessSection(), ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps (+51 more)

### Community 62 - "ArtifactNode.tsx"
Cohesion: 0.20
Nodes (17): DotIcon(), getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 63 - "TopBar.tsx"
Cohesion: 0.14
Nodes (18): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+10 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.19
Nodes (19): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+11 more)

### Community 68 - "src/index.ts"
Cohesion: 0.09
Nodes (32): hono@^4.7.4, AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS, aiAccountFor(), aiPeriod(), chargeAiCredit(), refundAiCredit() (+24 more)

### Community 69 - "web/package.json"
Cohesion: 0.09
Nodes (21): @fontsource-variable/doto@^5.3.1, pptxgenjs@^4.0.1, @tiptap/extension-task-list@^3.35.2, @tiptap/starter-kit@^3.35.2, tw-animate-css@^1.4.0, @ui-sdk/core@0.1.0-beta.24, @univerjs/preset-sheets-core@^1.6.3, yjs@^13.6.24 (+13 more)

### Community 73 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 597 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `HomePage.tsx`, `dependencies`, `App.tsx`, `CanvasStudio.tsx`, `web/package.json`, `lib/api.ts`, `src/index.ts`, `Badge`, `context-menu.tsx`, `progress.tsx`, `sheet.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `TopBar.tsx`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017699115044247787 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`, `Pokki`, `src/index.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `HomePage.tsx`, `dependencies`, `CanvasStudio.tsx`, `web/package.json`, `Badge`, `context-menu.tsx`, `progress.tsx`, `sheet.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `TopBar.tsx`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `lib/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1282051282051282 - nodes in this community are weakly interconnected._