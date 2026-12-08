# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 168 files · ~134,400 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1525 nodes · 4045 edges · 83 communities (60 shown, 23 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e6c81edb`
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
- DiagramStudio.tsx
- components.json
- renderAgentBody
- shared/package.json
- cli/package.json
- ArtifactDO.ts
- context-menu.tsx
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
- ArtifactType
- src/index.ts
- MediaStudio.tsx
- commentLines
- caps.test.ts
- search-api.test.ts
- do-asks.test.ts
- routes/auth.ts
- routes/api.ts
- RemotePresenceExtension.ts
- schema.ts
- outline.test.ts
- BoardStudio.tsx
- Pokki
- sourceLoc.ts
- progress.tsx
- ArtifactNode.tsx
- worker.test.ts
- @polar-sh/better-auth
- applyInPlaceEdit
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- worker/index.ts
- SlidesStudio
- placeComments
- TopBar.tsx
- asks-api.test.ts
- HomePage.tsx
- agentView.test.ts
- CommentAnchor
- team-billing.test.ts
- web/package.json
- pptxgenjs
- DiagramNode
- ArtifactComment
- exceljs
- react-dom
- @fontsource-variable/space-grotesk@^5.3.1
- react-markdown
- @tiptap/extension-image
- @tiptap/extension-task-item
- zod@^3.25.0
- AskMessage
- ArtifactView

