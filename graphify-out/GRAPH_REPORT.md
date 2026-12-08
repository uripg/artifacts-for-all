# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 200 files · ~152,338 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1679 nodes · 4505 edges · 88 communities (64 shown, 24 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1cc66ca1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CanvasStudio.tsx
- src/types.ts
- dependencies
- DiagramStudio.tsx
- compilerOptions
- ArtifactDO
- cli.ts
- agentView.ts
- Pokki
- bench-tokens.mjs
- devDependencies
- access.ts
- components.json
- src/index.ts
- shared/package.json
- cli/package.json
- lib/api.ts
- SlidesStudio.tsx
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
- routes/api.ts
- CanvasStudio.tsx
- pokki
- App.tsx
- react
- src/index.ts
- history.ts
- worker.test.ts
- caps.test.ts
- dots.tsx
- search-api.test.ts
- worker/index.ts
- field.tsx
- routes/api.ts
- sandbox.ts
- schema.ts
- outline.test.ts
- Badge
- web/package.json
- sourceLoc.ts
- CommentAnchor
- agent-view-cache.test.ts
- forwardableKey
- authClient.ts
- applyInPlaceEdit
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- routes/auth.ts
- BoardStudio.tsx
- ArtifactNode.tsx
- DocStudio.tsx
- asks-api.test.ts
- HomePage.tsx
- lib/auth.ts
- context-menu.tsx
- AskMessage
- catalog.test.ts
- Pokki plugin for Claude Code
- exportPptx.ts
- agentView.test.ts
- channel.ts
- pptxgenjs
- exceljs
- @afa/shared@workspace:*
- parse5
- shadcn@^4.24.1
- @tiptap/markdown
- @tiptap/pm
- @tiptap/starter-kit
- @univerjs/presets
- DiagramNode
- yjs@^13.6.24

## God Nodes (most connected - your core abstractions)
1. `Button()` - 77 edges
2. `react` - 66 edges
3. `cn` - 52 edges
4. `DashboardPage()` - 50 edges
5. `ArtifactPage()` - 42 edges
6. `FormStudio()` - 42 edges
7. `Badge()` - 40 edges
8. `ArtifactDO` - 39 edges
9. `lucide-react` - 39 edges
10. `DashboardStudio()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `ArtifactNodeData` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts
- `ArtifactTypeMeta` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts

## Import Cycles
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`

## Communities (88 total, 24 thin omitted)

### Community 0 - "CanvasStudio.tsx"
Cohesion: 0.14
Nodes (18): authHeaders(), createCanvasSubArtifact(), getArtifact(), getCanvasSubSecrets(), ClipKind, freshCopies(), Item, POKKI_CLIP_TYPE (+10 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (111): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+103 more)

### Community 2 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, @polar-sh/sdk@^1.5.0 (+18 more)

