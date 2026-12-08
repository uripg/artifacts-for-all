# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 164 files · ~131,216 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1489 nodes · 3968 edges · 74 communities (51 shown, 23 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `906e4174`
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
- exportPptx.ts
- react
- bench-tokens.mjs
- devDependencies
- schema.ts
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
- Button
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- ref_vitest
- agentView.ts
- CanvasStudio.tsx
- pokki
- exportDocx.ts
- sheet.tsx
- src/index.ts
- ReviewStudio.tsx
- agent-view-cache.test.ts
- caps.test.ts
- search-api.test.ts
- do-asks.test.ts
- src/index.ts
- routes/api.ts
- exceljs
- worker/index.ts
- outline.test.ts
- BoardStudio.tsx
- Pokki
- sourceLoc.ts
- progress.tsx
- ArtifactNode.tsx
- worker.test.ts
- better-auth
- applyInPlaceEdit
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- worker/index.ts
- CommentAnchor
- asks-api.test.ts
- @polar-sh/better-auth
- @polar-sh/sdk
- pptxgenjs
- agentView.test.ts
- shadcn@^4.24.1
- @tiptap/extension-placeholder
- web/package.json
- @univerjs/preset-sheets-core
- DiagramNode
- @tiptap/pm
- @ui-sdk/core@0.1.0-beta.24

## God Nodes (most connected - your core abstractions)
1. `Button()` - 75 edges
2. `react` - 58 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 46 edges
5. `FormStudio()` - 42 edges
6. `ArtifactPage()` - 40 edges
7. `Badge()` - 40 edges
8. `ArtifactDO` - 39 edges
9. `lucide-react` - 38 edges
10. `DashboardStudio()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `TopBarProps` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `ArtifactNodeData` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (74 total, 23 thin omitted)

### Community 0 - "lib/auth.ts"
Cohesion: 0.10
Nodes (22): AuthContext, createCliToken(), getUserUsage(), getWorkspaceUsage(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL, UserRow (+14 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (103): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema (+95 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource/space-mono@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, react@^19.1.0 (+20 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.10
Nodes (27): AskPanelProps, accessFetch(), addGrant(), authHeaders(), AuthMeResponse, clearFormResponses(), createCanvasSubArtifact(), getAccess() (+19 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 6 - "cli.ts"
Cohesion: 0.10
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "exportPptx.ts"
Cohesion: 0.47
Nodes (5): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesStudioProps, SlidesData

### Community 8 - "react"
Cohesion: 0.11
Nodes (25): AskPanel(), CommentsDrawer(), hasAnchor(), FieldSeparator(), fieldVariants, Label(), ScrollArea(), ScrollBar() (+17 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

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
Nodes (14): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser (+6 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.14
Nodes (20): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), COLLECTION_ADDRESS (+12 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.14
Nodes (25): PokkiLogo(), formatAnchorLabel(), formatTimecodeShort(), ExportOption, listFormResponses(), signInWith(), setRenderToken(), setEditSecretForArtifact() (+17 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (16): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+8 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.13
Nodes (33): DotIcon(), DotMeter(), CodeChip(), daysLeft(), timeAgo(), ShareModal(), ShareModalProps, AlertTitle() (+25 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.18
Nodes (27): ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, Card() (+19 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "Button"
Cohesion: 0.09
Nodes (40): App(), PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, formatBytesShort(), initials(), INK_CARD (+32 more)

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
Cohesion: 0.09
Nodes (35): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines(), csv() (+27 more)

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.06
Nodes (49): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+41 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (34): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+26 more)

### Community 38 - "ReviewStudio.tsx"
Cohesion: 0.15
Nodes (29): AccessSection(), Badge(), badgeVariants, Input(), SelectContent(), SelectGroup(), SelectItem(), SelectTrigger() (+21 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 44 - "src/index.ts"
Cohesion: 0.11
Nodes (15): DotIconKind, P, PATTERNS, KIND_MAP, KindInfo, KINDS, getRecentArtifacts(), RecentArtifactItem (+7 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.05
Nodes (11): isGrantRole(), resolveAuthUserCached(), isPokkiOwner(), CardRow, closeSockets(), closeWorkspaceSockets(), getPokkiRow(), requireOwner() (+3 more)

### Community 47 - "worker/index.ts"
Cohesion: 0.11
Nodes (27): app, handleWs(), resolveAccess(), roleAllows(), encodeVerifiedUser(), agentViewLinks(), buildOgTags(), escapeAttr() (+19 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "BoardStudio.tsx"
Cohesion: 0.19
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudio(), COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 50 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.27
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 53 - "ArtifactNode.tsx"
Cohesion: 0.18
Nodes (18): VersionDrawerProps, getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview() (+10 more)

### Community 54 - "worker.test.ts"
Cohesion: 0.17
Nodes (18): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+10 more)

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.23
Nodes (7): retitle(), applyInPlaceEdit(), count(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.14
Nodes (4): ALL_MIGRATIONS, fakeSql(), makeDO(), WRITE_TOKEN

### Community 60 - "worker/index.ts"
Cohesion: 0.11
Nodes (16): isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests(), authRouter (+8 more)

### Community 61 - "CommentAnchor"
Cohesion: 0.11
Nodes (27): CommentsDrawerProps, TopBarProps, AppStudioProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, DiagramStudioProps (+19 more)

### Community 69 - "web/package.json"
Cohesion: 0.09
Nodes (21): @afa/shared@workspace:*, @fontsource-variable/doto@^5.3.1, parse5@^8.1.1, remark-gfm@^4.0.1, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-item@^3.35.2, tw-animate-css@^1.4.0, yjs@^13.6.24 (+13 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 568 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `Pokki`, `worker/index.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `lib/auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0962566844919786 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `CanvasStudio.tsx`, `dependencies`, `sheet.tsx`, `web/package.json`, `ReviewStudio.tsx`, `src/index.ts`, `popover.tsx`, `context-menu.tsx`, `BoardStudio.tsx`, `progress.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `Button`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.01904761904761905 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `CanvasStudio.tsx`, `dependencies`, `sheet.tsx`, `web/package.json`, `ReviewStudio.tsx`, `popover.tsx`, `src/index.ts`, `context-menu.tsx`, `BoardStudio.tsx`, `progress.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `Button`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._