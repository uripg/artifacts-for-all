# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 138 files · ~112,486 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1332 nodes · 3561 edges · 61 communities (44 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `580e3be1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- worker/index.ts
- src/types.ts
- dependencies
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
- worker/index.ts
- ArtifactNode.tsx
- shared.test.ts
- DashboardPage.tsx
- CliAuthPage.tsx
- allowBuilds
- web/package.json
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- schema.ts
- agentView.ts
- react
- pokki
- docx
- worker.test.ts
- src/index.ts
- AppStudio.tsx
- diff.ts
- ReviewStudio.tsx
- progress.tsx
- worker/index.ts
- FormStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- App.tsx
- exportPptx.ts
- @tiptap/extension-image
- @afa/shared@workspace:*
- authClient.ts
- @fontsource-variable/doto@^5.3.1
- remark-gfm
- @tiptap/extension-task-item
- @tiptap/extension-task-list
- @univerjs/preset-sheets-core
- yjs@^13.6.24
- tw-animate-css@^1.4.0
- ArtifactView
- DiagramNode
- exceljs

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
- `AuthContext` --references--> `UserProfile`  [EXTRACTED]
  apps/web/worker/lib/auth.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (61 total, 17 thin omitted)

### Community 0 - "worker/index.ts"
Cohesion: 0.16
Nodes (17): getUserUsage(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests() (+9 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (115): RFC-6901, AccountUsage, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema (+107 more)

### Community 2 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, @polar-sh/sdk@^1.5.0, react@^19.1.0 (+18 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.12
Nodes (4): AuthMeResponse, clearFormResponses(), createCanvasSubArtifact(), PokkiAccessSettings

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
Cohesion: 0.09
Nodes (27): @tiptap/react@^3.35.2, ExportOption, TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu() (+19 more)

### Community 8 - "Input"
Cohesion: 0.38
Nodes (8): AccessSection(), Input(), Switch(), accessFetch(), addGrant(), getAccess(), removeGrant(), setRequireSignIn()

### Community 9 - "ref_vitest"
Cohesion: 0.05
Nodes (13): render, store, GRANTS, USERS, Msg, Conflict, board, Board (+5 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "Button"
Cohesion: 0.10
Nodes (39): AskPanel(), AskPanelProps, Button(), buttonVariants, FieldSeparator(), ScrollBar(), Separator(), Textarea() (+31 more)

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
Cohesion: 0.15
Nodes (22): getArtifact(), listFormResponses(), updateArtifact(), setRenderToken(), tokens, setEditSecretForArtifact(), AppStudio, ArtifactPage() (+14 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.19
Nodes (17): AuthContext, createCliToken(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+9 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.10
Nodes (20): KindInfo, RecentArtifactItem, AgentViewInput, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactComment (+12 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.11
Nodes (36): DotMeter(), PokkiLogo(), CodeChip(), daysLeft(), formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED (+28 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.12
Nodes (25): DotIcon(), DotIconKind, P, PATTERNS, PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS (+17 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "web/package.json"
Cohesion: 0.11
Nodes (17): @fontsource/space-mono@^5.3.1, pptxgenjs@^4.0.1, shadcn@^4.24.1, @tiptap/extension-table@^3.35.2, @tiptap/pm@^3.35.2, zod@^3.25.0, zod, license (+9 more)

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
Nodes (43): DiagramStudioProps, agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv() (+35 more)

### Community 33 - "react"
Cohesion: 0.16
Nodes (15): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), TabsList(), tabsListVariants, ToggleGroupContext (+7 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.12
Nodes (23): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+15 more)

### Community 37 - "src/index.ts"
Cohesion: 0.06
Nodes (53): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+45 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.12
Nodes (35): ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, ScrollArea() (+27 more)

### Community 39 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 40 - "ReviewStudio.tsx"
Cohesion: 0.13
Nodes (13): Badge(), badgeVariants, Field(), FieldLabel(), fieldVariants, Label(), autoLayoutNodes(), DiagramCanvasInner() (+5 more)

### Community 41 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 42 - "worker/index.ts"
Cohesion: 0.13
Nodes (22): app, handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), agentViewLinks() (+14 more)

### Community 43 - "FormStudio.tsx"
Cohesion: 0.13
Nodes (32): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+24 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.08
Nodes (10): isPokkiOwner(), closeSockets(), createCanvasSubArtifact(), forwardAuthHeaders(), forwardToDo(), getPokkiRow(), requireOwner(), resolveOwnerForQuota() (+2 more)

### Community 46 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 47 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 50 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 510 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017094017094017096 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `react`, `dependencies`, `src/index.ts`, `AppStudio.tsx`, `SlidesStudio.tsx`, `Input`, `ReviewStudio.tsx`, `progress.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `sheet.tsx`, `App.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `web/package.json`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `Button` to `react`, `dependencies`, `AppStudio.tsx`, `SlidesStudio.tsx`, `ReviewStudio.tsx`, `Input`, `progress.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `sheet.tsx`, `context-menu.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `web/package.json`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `lib/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._