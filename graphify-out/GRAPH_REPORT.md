# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 142 files · ~114,857 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1348 nodes · 3604 edges · 71 communities (54 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bf4c9732`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/index.ts
- src/types.ts
- dependencies
- lib/api.ts
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- rateLimit.ts
- ref_vitest
- devDependencies
- bench-tokens.mjs
- components.json
- Button
- shared/package.json
- cli/package.json
- ArtifactDO.ts
- ArtifactPage.tsx
- package.json
- src/utils.ts
- ArtifactNode.tsx
- shared.test.ts
- DashboardPage.tsx
- CliAuthPage.tsx
- allowBuilds
- HomePage.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- schema.ts
- agentView.ts
- pokki
- exportDocx.ts
- worker.test.ts
- SheetStudio.tsx
- AppStudio.tsx
- diff.ts
- react
- worker/index.ts
- DocStudio.tsx
- FormStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- App.tsx
- exportPptx.ts
- src/index.ts
- CommentsDrawer.tsx
- authClient.ts
- access.ts
- progress.tsx
- DiagramStudioProps
- dots.tsx
- sheet.tsx
- AccessSection.tsx
- exportExcel.ts
- ArtifactView
- doHarness.ts
- DiagramNode
- resolvePokkiId
- asks-api.test.ts
- agentView.test.ts
- do-asks.test.ts
- do-ops.test.ts
- do-base-version.test.ts
- pptxgenjs
- @ui-sdk/core@0.1.0-beta.24

## God Nodes (most connected - your core abstractions)
1. `Button()` - 74 edges
2. `react` - 57 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 46 edges
5. `FormStudio()` - 42 edges
6. `ArtifactPage()` - 40 edges
7. `Badge()` - 40 edges
8. `lucide-react` - 38 edges
9. `DashboardStudio()` - 37 edges
10. `ArtifactDO` - 34 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `importSpreadsheetFile()` --calls--> `rowColToA1()`  [EXTRACTED]
  apps/web/src/studios/sheet/exportExcel.ts → packages/shared/src/utils.ts
- `sheetDataToUniverWorkbook()` --calls--> `a1ToRowCol()`  [EXTRACTED]
  apps/web/src/studios/sheet/univerAdapter.ts → packages/shared/src/utils.ts

## Import Cycles
- None detected.

## Communities (71 total, 17 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.14
Nodes (23): AuthContext, createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance (+15 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (114): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+106 more)

