# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 200 files · ~153,867 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1693 nodes · 4529 edges · 80 communities (63 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cdb649af`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- @fontsource-variable/doto@^5.3.1
- src/types.ts
- dependencies
- DiagramStudio.tsx
- compilerOptions
- ArtifactDO
- cli.ts
- agentView.ts
- Pokki
- bench-tokens.mjs
- devDependencies
- access.ts
- components.json
- address.ts
- shared/package.json
- cli/package.json
- WorkspaceView.tsx
- CanvasStudio.tsx
- bench-scale.mjs
- package.json
- src/utils.ts
- ArtifactPage.tsx
- shared.test.ts
- lib/api.ts
- FormStudio.tsx
- allowBuilds
- CliAuthPage.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- ref_vitest
- routes/api.ts
- Button
- pokki
- App.tsx
- progress.tsx
- src/index.ts
- history.ts
- worker.test.ts
- caps.test.ts
- parse5
- search-api.test.ts
- remark-gfm
- sha256Hex
- routes/api.ts
- exportDocx.ts
- schema.ts
- outline.test.ts
- Badge
- web/package.json
- sourceLoc.ts
- shadcn@^4.24.1
- agent-view-cache.test.ts
- lib/keyBridge.ts
- authClient.ts
- applyInPlaceEdit
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- worker/index.ts
- BoardStudio.tsx
- ArtifactNode.tsx
- DocStudio.tsx
- @tiptap/markdown
- HomePage.tsx
- lib/auth.ts
- context-menu.tsx
- AskMessage
- catalog.test.ts
- Pokki plugin for Claude Code
- exportPptx.ts
- CommentAnchor
- channel.ts
- pptxgenjs
- renderAgentBody
- do-asks.test.ts
- react-markdown
- DiagramNode

## God Nodes (most connected - your core abstractions)
1. `Button()` - 80 edges
2. `react` - 66 edges
3. `cn` - 52 edges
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
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `SheetStudioProps` --references--> `CommentAnchor`  [EXTRACTED]
  apps/web/src/studios/sheet/SheetStudio.tsx → packages/shared/src/types.ts
- `SheetStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/sheet/SheetStudio.tsx → packages/shared/src/types.ts

## Import Cycles
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`

## Communities (80 total, 17 thin omitted)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (112): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+104 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0 (+22 more)