## God Nodes (most connected - your core abstractions)
1. `Button()` - 77 edges
2. `react` - 59 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 49 edges
5. `FormStudio()` - 42 edges
6. `ArtifactPage()` - 40 edges
7. `Badge()` - 40 edges
8. `ArtifactDO` - 39 edges
9. `lucide-react` - 39 edges
10. `DashboardStudio()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts
- `SheetStudioProps` --references--> `SheetData`  [EXTRACTED]
  apps/web/src/studios/sheet/SheetStudio.tsx → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (83 total, 23 thin omitted)

### Community 0 - "lib/auth.ts"
Cohesion: 0.11
Nodes (21): AuthContext, getUserUsage(), getWorkspaceUsage(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL, UserRow, workspaceLimits() (+13 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (112): RFC-6901, AccountUsage, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema (+104 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, better-auth@^1.7.29, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0 (+20 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.08
Nodes (23): timeAgo(), authHeaders(), createArtifact(), createCanvasSubArtifact(), getCanvasSubSecrets(), listAsks(), listVersions(), listWorkspaceMembers() (+15 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 8 - "react"
Cohesion: 0.16
Nodes (26): AskPanel(), CommentsDrawer(), formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge(), badgeVariants, Card() (+18 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "DiagramStudio.tsx"
Cohesion: 0.19
Nodes (23): ContextMenu(), ShareModal(), ShareModalProps, AlertTitle(), Dialog(), DialogContent(), DialogDescription(), DialogFooter() (+15 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "renderAgentBody"
Cohesion: 0.53
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.04
Nodes (14): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser (+6 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.13
Nodes (22): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls() (+14 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.15
Nodes (23): ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), upsertRecentArtifact(), AppStudio, ArtifactPage() (+15 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (15): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+7 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.14
Nodes (24): DotIconKind, DotMeter(), P, PATTERNS, PokkiLogo(), PokkiWordmark(), CodeChip(), daysLeft() (+16 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.25
Nodes (18): SelectionActionBar(), CardDescription(), CardHeader(), CardTitle(), Field(), FieldLabel(), Table(), TableBody() (+10 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.15
Nodes (20): DotIcon(), Provider, ProviderButtons(), PROVIDERS, initials(), ThemeToggle(), Alert(), AlertDescription() (+12 more)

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
Cohesion: 0.12
Nodes (3): render, store, app

### Community 32 - "agentView.ts"
Cohesion: 0.10
Nodes (25): csv(), EDIT_HINTS, fence(), mdCell(), mdTable(), mediaRef(), miniDiff(), renderApp() (+17 more)

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.08
Nodes (44): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, Button(), buttonVariants, kvRequest() (+36 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 36 - "ArtifactType"
Cohesion: 0.15
Nodes (11): App(), TopBarProps, KIND_MAP, KindInfo, KINDS, getStoredTheme(), RecentArtifactItem, setStoredTheme() (+3 more)

### Community 37 - "src/index.ts"
Cohesion: 0.09
Nodes (38): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+30 more)

### Community 38 - "MediaStudio.tsx"
Cohesion: 0.16
Nodes (4): FieldSeparator(), fieldVariants, Label(), cn

### Community 39 - "commentLines"
Cohesion: 0.28
Nodes (8): agentViewHeader(), anchorLabel(), cardSummary(), commentLines(), deriveSummary(), flat(), oneLine(), toAgentMarkdown()

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 44 - "routes/auth.ts"
Cohesion: 0.19
Nodes (8): createCliToken(), randomToken(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests(), authRouter, hono

### Community 45 - "routes/api.ts"
Cohesion: 0.06
Nodes (32): app, handleWs(), isGrantRole(), resolveAccess(), resolveAuthUserCached(), roleAllows(), workspaceRole(), encodeVerifiedUser() (+24 more)

### Community 46 - "RemotePresenceExtension.ts"
Cohesion: 0.29
Nodes (6): @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, RemotePresenceExtension, remotePresenceKey, @tiptap/pm, @tiptap/react

### Community 47 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "BoardStudio.tsx"
Cohesion: 0.13
Nodes (23): Checkbox(), ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), toggleVariants, AssigneeAvatar(), AVATAR_TONES, BoardStudio() (+15 more)

### Community 50 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 53 - "ArtifactNode.tsx"
Cohesion: 0.15
Nodes (20): getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview(), renderCanvasPortalPreview() (+12 more)

### Community 54 - "worker.test.ts"
Cohesion: 0.11
Nodes (24): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+16 more)

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.14
Nodes (5): Conflict, ALL_MIGRATIONS, fakeSql(), makeDO(), WRITE_TOKEN

### Community 60 - "worker/index.ts"
Cohesion: 0.12
Nodes (16): isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), createTeamCheckout(), findTeamProduct(), PAYING, polar(), polarBase() (+8 more)

### Community 61 - "SlidesStudio"
Cohesion: 0.26
Nodes (14): AccessSection(), SelectContent(), SelectGroup(), SelectItem(), SelectTrigger(), SelectValue(), Switch(), accessFetch() (+6 more)

### Community 62 - "placeComments"
Cohesion: 0.38
Nodes (7): agentViewSection(), anchorAddress(), blockEnd(), fenceEnds(), findAddress(), placeComments(), searchSections()

### Community 63 - "TopBar.tsx"
Cohesion: 0.14
Nodes (16): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+8 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.18
Nodes (18): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+10 more)

### Community 67 - "CommentAnchor"
Cohesion: 0.29
Nodes (12): BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, DiagramStudioProps, DocStudioProps, FormStudioProps, MediaStudioProps (+4 more)

### Community 69 - "web/package.json"
Cohesion: 0.09
Nodes (21): @afa/shared@workspace:*, remark-gfm@^4.0.1, @tiptap/extension-placeholder@^3.35.2, @tiptap/extension-table@^3.35.2, @tiptap/starter-kit@^3.35.2, tw-animate-css@^1.4.0, @univerjs/preset-sheets-core@^1.6.3, @univerjs/presets@^1.6.3 (+13 more)

### Community 72 - "ArtifactComment"
Cohesion: 0.50
Nodes (4): CommentsDrawerProps, AgentViewInput, ArtifactComment, FormResponse

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 587 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `Pokki`, `routes/api.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `lib/auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1053763440860215 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `dependencies`, `lib/api.ts`, `DiagramStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`, `ArtifactType`, `src/index.ts`, `MediaStudio.tsx`, `popover.tsx`, `BoardStudio.tsx`, `progress.tsx`, `ArtifactNode.tsx`, `SlidesStudio`, `TopBar.tsx`, `HomePage.tsx`, `web/package.json`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017543859649122806 - nodes in this community are weakly interconnected._
- **Why does `hono` connect `routes/auth.ts` to `dependencies`, `routes/api.ts`, `worker/index.ts`, `web/package.json`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._