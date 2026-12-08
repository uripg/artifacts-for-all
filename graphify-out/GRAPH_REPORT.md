# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 153 files · ~123,144 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1442 nodes · 3753 edges · 72 communities (46 shown, 26 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ff6de30b`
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
- react
- bench-tokens.mjs
- devDependencies
- authClient.ts
- components.json
- Button
- shared/package.json
- cli/package.json
- ArtifactDO.ts
- bench-scale.mjs
- package.json
- src/utils.ts
- ArtifactPage.tsx
- shared.test.ts
- DashboardPage.tsx
- schema.ts
- allowBuilds
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- agentView.ts
- pokki
- docx
- og.ts
- src/index.ts
- FormStudio.tsx
- renderAgentBody
- ArtifactView
- worker/index.ts
- search-api.test.ts
- SlidesStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- edges.test.ts
- worker.test.ts
- outline.test.ts
- sheet.tsx
- Pokki
- FormStudio.tsx
- progress.tsx
- web/package.json
- do-asks.test.ts
- do-base-version.test.ts
- @fontsource-variable/doto@^5.3.1
- changes.test.ts
- @afa/shared@workspace:*
- doHarness.ts
- DiagramNode
- exceljs
- asks-api.test.ts
- agentView.test.ts
- remark-gfm
- @tiptap/extension-task-item
- DiagramStudioProps
- @tiptap/extension-task-list
- @tiptap/extension-image
- @univerjs/preset-sheets-core
- tw-animate-css@^1.4.0
- yjs@^13.6.24

## God Nodes (most connected - your core abstractions)
1. `Button()` - 74 edges
2. `react` - 57 edges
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
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `DiagramStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/diagram/DiagramStudio.tsx → packages/shared/src/types.ts
- `AuthContext` --references--> `UserProfile`  [EXTRACTED]
  apps/web/worker/lib/auth.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (72 total, 26 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.20
Nodes (17): AuthContext, createCliToken(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+9 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (116): RFC-6901, AccountUsage, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema (+108 more)

### Community 2 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, @polar-sh/sdk@^1.5.0, react@^19.1.0 (+18 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.13
Nodes (21): AccessSection(), CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), ShareModal(), ShareModalProps (+13 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.10
Nodes (23): @tiptap/react@^3.35.2, ExportOption, TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu() (+15 more)

### Community 8 - "react"
Cohesion: 0.10
Nodes (15): ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, FieldSeparator(), fieldVariants, Label(), TabsList(), tabsListVariants (+7 more)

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

### Community 13 - "Button"
Cohesion: 0.11
Nodes (29): Button(), buttonVariants, Textarea(), authHeaders(), createCanvasSubArtifact(), getArtifact(), getCanvasSubSecrets(), uploadAsset() (+21 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.04
Nodes (15): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+7 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.16
Nodes (18): EditOp, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), COLLECTION_ADDRESS, Container (+10 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.06
Nodes (47): listFormResponses(), updateArtifact(), setRenderToken(), tokens, withRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage() (+39 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (15): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+7 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.06
Nodes (68): App(), DotIcon(), DotIconKind, DotMeter(), P, PATTERNS, PokkiLogo(), PokkiWordmark() (+60 more)

### Community 24 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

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
Cohesion: 0.07
Nodes (46): agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines() (+38 more)

### Community 36 - "og.ts"
Cohesion: 0.28
Nodes (6): agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS

### Community 37 - "src/index.ts"
Cohesion: 0.08
Nodes (39): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+31 more)

### Community 38 - "FormStudio.tsx"
Cohesion: 0.15
Nodes (40): ContextMenu(), ContextMenuEntry, SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogDescription(), DialogFooter() (+32 more)

### Community 39 - "renderAgentBody"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 41 - "worker/index.ts"
Cohesion: 0.13
Nodes (19): app, getUserUsage(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit() (+11 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.14
Nodes (8): DELETED, FOREIGN, GATED, GRANDCHILD, GRANTED, OPEN, ROOT, USERS

### Community 43 - "SlidesStudio.tsx"
Cohesion: 0.15
Nodes (19): AskPanel(), AskPanelProps, Badge(), badgeVariants, ScrollArea(), ScrollBar(), Separator(), VersionDrawer() (+11 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.06
Nodes (28): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate(), askHeaders() (+20 more)

### Community 47 - "worker.test.ts"
Cohesion: 0.16
Nodes (18): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+10 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 50 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 51 - "FormStudio.tsx"
Cohesion: 0.15
Nodes (22): Card(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), Table(), TableBody() (+14 more)

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 53 - "web/package.json"
Cohesion: 0.11
Nodes (17): @fontsource/space-mono@^5.3.1, pptxgenjs@^4.0.1, shadcn@^4.24.1, @tiptap/extension-table@^3.35.2, @tiptap/pm@^3.35.2, zod@^3.25.0, zod, license (+9 more)

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.18
Nodes (6): board, Board, ALL_MIGRATIONS, fakeSql(), makeDO(), WRITE_TOKEN

### Community 66 - "DiagramStudioProps"
Cohesion: 0.67
Nodes (3): DiagramStudioProps, CommentAnchor, DiagramData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 575 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`, `Pokki`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.01694915254237288 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `popover.tsx`, `dependencies`, `lib/api.ts`, `src/index.ts`, `FormStudio.tsx`, `SlidesStudio.tsx`, `SlidesStudio.tsx`, `BoardStudio.tsx`, `Button`, `context-menu.tsx`, `sheet.tsx`, `FormStudio.tsx`, `progress.tsx`, `web/package.json`, `ArtifactPage.tsx`, `DashboardPage.tsx`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Button` to `dependencies`, `lib/api.ts`, `src/index.ts`, `FormStudio.tsx`, `SlidesStudio.tsx`, `react`, `SlidesStudio.tsx`, `BoardStudio.tsx`, `context-menu.tsx`, `sheet.tsx`, `FormStudio.tsx`, `web/package.json`, `ArtifactPage.tsx`, `DashboardPage.tsx`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `lib/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13068181818181818 - nodes in this community are weakly interconnected._