### Community 3 - "DiagramStudio.tsx"
Cohesion: 0.16
Nodes (33): AccessSection(), ContextMenuEntry, ShareModal(), ShareModalProps, AlertTitle(), Dialog(), DialogContent(), DialogDescription() (+25 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (12): ArtifactDO, aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError (+4 more)

### Community 6 - "cli.ts"
Cohesion: 0.10
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "agentView.ts"
Cohesion: 0.08
Nodes (38): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines(), csv() (+30 more)

### Community 8 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.08
Nodes (25): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0 (+17 more)

### Community 11 - "access.ts"
Cohesion: 0.09
Nodes (13): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+5 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "src/index.ts"
Cohesion: 0.24
Nodes (8): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix(), renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "lib/api.ts"
Cohesion: 0.09
Nodes (21): DotIcon(), timeAgo(), accessFetch(), addGrant(), createArtifact(), getAccess(), listWorkspaceMembers(), listWorkspacePokkis() (+13 more)

### Community 17 - "SlidesStudio.tsx"
Cohesion: 0.14
Nodes (24): SelectionActionBar(), SelectionActionButton(), ToggleGroup(), askAi(), kvRequest(), editSource(), InPlaceMessage, Picked (+16 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.14
Nodes (21): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), canonical() (+13 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.13
Nodes (24): applyArtifactOps(), listFormResponses(), updateArtifact(), useUndoHistory(), setRenderToken(), setEditSecretForArtifact(), upsertRecentArtifact(), AppStudio (+16 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (17): ArtifactNodeData, ArtifactTypeMeta, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactType, ArtifactTypeSchema (+9 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.15
Nodes (23): DotMeter(), PokkiLogo(), daysLeft(), initials(), DropdownMenuLabel(), createWorkspace(), deletePokki(), listCliTokens() (+15 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.21
Nodes (21): ContextMenu(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), FieldLabel() (+13 more)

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

### Community 32 - "routes/api.ts"
Cohesion: 0.06
Nodes (34): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS (+26 more)

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.15
Nodes (20): ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps, Button(), buttonVariants, Textarea(), CodeNode() (+12 more)

### Community 35 - "App.tsx"
Cohesion: 0.18
Nodes (8): App(), KeyMessage, sandboxKey(), useSandboxKeyBridge(), resolveClientSandboxOrigin(), getStoredTheme(), RecentArtifactItem, setStoredTheme()

### Community 36 - "react"
Cohesion: 0.20
Nodes (9): Progress(), ProgressIndicator(), ProgressTrack(), ToggleGroupContext, ToggleGroupItem(), toggleVariants, class-variance-authority, react (+1 more)

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (36): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+28 more)

### Community 38 - "history.ts"
Cohesion: 0.18
Nodes (10): Change, Collections, diffStep(), Entity, esc(), mergeSteps(), sameJson(), Step (+2 more)

### Community 39 - "worker.test.ts"
Cohesion: 0.18
Nodes (15): renderSig(), signRenderToken(), verifyRenderToken(), decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+7 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 41 - "dots.tsx"
Cohesion: 0.40
Nodes (3): DotIconKind, P, PATTERNS

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 43 - "worker/index.ts"
Cohesion: 0.18
Nodes (10): app, ASKER_ROLE_HEADER, agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS (+2 more)

### Community 44 - "field.tsx"
Cohesion: 0.18
Nodes (4): Field(), FieldSeparator(), fieldVariants, Label()

### Community 45 - "routes/api.ts"
Cohesion: 0.04
Nodes (9): PEER_COLORS, pickColor(), WsAttachment, KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES, serializeKvValue() (+1 more)

### Community 46 - "sandbox.ts"
Cohesion: 0.28
Nodes (4): buildAppHtml(), safeInlineScript(), safeInlineStyle(), sandboxRouter

### Community 47 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "Badge"
Cohesion: 0.14
Nodes (23): AskPanel(), CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge(), badgeVariants (+15 more)

### Community 50 - "web/package.json"
Cohesion: 0.10
Nodes (19): docx@^9.16.2, @fontsource/space-mono@^5.3.1, react-markdown@^10.1.0, @tiptap/extension-task-list@^3.35.2, tw-animate-css@^1.4.0, @ui-sdk/core@0.1.0-beta.24, @univerjs/preset-sheets-core@^1.6.3, license (+11 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "CommentAnchor"
Cohesion: 0.43
Nodes (8): AppStudioProps, DashboardStudioProps, DiagramStudioProps, DocStudioProps, FormStudioProps, ReviewStudioProps, CommentAnchor, PeerPresence

### Community 55 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.12
Nodes (6): Conflict, ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN

### Community 60 - "routes/auth.ts"
Cohesion: 0.12
Nodes (16): createCliToken(), mapUserRow(), resolveAuthUser(), randomHumanCode(), randomToken(), sha256Hex(), Ctx, RATE_LIMIT_PERIOD_SEC (+8 more)

### Community 61 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (21): editable(), SelectionCommands, textSelected(), useSelectionCommands(), AssigneeAvatar(), AVATAR_TONES, BoardStudio(), BoardStudioProps (+13 more)

### Community 62 - "ArtifactNode.tsx"
Cohesion: 0.14
Nodes (21): VersionDrawerProps, ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview(), renderCanvasPortalPreview() (+13 more)

### Community 63 - "DocStudio.tsx"
Cohesion: 0.08
Nodes (29): @tiptap/react@^3.35.2, ExportOption, TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu() (+21 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.19
Nodes (19): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+11 more)

### Community 68 - "lib/auth.ts"
Cohesion: 0.09
Nodes (45): getUserUsage(), getWorkspaceUsage(), TOP_LEVEL_SQL, UserRow, workspaceLimits(), applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+37 more)

### Community 69 - "context-menu.tsx"
Cohesion: 0.05
Nodes (30): react-dom@^19.1.0, @tanstack/react-hotkeys@^0.33.0, bindingOf(), CheatSheetList(), CommandCenter(), groupOf(), Item, KeyHint() (+22 more)

### Community 72 - "Pokki plugin for Claude Code"
Cohesion: 0.50
Nodes (3): Channel (two-way, research preview), Monitor (listening), Pokki plugin for Claude Code

### Community 73 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 74 - "agentView.test.ts"
Cohesion: 0.25
Nodes (7): MediaStudioProps, AgentViewInput, fixtures, tiptap, ArtifactComment, FormResponse, MediaData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 625 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `Pokki`, `worker/index.ts`, `routes/api.ts`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `CanvasStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `CanvasStudio.tsx`, `dependencies`, `DiagramStudio.tsx`, `lib/api.ts`, `SlidesStudio.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`, `App.tsx`, `src/index.ts`, `history.ts`, `field.tsx`, `Badge`, `web/package.json`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `DocStudio.tsx`, `HomePage.tsx`, `context-menu.tsx`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017857142857142856 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `CanvasStudio.tsx` to `CanvasStudio.tsx`, `HomePage.tsx`, `dependencies`, `DiagramStudio.tsx`, `react`, `context-menu.tsx`, `dots.tsx`, `field.tsx`, `Badge`, `web/package.json`, `SlidesStudio.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `DocStudio.tsx`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._