### Community 2 - "dependencies"
Cohesion: 0.06
Nodes (34): dependencies, @afa/shared@workspace:*, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, lucide-react@^0.487.0 (+26 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.12
Nodes (12): authHeaders(), clearFormResponses(), createArtifact(), createCanvasSubArtifact(), getArtifact(), getCanvasSubSecrets(), PokkiAccessSettings, postComment() (+4 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (13): ArtifactDO, Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types (+5 more)

### Community 6 - "cli.ts"
Cohesion: 0.12
Nodes (30): apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes(), getConfigPath() (+22 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.14
Nodes (12): DotIcon(), TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent() (+4 more)

### Community 8 - "rateLimit.ts"
Cohesion: 0.40
Nodes (5): Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests(), publicWriteLimit()

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (30): @univerjs/presets@^1.6.3, devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0 (+22 more)

### Community 11 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "Button"
Cohesion: 0.12
Nodes (28): Button(), buttonVariants, Textarea(), tokens, withRenderToken(), CanvasInner(), CanvasStudio(), CanvasStudioProps (+20 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.05
Nodes (3): PEER_COLORS, pickColor(), WsAttachment

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.15
Nodes (22): formatAnchorLabel(), formatTimecodeShort(), ExportOption, listFormResponses(), setRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage() (+14 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.18
Nodes (18): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls(), COLLECTION_ADDRESS, Container (+10 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.11
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.14
Nodes (13): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+5 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.17
Nodes (21): DotMeter(), PokkiLogo(), daysLeft(), timeAgo(), DropdownMenuLabel(), DropdownMenuSeparator(), createBillingCheckout(), createBillingPortal() (+13 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (21): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle(), Alert() (+13 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "HomePage.tsx"
Cohesion: 0.21
Nodes (13): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), BillingToggle(), HeroBadge() (+5 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 32 - "agentView.ts"
Cohesion: 0.07
Nodes (41): agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv() (+33 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 36 - "worker.test.ts"
Cohesion: 0.10
Nodes (23): ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser, decodeBase64Bytes(), hmacSha256Base64() (+15 more)

### Community 37 - "SheetStudio.tsx"
Cohesion: 0.16
Nodes (15): applyWorkbookMode(), computeRangeViewportRect(), getMainGridCanvas(), getPeerSheetLocation(), isMutatingSheetCommand(), isSameSheet(), LocalSheetSelection, READ_ONLY_MUTATION_KEYWORDS (+7 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.11
Nodes (42): ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, DialogFooter() (+34 more)

### Community 39 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 40 - "react"
Cohesion: 0.10
Nodes (22): class-variance-authority@^0.7.1, AskPanel(), AskPanelProps, Badge(), badgeVariants, FieldSeparator(), fieldVariants, Label() (+14 more)

### Community 41 - "worker/index.ts"
Cohesion: 0.16
Nodes (16): hono@^4.7.4, app, isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), apiRouter, authRouter, billingRouter (+8 more)

### Community 42 - "DocStudio.tsx"
Cohesion: 0.09
Nodes (21): @tiptap/extension-image@^3.35.2, @tiptap/extension-placeholder@^3.35.2, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/extension-task-list@^3.35.2, @tiptap/markdown@^3.35.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2 (+13 more)

### Community 43 - "FormStudio.tsx"
Cohesion: 0.12
Nodes (33): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+25 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.07
Nodes (22): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate() (+14 more)

### Community 46 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 47 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 48 - "src/index.ts"
Cohesion: 0.21
Nodes (12): colLetterToIndex(), fromUniverStyle(), sheetDataToUniverWorkbook(), toUniverStyle(), UniverCell, UniverSheet, UniverStyle, univerWorkbookToSheetData() (+4 more)

### Community 49 - "CommentsDrawer.tsx"
Cohesion: 0.32
Nodes (8): CommentsDrawer(), CommentsDrawerProps, hasAnchor(), Input(), Tabs(), TabsList(), tabsListVariants, TabsTrigger()

### Community 50 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 51 - "access.ts"
Cohesion: 0.21
Nodes (11): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+3 more)

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 53 - "DiagramStudioProps"
Cohesion: 0.50
Nodes (4): DiagramStudioProps, CommentAnchor, DiagramData, PeerPresence

### Community 54 - "dots.tsx"
Cohesion: 0.20
Nodes (8): DotIconKind, P, PATTERNS, KIND_MAP, KindInfo, KINDS, RecentArtifactItem, ArtifactType

### Community 56 - "AccessSection.tsx"
Cohesion: 0.47
Nodes (7): AccessSection(), Switch(), accessFetch(), addGrant(), getAccess(), removeGrant(), setRequireSignIn()

### Community 57 - "exportExcel.ts"
Cohesion: 0.36
Nodes (8): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), SheetTab, a1ToRowCol()

### Community 59 - "doHarness.ts"
Cohesion: 0.25
Nodes (3): fakeSql(), makeDO(), WRITE_TOKEN

### Community 61 - "resolvePokkiId"
Cohesion: 0.32
Nodes (6): apiJson(), resolvePokkiId(), formatAddress(), parseAddress(), PokkiAddress, resolvePrefix()

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 516 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1354679802955665 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `dependencies`, `SlidesStudio.tsx`, `devDependencies`, `Button`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `HomePage.tsx`, `popover.tsx`, `SheetStudio.tsx`, `AppStudio.tsx`, `DocStudio.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `App.tsx`, `CommentsDrawer.tsx`, `progress.tsx`, `sheet.tsx`, `AccessSection.tsx`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017241379310344827 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `Button` to `popover.tsx`, `dependencies`, `AccessSection.tsx`, `AppStudio.tsx`, `SlidesStudio.tsx`, `react`, `devDependencies`, `FormStudio.tsx`, `BoardStudio.tsx`, `CommentsDrawer.tsx`, `context-menu.tsx`, `progress.tsx`, `DashboardPage.tsx`, `dots.tsx`, `sheet.tsx`, `CliAuthPage.tsx`, `ArtifactNode.tsx`, `HomePage.tsx`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._