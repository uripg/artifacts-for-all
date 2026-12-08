# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 156 files · ~124,799 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1446 nodes · 3837 edges · 72 communities (53 shown, 19 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c3409208`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/index.ts
- src/types.ts
- web/package.json
- lib/api.ts
- compilerOptions
- ArtifactDO
- cli.ts
- DocStudio.tsx
- field.tsx
- bench-tokens.mjs
- devDependencies
- web/package.json
- components.json
- CanvasStudio.tsx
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
- react
- pokki
- exportDocx.ts
- sheet.tsx
- src/index.ts
- AppStudio.tsx
- schema.ts
- HomePage.tsx
- search-api.test.ts
- SlidesData
- App.tsx
- routes/api.ts
- worker.test.ts
- outline.test.ts
- BoardStudio.tsx
- Pokki
- sourceLoc.ts
- progress.tsx
- ArtifactNode.tsx
- do-asks.test.ts
- authClient.ts
- dots.tsx
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- worker/index.ts
- exceljs
- asks-api.test.ts
- renderAgentBody
- @tiptap/extension-image
- @fontsource/space-mono@^5.3.1
- ArtifactComment
- parse5
- pptxgenjs
- tw-animate-css@^1.4.0
- zod@^3.25.0
- DiagramNode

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
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `buildStandaloneCanvasHtml()` --calls--> `rewriteAssetUrls()`  [EXTRACTED]
  apps/web/src/pages/ArtifactPage.tsx → packages/shared/src/utils.ts
- `AuthMeResponse` --references--> `UserProfile`  [EXTRACTED]
  apps/web/src/lib/api.ts → packages/shared/src/types.ts
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (72 total, 19 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.13
Nodes (20): createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+12 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (106): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema (+98 more)

### Community 2 - "web/package.json"
Cohesion: 0.07
Nodes (29): dependencies, cn@^0.5.2, @fontsource-variable/doto@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, @polar-sh/sdk@^1.5.0, react@^19.1.0, react-dom@^19.1.0 (+21 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.10
Nodes (25): AskPanelProps, VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), clearFormResponses(), createArtifact(), createCanvasSubArtifact() (+17 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "DocStudio.tsx"
Cohesion: 0.14
Nodes (16): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+8 more)

### Community 8 - "field.tsx"
Cohesion: 0.18
Nodes (3): FieldSeparator(), fieldVariants, Label()

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "web/package.json"
Cohesion: 0.09
Nodes (21): @afa/shared@workspace:*, @fontsource-variable/space-grotesk@^5.3.1, react-markdown@^10.1.0, shadcn@^4.24.1, @tiptap/extension-task-item@^3.35.2, @tiptap/markdown@^3.35.2, @tiptap/starter-kit@^3.35.2, @ui-sdk/core@0.1.0-beta.24 (+13 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "CanvasStudio.tsx"
Cohesion: 0.08
Nodes (38): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, Button(), buttonVariants, kvRequest(), uploadAsset() (+30 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.04
Nodes (9): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+1 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.14
Nodes (19): EditOp, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls(), COLLECTION_ADDRESS (+11 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.14
Nodes (25): ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), tokens, withRenderToken(), setEditSecretForArtifact(), upsertRecentArtifact() (+17 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.10
Nodes (20): TopBarProps, RecentArtifactItem, ArtifactNodeData, ArtifactTypeMeta, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE (+12 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.15
Nodes (22): DotMeter(), PokkiLogo(), daysLeft(), initials(), timeAgo(), DropdownMenuLabel(), deletePokki(), listCliTokens() (+14 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.17
Nodes (28): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+20 more)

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

### Community 32 - "agentView.ts"
Cohesion: 0.09
Nodes (35): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines(), csv() (+27 more)

### Community 33 - "react"
Cohesion: 0.11
Nodes (32): class-variance-authority@^0.7.1, AskPanel(), CommentsDrawer(), formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge(), badgeVariants (+24 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 37 - "src/index.ts"
Cohesion: 0.08
Nodes (39): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+31 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.20
Nodes (29): AccessSection(), ContextMenu(), SelectionActionBar(), SelectionActionButton(), DialogFooter(), Field(), FieldLabel(), Input() (+21 more)

### Community 39 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 40 - "HomePage.tsx"
Cohesion: 0.20
Nodes (17): DotIcon(), formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout() (+9 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 43 - "SlidesData"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 44 - "App.tsx"
Cohesion: 0.31
Nodes (3): App(), getStoredTheme(), setStoredTheme()

### Community 45 - "routes/api.ts"
Cohesion: 0.05
Nodes (27): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate(), askHeaders() (+19 more)

### Community 47 - "worker.test.ts"
Cohesion: 0.09
Nodes (29): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+21 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "BoardStudio.tsx"
Cohesion: 0.14
Nodes (24): Checkbox(), AssigneeAvatar(), AVATAR_TONES, BoardStudio(), BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph() (+16 more)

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
Cohesion: 0.11
Nodes (25): getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview(), renderCanvasPortalPreview() (+17 more)

### Community 55 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 56 - "dots.tsx"
Cohesion: 0.40
Nodes (3): DotIconKind, P, PATTERNS

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.17
Nodes (5): Conflict, ALL_MIGRATIONS, fakeSql(), makeDO(), WRITE_TOKEN

### Community 60 - "worker/index.ts"
Cohesion: 0.12
Nodes (16): app, isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests() (+8 more)

### Community 63 - "renderAgentBody"
Cohesion: 0.53
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 66 - "ArtifactComment"
Cohesion: 0.22
Nodes (8): CommentsDrawerProps, FormStudioProps, AgentViewInput, fixtures, tiptap, ArtifactComment, FormData, FormResponse

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 563 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `Pokki`, `worker/index.ts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13054187192118227 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `web/package.json`, `DocStudio.tsx`, `field.tsx`, `web/package.json`, `CanvasStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `sheet.tsx`, `src/index.ts`, `AppStudio.tsx`, `HomePage.tsx`, `popover.tsx`, `App.tsx`, `BoardStudio.tsx`, `progress.tsx`, `ArtifactNode.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.018518518518518517 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `web/package.json`, `sheet.tsx`, `AppStudio.tsx`, `DocStudio.tsx`, `HomePage.tsx`, `field.tsx`, `popover.tsx`, `web/package.json`, `CanvasStudio.tsx`, `context-menu.tsx`, `BoardStudio.tsx`, `progress.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `dots.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._