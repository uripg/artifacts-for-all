# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 162 files · ~128,904 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1478 nodes · 3944 edges · 82 communities (56 shown, 26 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `952bddfb`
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
- DocStudio.tsx
- ReviewStudio.tsx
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
- CliAuthPage.tsx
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
- field.tsx
- caps.test.ts
- search-api.test.ts
- do-asks.test.ts
- App.tsx
- routes/api.ts
- commentLines
- worker.test.ts
- outline.test.ts
- BoardStudio.tsx
- Pokki
- sourceLoc.ts
- progress.tsx
- ArtifactNode.tsx
- access.ts
- better-auth
- applyInPlaceEdit
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- worker/index.ts
- ArtifactType
- asks-api.test.ts
- renderAgentBody
- placeComments
- ContextMenu.tsx
- agentView.test.ts
- @afa/shared@workspace:*
- web/package.json
- react-dom
- DiagramNode
- @fontsource/space-mono@^5.3.1
- @fontsource-variable/space-grotesk@^5.3.1
- react-markdown
- @tiptap/extension-image
- @tiptap/markdown
- @tiptap/pm
- @tiptap/starter-kit
- @ui-sdk/core@0.1.0-beta.24
- @univerjs/presets
- yjs@^13.6.24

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
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `ArtifactNodeData` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts
- `ArtifactTypeMeta` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (82 total, 26 thin omitted)

### Community 0 - "lib/auth.ts"
Cohesion: 0.13
Nodes (17): createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL, UserRow, normalizePlanTier(), randomHumanCode() (+9 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (104): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema (+96 more)

### Community 2 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, drizzle-orm@^0.45.4, exceljs@^4.4.0, @fontsource-variable/doto@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0 (+18 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.09
Nodes (29): AskPanelProps, VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), AuthMeResponse, clearFormResponses(), createArtifact() (+21 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "DocStudio.tsx"
Cohesion: 0.14
Nodes (16): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+8 more)

### Community 8 - "ReviewStudio.tsx"
Cohesion: 0.15
Nodes (22): AskPanel(), CommentsDrawer(), hasAnchor(), Badge(), badgeVariants, ScrollArea(), ScrollBar(), Separator() (+14 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "schema.ts"
Cohesion: 0.33
Nodes (5): account, authSchema, session, user, verification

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
Cohesion: 0.04
Nodes (3): PEER_COLORS, pickColor(), WsAttachment

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.13
Nodes (21): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls() (+13 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.12
Nodes (28): formatAnchorLabel(), formatTimecodeShort(), ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), upsertRecentArtifact() (+20 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.13
Nodes (14): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+6 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.11
Nodes (38): DotMeter(), PokkiLogo(), CodeChip(), daysLeft(), formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED (+30 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.16
Nodes (29): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+21 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.13
Nodes (23): DotIcon(), DotIconKind, P, PATTERNS, PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS (+15 more)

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
Cohesion: 0.10
Nodes (24): csv(), EDIT_HINTS, fence(), mdCell(), mdTable(), mediaRef(), miniDiff(), renderApp() (+16 more)

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.09
Nodes (44): Button(), buttonVariants, Textarea(), kvRequest(), uploadAsset(), resolveClientSandboxOrigin(), editSource(), InPlaceMessage (+36 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "ReviewStudio.tsx"
Cohesion: 0.23
Nodes (29): AccessSection(), ContextMenu(), SelectionActionBar(), SelectionActionButton(), DialogFooter(), Field(), FieldLabel(), Input() (+21 more)

### Community 39 - "field.tsx"
Cohesion: 0.18
Nodes (3): FieldSeparator(), fieldVariants, Label()

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 44 - "App.tsx"
Cohesion: 0.27
Nodes (4): App(), getStoredTheme(), RecentArtifactItem, setStoredTheme()

### Community 45 - "routes/api.ts"
Cohesion: 0.05
Nodes (28): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate() (+20 more)

### Community 46 - "commentLines"
Cohesion: 0.67
Nodes (4): anchorLabel(), commentLines(), flat(), oneLine()

### Community 47 - "worker.test.ts"
Cohesion: 0.11
Nodes (23): ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser, decodeBase64Bytes(), hmacSha256Base64() (+15 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "BoardStudio.tsx"
Cohesion: 0.11
Nodes (26): CommentsDrawerProps, AppStudioProps, AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph() (+18 more)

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
Cohesion: 0.13
Nodes (22): getArtifact(), CanvasStudioProps, ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview() (+14 more)

### Community 54 - "access.ts"
Cohesion: 0.20
Nodes (11): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+3 more)

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.23
Nodes (7): retitle(), applyInPlaceEdit(), count(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.11
Nodes (6): Conflict, ALL_MIGRATIONS, fakeSql(), makeDO(), WRITE_TOKEN, app

### Community 60 - "worker/index.ts"
Cohesion: 0.13
Nodes (20): app, applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth(), getConfiguredPolarProducts(), inferTierFromProductId(), syncUserPokkiRetention(), isLocalHost() (+12 more)

### Community 61 - "ArtifactType"
Cohesion: 0.20
Nodes (10): TopBarProps, KindInfo, ArtifactNodeData, ArtifactTypeMeta, MediaStudioProps, AgentViewInput, ArtifactComment, ArtifactType (+2 more)

### Community 63 - "renderAgentBody"
Cohesion: 0.25
Nodes (8): agentViewHeader(), cardSummary(), deriveSummary(), renderAgentBody(), toAgentMarkdown(), describeChanges(), lineDiff(), parseArtifactData()

### Community 64 - "placeComments"
Cohesion: 0.38
Nodes (7): agentViewSection(), anchorAddress(), blockEnd(), fenceEnds(), findAddress(), placeComments(), searchSections()

### Community 65 - "ContextMenu.tsx"
Cohesion: 0.40
Nodes (4): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps

### Community 69 - "web/package.json"
Cohesion: 0.10
Nodes (19): @polar-sh/sdk@^1.5.0, remark-gfm@^4.0.1, @tiptap/extension-placeholder@^3.35.2, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/extension-task-list@^3.35.2, @univerjs/preset-sheets-core@^1.6.3, license (+11 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 563 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `ReviewStudio.tsx` to `dependencies`, `DocStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`, `sheet.tsx`, `src/index.ts`, `ReviewStudio.tsx`, `field.tsx`, `popover.tsx`, `App.tsx`, `BoardStudio.tsx`, `progress.tsx`, `ArtifactNode.tsx`, `ContextMenu.tsx`, `web/package.json`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `lib/auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12535612535612536 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `CanvasStudio.tsx` to `ContextMenu.tsx`, `dependencies`, `sheet.tsx`, `web/package.json`, `ReviewStudio.tsx`, `DocStudio.tsx`, `ReviewStudio.tsx`, `field.tsx`, `popover.tsx`, `context-menu.tsx`, `BoardStudio.tsx`, `progress.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.018867924528301886 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `Pokki`, `worker/index.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._