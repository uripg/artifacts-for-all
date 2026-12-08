# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 133 files · ~106,220 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1276 nodes · 3437 edges · 59 communities (45 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `32e8811f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- og.ts
- src/types.ts
- dependencies
- SheetStudio.tsx
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- CanvasStudio.tsx
- schema.ts
- devDependencies
- CanvasStudio.tsx
- components.json
- sheet.tsx
- shared/package.json
- cli/package.json
- ArtifactDO.ts
- ArtifactPage.tsx
- package.json
- worker/index.ts
- ArtifactNode.tsx
- shared.test.ts
- DashboardPage.tsx
- CliAuthPage.tsx
- allowBuilds
- authClient.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- agentView.ts
- ReviewStudio.tsx
- pokki
- web/package.json
- worker.test.ts
- progress.tsx
- DiagramStudio.tsx
- Pokki
- react-markdown
- @fontsource-variable/doto@^5.3.1
- App.tsx
- FormStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- sha256Hex
- exportDocx.ts
- HomePage.tsx
- ArtifactType
- AppStudio.tsx
- shadcn@^4.24.1
- diff.ts
- @tiptap/extension-table
- @tiptap/markdown
- yjs@^13.6.24
- zod@^3.25.0
- DiagramNode
- tw-animate-css@^1.4.0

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
- `buildStandaloneCanvasHtml()` --calls--> `rewriteAssetUrls()`  [EXTRACTED]
  apps/web/src/pages/ArtifactPage.tsx → packages/shared/src/utils.ts
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts
- `DiagramStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/diagram/DiagramStudio.tsx → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (59 total, 14 thin omitted)

### Community 0 - "og.ts"
Cohesion: 0.28
Nodes (6): agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (102): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema (+94 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (27): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, lucide-react@^0.487.0, pptxgenjs@^4.0.1, react@^19.1.0, react-dom@^19.1.0 (+19 more)

### Community 3 - "SheetStudio.tsx"
Cohesion: 0.06
Nodes (52): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+44 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.24
Nodes (4): ArtifactDO, pickColor(), sha256Hex(), timingSafeEqualHex()

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (27): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+19 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.13
Nodes (16): TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+8 more)

### Community 8 - "CanvasStudio.tsx"
Cohesion: 0.10
Nodes (22): ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, createCanvasSubArtifact(), getCanvasSubSecrets() (+14 more)

### Community 9 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "CanvasStudio.tsx"
Cohesion: 0.12
Nodes (29): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), badgeVariants, Button(), buttonVariants (+21 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.05
Nodes (8): PEER_COLORS, WsAttachment, KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES, serializeKvValue(), validateKvKey()

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.06
Nodes (50): ExportOption, VersionDrawer(), VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), createArtifact(), getAccess() (+42 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.09
Nodes (39): hono@^4.7.4, AuthMeResponse, app, AuthContext, createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser() (+31 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (15): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+7 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.15
Nodes (19): DotMeter(), PokkiLogo(), daysLeft(), initials(), timeAgo(), DropdownMenuLabel(), deletePokki(), listCliTokens() (+11 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.17
Nodes (19): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert(), AlertDescription() (+11 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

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
Nodes (43): DiagramStudioProps, agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines() (+35 more)

### Community 33 - "ReviewStudio.tsx"
Cohesion: 0.17
Nodes (20): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardHeader(), CardTitle(), Dialog() (+12 more)

### Community 35 - "web/package.json"
Cohesion: 0.10
Nodes (19): exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, @polar-sh/sdk@^1.5.0, remark-gfm@^4.0.1, @tiptap/extension-task-list@^3.35.2, @tiptap/pm@^3.35.2, license (+11 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.12
Nodes (22): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+14 more)

### Community 37 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 38 - "DiagramStudio.tsx"
Cohesion: 0.20
Nodes (22): AccessSection(), ContextMenu(), Badge(), Input(), SelectContent(), SelectGroup(), SelectItem(), SelectTrigger() (+14 more)

### Community 39 - "Pokki"
Cohesion: 0.15
Nodes (11): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Pokki (+3 more)

### Community 42 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 43 - "FormStudio.tsx"
Cohesion: 0.16
Nodes (20): CardDescription(), ScrollArea(), ScrollBar(), Table(), TableBody(), TableCell(), TableHead(), TableHeader() (+12 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.15
Nodes (18): Checkbox(), AssigneeAvatar(), AVATAR_TONES, BoardStudio(), BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph() (+10 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.07
Nodes (23): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), accessGate(), closeSockets() (+15 more)

### Community 46 - "sha256Hex"
Cohesion: 0.07
Nodes (10): render, store, Conflict, board, Board, fakeSql(), makeDO(), WRITE_TOKEN (+2 more)

### Community 47 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 48 - "HomePage.tsx"
Cohesion: 0.17
Nodes (16): DotIcon(), formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout() (+8 more)

### Community 49 - "ArtifactType"
Cohesion: 0.20
Nodes (8): DotIconKind, P, PATTERNS, KIND_MAP, KindInfo, KINDS, RecentArtifactItem, ArtifactType

### Community 50 - "AppStudio.tsx"
Cohesion: 0.10
Nodes (18): Field(), FieldLabel(), FieldSeparator(), fieldVariants, Label(), Separator(), ToggleGroup(), ToggleGroupContext (+10 more)

### Community 52 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 484 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `CanvasStudio.tsx` to `dependencies`, `SheetStudio.tsx`, `SlidesStudio.tsx`, `CanvasStudio.tsx`, `sheet.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `popover.tsx`, `ReviewStudio.tsx`, `web/package.json`, `progress.tsx`, `DiagramStudio.tsx`, `App.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `HomePage.tsx`, `AppStudio.tsx`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.019230769230769232 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`, `Pokki`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `CanvasStudio.tsx` to `ReviewStudio.tsx`, `dependencies`, `web/package.json`, `progress.tsx`, `DiagramStudio.tsx`, `SlidesStudio.tsx`, `CanvasStudio.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `sheet.tsx`, `HomePage.tsx`, `ArtifactType`, `context-menu.tsx`, `AppStudio.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `popover.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `SheetStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.060814383923849816 - nodes in this community are weakly interconnected._