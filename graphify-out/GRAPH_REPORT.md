# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 134 files · ~106,952 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1293 nodes · 3463 edges · 63 communities (47 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `77750f03`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- worker/index.ts
- src/types.ts
- dependencies
- SheetStudio.tsx
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- lib/api.ts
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
- @polar-sh/better-auth
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- agentView.ts
- ReviewStudio.tsx
- pokki
- web/package.json
- worker.test.ts
- src/utils.ts
- AppStudio.tsx
- crypto.ts
- placeComments
- exportPptx.ts
- App.tsx
- FormStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- sha256Hex
- exportDocx.ts
- HomePage.tsx
- ArtifactType
- react
- shadcn@^4.24.1
- diff.ts
- @tiptap/extension-table
- CommentAnchor
- @fontsource/space-mono@^5.3.1
- @fontsource-variable/space-grotesk@^5.3.1
- @polar-sh/sdk
- react-dom
- @tiptap/extension-image
- DiagramNode
- tw-animate-css@^1.4.0
- @univerjs/presets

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
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts
- `AuthContext` --references--> `UserProfile`  [EXTRACTED]
  apps/web/worker/lib/auth.ts → packages/shared/src/types.ts
- `DiagramStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/diagram/DiagramStudio.tsx → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (63 total, 16 thin omitted)

### Community 0 - "worker/index.ts"
Cohesion: 0.15
Nodes (15): app, agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS, isLocalHost() (+7 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (102): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema (+94 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, @afa/shared@workspace:*, better-auth@^1.7.29, class-variance-authority@^0.7.1, cn@^0.5.2, hono@^4.7.4, lucide-react@^0.487.0, pptxgenjs@^4.0.1 (+20 more)

### Community 3 - "SheetStudio.tsx"
Cohesion: 0.09
Nodes (36): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+28 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.14
Nodes (12): ArtifactDO, Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types (+4 more)

### Community 6 - "cli.ts"
Cohesion: 0.07
Nodes (42): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+34 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.11
Nodes (22): DotIcon(), ExportOption, TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu() (+14 more)

### Community 8 - "lib/api.ts"
Cohesion: 0.10
Nodes (28): AccessSection(), Switch(), VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), AuthMeResponse, clearFormResponses() (+20 more)

### Community 9 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "CanvasStudio.tsx"
Cohesion: 0.13
Nodes (27): Button(), buttonVariants, Textarea(), tokens, withRenderToken(), CanvasInner(), CanvasStudio(), CanvasStudioProps (+19 more)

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
Nodes (3): PEER_COLORS, pickColor(), WsAttachment

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.17
Nodes (21): listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage(), ArtifactPageProps, BoardStudio (+13 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.13
Nodes (23): AuthContext, createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance (+15 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (18): getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview() (+10 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.18
Nodes (10): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, defaultArtifactData(), PlanTierSchema (+2 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.15
Nodes (19): DotMeter(), PokkiLogo(), daysLeft(), initials(), timeAgo(), DropdownMenuLabel(), deletePokki(), listCliTokens() (+11 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.17
Nodes (19): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert(), AlertDescription() (+11 more)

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
Cohesion: 0.08
Nodes (30): AgentViewInput, csv(), EDIT_HINTS, fence(), mdCell(), mdTable(), mediaRef(), miniDiff() (+22 more)

### Community 33 - "ReviewStudio.tsx"
Cohesion: 0.18
Nodes (23): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+15 more)

### Community 35 - "web/package.json"
Cohesion: 0.10
Nodes (19): exceljs@^4.4.0, @fontsource-variable/doto@^5.3.1, remark-gfm@^4.0.1, @tiptap/extension-task-item@^3.35.2, @tiptap/extension-task-list@^3.35.2, @tiptap/pm@^3.35.2, @tiptap/starter-kit@^3.35.2, license (+11 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.11
Nodes (25): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+17 more)

### Community 37 - "src/utils.ts"
Cohesion: 0.18
Nodes (17): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls(), COLLECTION_ADDRESS, Container (+9 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.10
Nodes (43): ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, Field() (+35 more)

### Community 39 - "crypto.ts"
Cohesion: 0.17
Nodes (9): decodeBase64Bytes(), randomHumanCode(), sha256Hex(), verifyStandardWebhookSignature(), board, Board, fakeSql(), makeDO() (+1 more)

### Community 40 - "placeComments"
Cohesion: 0.23
Nodes (12): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), fenceEnds(), findAddress() (+4 more)

### Community 41 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 42 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 43 - "FormStudio.tsx"
Cohesion: 0.11
Nodes (24): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Checkbox(), Progress(), ProgressIndicator() (+16 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.15
Nodes (17): AssigneeAvatar(), AVATAR_TONES, BoardStudio(), BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme (+9 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.07
Nodes (25): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), rateLimit() (+17 more)

### Community 46 - "sha256Hex"
Cohesion: 0.08
Nodes (5): render, store, Conflict, fixtures, tiptap

### Community 47 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 48 - "HomePage.tsx"
Cohesion: 0.18
Nodes (15): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+7 more)

### Community 49 - "ArtifactType"
Cohesion: 0.14
Nodes (12): DotIconKind, P, PATTERNS, KIND_MAP, KindInfo, KINDS, RecentArtifactItem, BUILTIN_TEMPLATES (+4 more)

### Community 50 - "react"
Cohesion: 0.13
Nodes (13): Badge(), badgeVariants, FieldSeparator(), fieldVariants, Label(), ScrollBar(), Separator(), VersionDrawer() (+5 more)

### Community 52 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 54 - "CommentAnchor"
Cohesion: 0.67
Nodes (3): DiagramStudioProps, CommentAnchor, DiagramData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 489 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `dependencies`, `SheetStudio.tsx`, `SlidesStudio.tsx`, `lib/api.ts`, `CanvasStudio.tsx`, `sheet.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `popover.tsx`, `ReviewStudio.tsx`, `web/package.json`, `AppStudio.tsx`, `App.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `HomePage.tsx`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.019230769230769232 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `ReviewStudio.tsx`, `dependencies`, `web/package.json`, `AppStudio.tsx`, `SlidesStudio.tsx`, `FormStudio.tsx`, `CanvasStudio.tsx`, `sheet.tsx`, `BoardStudio.tsx`, `HomePage.tsx`, `ArtifactType`, `context-menu.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `popover.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `SheetStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08637873754152824 - nodes in this community are weakly interconnected._