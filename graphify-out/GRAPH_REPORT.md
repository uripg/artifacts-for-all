# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 138 files · ~112,602 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1334 nodes · 3563 edges · 51 communities (44 shown, 7 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e4d5f6cf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- worker/index.ts
- src/types.ts
- web/package.json
- lib/api.ts
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- Input
- ref_vitest
- devDependencies
- Button
- components.json
- sheet.tsx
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
- RemotePresenceExtension.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- schema.ts
- agentView.ts
- react
- pokki
- exportDocx.ts
- worker.test.ts
- src/index.ts
- AppStudio.tsx
- diff.ts
- Badge
- dots.tsx
- FormStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- App.tsx
- exportPptx.ts
- authClient.ts
- ArtifactView
- DiagramNode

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
10. `ArtifactDO` - 33 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `DiagramStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/diagram/DiagramStudio.tsx → packages/shared/src/types.ts
- `exportSheetToCsvString()` --calls--> `a1ToRowCol()`  [EXTRACTED]
  apps/web/src/studios/sheet/exportExcel.ts → packages/shared/src/utils.ts

## Import Cycles
- None detected.

## Communities (51 total, 7 thin omitted)

### Community 0 - "worker/index.ts"
Cohesion: 0.10
Nodes (33): AuthContext, createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance (+25 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (115): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+107 more)

### Community 2 - "web/package.json"
Cohesion: 0.05
Nodes (59): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1 (+51 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.12
Nodes (6): authHeaders(), clearFormResponses(), createCanvasSubArtifact(), getCanvasSubSecrets(), PokkiAccessSettings, restoreVersion()

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (13): ArtifactDO, Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types (+5 more)

### Community 6 - "cli.ts"
Cohesion: 0.07
Nodes (43): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+35 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.14
Nodes (13): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+5 more)

### Community 8 - "Input"
Cohesion: 0.54
Nodes (7): AccessSection(), Switch(), accessFetch(), addGrant(), getAccess(), removeGrant(), setRequireSignIn()

### Community 9 - "ref_vitest"
Cohesion: 0.05
Nodes (14): sha256Hex(), render, store, GRANTS, USERS, Msg, Conflict, board (+6 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "Button"
Cohesion: 0.08
Nodes (37): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, Button(), buttonVariants, Textarea(), uploadAsset() (+29 more)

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
Nodes (9): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+1 more)

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.14
Nodes (23): ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), tokens, setEditSecretForArtifact(), upsertRecentArtifact(), AppStudio (+15 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.17
Nodes (18): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls(), COLLECTION_ADDRESS, Container (+10 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.10
Nodes (18): getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview() (+10 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (17): KindInfo, RecentArtifactItem, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactType, ArtifactTypeSchema (+9 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.10
Nodes (36): DotMeter(), PokkiLogo(), daysLeft(), formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead() (+28 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.14
Nodes (23): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle(), Alert() (+15 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "RemotePresenceExtension.ts"
Cohesion: 0.25
Nodes (7): @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, RemotePresenceExtension, remotePresenceKey, PeerPresence, @tiptap/pm, @tiptap/react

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
Cohesion: 0.06
Nodes (46): DiagramStudioProps, agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines() (+38 more)

### Community 33 - "react"
Cohesion: 0.13
Nodes (16): TopBarProps, Progress(), ProgressIndicator(), ProgressTrack(), TabsList(), tabsListVariants, ToggleGroupContext, toggleVariants (+8 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 36 - "worker.test.ts"
Cohesion: 0.10
Nodes (29): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+21 more)

### Community 37 - "src/index.ts"
Cohesion: 0.09
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.15
Nodes (37): ContextMenu(), SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogFooter(), DialogHeader(), DialogOverlay() (+29 more)

### Community 39 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 40 - "Badge"
Cohesion: 0.09
Nodes (23): AskPanel(), AskPanelProps, CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge() (+15 more)

### Community 42 - "dots.tsx"
Cohesion: 0.33
Nodes (4): DotIcon(), DotIconKind, P, PATTERNS

### Community 43 - "FormStudio.tsx"
Cohesion: 0.14
Nodes (27): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+19 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.07
Nodes (27): app, handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner() (+19 more)

### Community 46 - "App.tsx"
Cohesion: 0.31
Nodes (3): App(), getStoredTheme(), setStoredTheme()

### Community 47 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 50 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 512 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `routes/api.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `worker/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10299003322259136 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `web/package.json`, `src/index.ts`, `AppStudio.tsx`, `SlidesStudio.tsx`, `Input`, `Badge`, `popover.tsx`, `Button`, `FormStudio.tsx`, `sheet.tsx`, `App.tsx`, `BoardStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017094017094017096 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `web/package.json`, `AppStudio.tsx`, `SlidesStudio.tsx`, `Badge`, `popover.tsx`, `dots.tsx`, `Button`, `FormStudio.tsx`, `sheet.tsx`, `BoardStudio.tsx`, `context-menu.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.04576271186440678 - nodes in this community are weakly interconnected._