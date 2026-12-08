# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 161 files · ~128,161 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1468 nodes · 3931 edges · 83 communities (58 shown, 25 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `11c4baed`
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
- DocStudio.tsx
- ReviewStudio.tsx
- bench-tokens.mjs
- devDependencies
- @tiptap/extension-task-item
- components.json
- react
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
- docx
- sheet.tsx
- src/index.ts
- AppStudio.tsx
- field.tsx
- HomePage.tsx
- search-api.test.ts
- SlidesData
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
- authClient.ts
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
- web/package.json
- react-dom
- DiagramNode
- @fontsource-variable/doto@^5.3.1
- parse5
- @polar-sh/sdk
- remark-gfm
- shadcn@^4.24.1
- @tiptap/extension-task-list
- @tiptap/starter-kit
- @ui-sdk/core@0.1.0-beta.24
- @univerjs/presets
- yjs@^13.6.24
- zod@^3.25.0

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
- `editSource()` --calls--> `applyInPlaceEdit()`  [EXTRACTED]
  apps/web/src/lib/picker.ts → packages/shared/src/inPlace.ts
- `AppStudioProps` --references--> `AppData`  [EXTRACTED]
  apps/web/src/studios/app/AppStudio.tsx → packages/shared/src/types.ts
- `JumpAnchorTarget` --references--> `CommentAnchor`  [EXTRACTED]
  apps/web/src/studios/canvas/CanvasStudio.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (83 total, 25 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.15
Nodes (20): account, authSchema, session, user, verification, createCliToken(), getUserUsage(), mapUserRow() (+12 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (109): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+101 more)

### Community 2 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, lucide-react@^0.487.0, pptxgenjs@^4.0.1, react@^19.1.0, react-markdown@^10.1.0 (+15 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.13
Nodes (20): AskPanelProps, VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), AuthMeResponse, clearFormResponses(), createCanvasSubArtifact() (+12 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.19
Nodes (3): ArtifactDO, sha256Hex(), timingSafeEqualHex()

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "DocStudio.tsx"
Cohesion: 0.10
Nodes (24): @tiptap/react@^3.35.2, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+16 more)

### Community 8 - "ReviewStudio.tsx"
Cohesion: 0.14
Nodes (27): AskPanel(), CommentsDrawer(), formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), ContextMenu(), Badge(), badgeVariants (+19 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "react"
Cohesion: 0.35
Nodes (6): ToggleGroupContext, Toggle(), toggleVariants, class-variance-authority, react, @ui-sdk/react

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
Cohesion: 0.13
Nodes (21): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls() (+13 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.14
Nodes (24): ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), tokens, setEditSecretForArtifact(), upsertRecentArtifact(), AppStudio (+16 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.13
Nodes (14): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+6 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.12
Nodes (27): DotIconKind, DotMeter(), P, PATTERNS, PokkiLogo(), PokkiWordmark(), CodeChip(), daysLeft() (+19 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.15
Nodes (36): SelectionActionBar(), SelectionActionButton(), ShareModal(), ShareModalProps, AlertTitle(), CardDescription(), CardHeader(), CardTitle() (+28 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (19): DotIcon(), Provider, ProviderButtons(), PROVIDERS, initials(), ThemeToggle(), Alert(), AlertDescription() (+11 more)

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
Cohesion: 0.11
Nodes (3): render, store, app

### Community 32 - "agentView.ts"
Cohesion: 0.10
Nodes (24): csv(), EDIT_HINTS, fence(), mdCell(), mdTable(), mediaRef(), miniDiff(), renderApp() (+16 more)

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.12
Nodes (34): Button(), buttonVariants, Textarea(), editSource(), InPlaceMessage, Picked, pickedAnchor(), useEditInPlace() (+26 more)

### Community 37 - "src/index.ts"
Cohesion: 0.08
Nodes (39): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+31 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.16
Nodes (20): AccessSection(), SelectContent(), SelectGroup(), SelectItem(), SelectTrigger(), SelectValue(), Switch(), ToggleGroup() (+12 more)

### Community 39 - "field.tsx"
Cohesion: 0.18
Nodes (4): Field(), FieldSeparator(), fieldVariants, Label()

### Community 40 - "HomePage.tsx"
Cohesion: 0.22
Nodes (16): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+8 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 43 - "SlidesData"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 44 - "App.tsx"
Cohesion: 0.27
Nodes (4): App(), getStoredTheme(), RecentArtifactItem, setStoredTheme()

### Community 45 - "routes/api.ts"
Cohesion: 0.05
Nodes (29): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate() (+21 more)

### Community 46 - "commentLines"
Cohesion: 0.28
Nodes (8): agentViewHeader(), anchorLabel(), cardSummary(), commentLines(), deriveSummary(), flat(), oneLine(), toAgentMarkdown()

### Community 47 - "worker.test.ts"
Cohesion: 0.13
Nodes (18): decodeBase64Bytes(), hmacSha256Base64(), randomHumanCode(), verifyStandardWebhookSignature(), agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta (+10 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (28): AppStudioProps, AssigneeAvatar(), AVATAR_TONES, BoardStudio(), BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph() (+20 more)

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
Nodes (18): getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview(), renderCanvasPortalPreview() (+10 more)

### Community 54 - "access.ts"
Cohesion: 0.20
Nodes (11): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+3 more)

### Community 55 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.23
Nodes (7): retitle(), applyInPlaceEdit(), count(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.12
Nodes (6): Msg, Conflict, ALL_MIGRATIONS, fakeSql(), makeDO(), WRITE_TOKEN

### Community 60 - "worker/index.ts"
Cohesion: 0.10
Nodes (21): hono@^4.7.4, app, isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit() (+13 more)

### Community 61 - "ArtifactType"
Cohesion: 0.22
Nodes (9): CommentsDrawerProps, TopBarProps, KindInfo, ArtifactNodeData, ArtifactTypeMeta, AgentViewInput, ArtifactComment, ArtifactType (+1 more)

### Community 63 - "renderAgentBody"
Cohesion: 0.53
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 64 - "placeComments"
Cohesion: 0.38
Nodes (7): agentViewSection(), anchorAddress(), blockEnd(), fenceEnds(), findAddress(), placeComments(), searchSections()

### Community 65 - "ContextMenu.tsx"
Cohesion: 0.40
Nodes (4): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps

### Community 69 - "web/package.json"
Cohesion: 0.11
Nodes (17): @afa/shared@workspace:*, drizzle-orm@^0.45.4, @fontsource/space-mono@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, @tiptap/extension-placeholder@^3.35.2, tw-animate-css@^1.4.0, @afa/shared, license (+9 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 558 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `Pokki`, `worker/index.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14624505928853754 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `dependencies`, `DocStudio.tsx`, `ReviewStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`, `sheet.tsx`, `src/index.ts`, `AppStudio.tsx`, `field.tsx`, `HomePage.tsx`, `popover.tsx`, `App.tsx`, `BoardStudio.tsx`, `progress.tsx`, `ArtifactNode.tsx`, `ContextMenu.tsx`, `web/package.json`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.018018018018018018 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `CanvasStudio.tsx` to `ContextMenu.tsx`, `dependencies`, `sheet.tsx`, `web/package.json`, `AppStudio.tsx`, `DocStudio.tsx`, `HomePage.tsx`, `ReviewStudio.tsx`, `field.tsx`, `popover.tsx`, `react`, `context-menu.tsx`, `BoardStudio.tsx`, `progress.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._