### Community 3 - "DiagramStudio.tsx"
Cohesion: 0.18
Nodes (25): AccessSection(), SelectionActionButton(), SelectContent(), SelectGroup(), SelectItem(), SelectTrigger(), SelectValue(), Switch() (+17 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (12): ArtifactDO, aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError (+4 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "agentView.ts"
Cohesion: 0.09
Nodes (35): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines(), csv() (+27 more)

### Community 8 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.08
Nodes (25): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0 (+17 more)

### Community 11 - "access.ts"
Cohesion: 0.14
Nodes (4): isGrantRole(), workspaceRole(), USERS, USERS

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

### Community 16 - "WorkspaceView.tsx"
Cohesion: 0.19
Nodes (15): DotIcon(), DotIconKind, P, PATTERNS, timeAgo(), listWorkspaceMembers(), listWorkspacePokkis(), removeWorkspaceMember() (+7 more)

### Community 17 - "CanvasStudio.tsx"
Cohesion: 0.07
Nodes (42): KeyHint(), askAi(), kvRequest(), ClipKind, freshCopies(), Item, POKKI_CLIP_TYPE, readClip() (+34 more)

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
Cohesion: 0.14
Nodes (24): applyArtifactOps(), listFormResponses(), updateArtifact(), useUndoHistory(), setRenderToken(), setEditSecretForArtifact(), upsertRecentArtifact(), AppStudio (+16 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.13
Nodes (14): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+6 more)

### Community 23 - "lib/api.ts"
Cohesion: 0.08
Nodes (33): DotMeter(), PokkiLogo(), daysLeft(), initials(), useCopy(), DropdownMenuLabel(), authHeaders(), clearFormResponses() (+25 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.16
Nodes (37): SelectionActionBar(), ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader() (+29 more)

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

### Community 31 - "ref_vitest"
Cohesion: 0.10
Nodes (3): GRANTS, USERS, Conflict

### Community 32 - "routes/api.ts"
Cohesion: 0.06
Nodes (37): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS (+29 more)

### Community 33 - "Button"
Cohesion: 0.24
Nodes (10): Button(), buttonVariants, ImageNode(), ImageNodeData, PageFrameData, PageFrameNode(), VideoNode(), VideoNodeData (+2 more)

### Community 35 - "App.tsx"
Cohesion: 0.33
Nodes (4): App(), getStoredTheme(), RecentArtifactItem, setStoredTheme()

### Community 36 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "history.ts"
Cohesion: 0.18
Nodes (10): Change, Collections, diffStep(), Entity, esc(), mergeSteps(), sameJson(), Step (+2 more)

### Community 39 - "worker.test.ts"
Cohesion: 0.12
Nodes (23): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+15 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 44 - "sha256Hex"
Cohesion: 0.32
Nodes (8): createCliToken(), mapUserRow(), resolveAuthUser(), randomToken(), sha256Hex(), countTreeChildren(), createCanvasSubArtifact(), resolveOwnerForQuota()

### Community 45 - "routes/api.ts"
Cohesion: 0.03
Nodes (15): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+7 more)

### Community 46 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 47 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "Badge"
Cohesion: 0.08
Nodes (37): AskPanel(), CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge(), badgeVariants (+29 more)

### Community 50 - "web/package.json"
Cohesion: 0.09
Nodes (21): @afa/shared@workspace:*, @tiptap/extension-image@^3.35.2, @tiptap/extension-placeholder@^3.35.2, @tiptap/extension-table@^3.35.2, @ui-sdk/core@0.1.0-beta.24, @univerjs/preset-sheets-core@^1.6.3, @univerjs/presets@^1.6.3, yjs@^13.6.24 (+13 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 54 - "lib/keyBridge.ts"
Cohesion: 0.25
Nodes (4): KeyMessage, sandboxKey(), useSandboxKeyBridge(), forwardableKey()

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
Nodes (6): ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN, app

### Community 60 - "worker/index.ts"
Cohesion: 0.10
Nodes (18): app, CatalogUnavailableError, isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit() (+10 more)

### Community 61 - "BoardStudio.tsx"
Cohesion: 0.10
Nodes (27): ContextMenu(), ContextMenuEntry, ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps, editable(), SelectionCommands (+19 more)

### Community 62 - "ArtifactNode.tsx"
Cohesion: 0.13
Nodes (23): VersionDrawerProps, getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS (+15 more)

### Community 63 - "DocStudio.tsx"
Cohesion: 0.12
Nodes (18): ExportOption, TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent() (+10 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.17
Nodes (18): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), KIND_MAP, KindInfo, KINDS (+10 more)

### Community 68 - "lib/auth.ts"
Cohesion: 0.10
Nodes (41): AuthContext, getWorkspaceUsage(), TOP_LEVEL_SQL, UserRow, workspaceLimits(), applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+33 more)

### Community 69 - "context-menu.tsx"
Cohesion: 0.05
Nodes (34): bindingOf(), CheatSheetList(), CommandCenter(), groupOf(), Item, nameOf(), Palette(), ShortcutRow() (+26 more)

### Community 72 - "Pokki plugin for Claude Code"
Cohesion: 0.50
Nodes (3): Channel (two-way, research preview), Monitor (listening), Pokki plugin for Claude Code

### Community 73 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 74 - "CommentAnchor"
Cohesion: 0.16
Nodes (17): DashboardStudioProps, DiagramStudioProps, DocStudioProps, FormStudioProps, MediaStudioProps, ReviewStudioProps, AgentViewInput, ArtifactComment (+9 more)

### Community 80 - "renderAgentBody"
Cohesion: 0.27
Nodes (7): renderAgentBody(), toAgentMarkdown(), describeChanges(), lineDiff(), fixtures, tiptap, parseArtifactData()

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 635 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Badge` to `dependencies`, `DiagramStudio.tsx`, `WorkspaceView.tsx`, `CanvasStudio.tsx`, `ArtifactPage.tsx`, `lib/api.ts`, `FormStudio.tsx`, `CliAuthPage.tsx`, `App.tsx`, `progress.tsx`, `src/index.ts`, `history.ts`, `web/package.json`, `lib/keyBridge.ts`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `DocStudio.tsx`, `HomePage.tsx`, `context-menu.tsx`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017699115044247787 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `Pokki`, `worker/index.ts`, `routes/api.ts`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Button` to `HomePage.tsx`, `dependencies`, `DiagramStudio.tsx`, `context-menu.tsx`, `src/index.ts`, `WorkspaceView.tsx`, `Badge`, `web/package.json`, `CanvasStudio.tsx`, `ArtifactPage.tsx`, `lib/api.ts`, `FormStudio.tsx`, `CliAuthPage.tsx`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `DocStudio.tsx`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._