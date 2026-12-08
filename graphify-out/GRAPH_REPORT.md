# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 144 files · ~116,500 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1364 nodes · 3628 edges · 73 communities (49 shown, 24 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f17db78b`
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
- web/package.json
- devDependencies
- SlidesStudio.tsx
- components.json
- Button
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
- HomePage.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- field.tsx
- agentView.ts
- pokki
- exportDocx.ts
- worker.test.ts
- src/index.ts
- AppStudio.tsx
- diff.ts
- react
- worker/index.ts
- RemotePresenceExtension.ts
- FormStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- App.tsx
- exportPptx.ts
- outline.test.ts
- agent-view-cache.test.ts
- @fontsource-variable/doto@^5.3.1
- access.ts
- progress.tsx
- DiagramStudioProps
- dots.tsx
- sheet.tsx
- react-dom
- shadcn@^4.24.1
- ArtifactView
- doHarness.ts
- DiagramNode
- @tiptap/extension-image
- asks-api.test.ts
- agentView.test.ts
- do-asks.test.ts
- do-ops.test.ts
- do-base-version.test.ts
- @tiptap/extension-table
- @tiptap/markdown
- @ui-sdk/core@0.1.0-beta.24
- yjs@^13.6.24
- zod@^3.25.0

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
10. `ArtifactDO` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `DiagramStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/diagram/DiagramStudio.tsx → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `AuthContext` --references--> `UserProfile`  [EXTRACTED]
  apps/web/worker/lib/auth.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (73 total, 24 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.11
Nodes (26): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, AuthContext, createCliToken() (+18 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (115): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+107 more)

### Community 2 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, better-auth@^1.7.29, cn@^0.5.2, exceljs@^4.4.0, lucide-react@^0.487.0, @polar-sh/better-auth@^3.0.0, @polar-sh/sdk@^1.5.0, pptxgenjs@^4.0.1 (+18 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.09
Nodes (16): accessFetch(), addGrant(), authHeaders(), clearFormResponses(), createArtifact(), createCanvasSubArtifact(), getAccess(), getArtifact() (+8 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (15): ArtifactDO, sha256Hex(), timingSafeEqualHex(), Access model, Architecture, For agents: the CLI, License, Local development and self-hosting (+7 more)

### Community 6 - "cli.ts"
Cohesion: 0.06
Nodes (45): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+37 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.13
Nodes (17): ExportOption, TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent() (+9 more)

### Community 8 - "web/package.json"
Cohesion: 0.10
Nodes (19): @afa/shared@workspace:*, @fontsource/space-mono@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, react-markdown@^10.1.0, @tiptap/extension-task-list@^3.35.2, @tiptap/starter-kit@^3.35.2, @univerjs/presets@^1.6.3, @afa/shared (+11 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "SlidesStudio.tsx"
Cohesion: 0.17
Nodes (7): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, makeTemplateSlide(), SlidesStudioProps, THEMES

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "Button"
Cohesion: 0.13
Nodes (21): Button(), buttonVariants, resolveClientSandboxOrigin(), withRenderToken(), CanvasInner(), CanvasStudio(), CanvasStudioProps, isNodeInsidePage() (+13 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.04
Nodes (9): PEER_COLORS, pickColor(), WsAttachment, KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES, serializeKvValue() (+1 more)

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.14
Nodes (23): formatAnchorLabel(), formatTimecodeShort(), listFormResponses(), updateArtifact(), setRenderToken(), tokens, setEditSecretForArtifact(), AppStudio (+15 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.17
Nodes (18): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls(), COLLECTION_ADDRESS, Container (+10 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.10
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (16): RecentArtifactItem, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactType, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema (+8 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.14
Nodes (20): PokkiLogo(), daysLeft(), timeAgo(), DropdownMenuLabel(), deletePokki(), listCliTokens(), listMyPokkis(), logout() (+12 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (21): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle(), Alert() (+13 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "HomePage.tsx"
Cohesion: 0.21
Nodes (15): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+7 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "field.tsx"
Cohesion: 0.18
Nodes (4): FieldSeparator(), fieldVariants, Label(), Separator()

### Community 32 - "agentView.ts"
Cohesion: 0.07
Nodes (41): agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv() (+33 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 36 - "worker.test.ts"
Cohesion: 0.13
Nodes (18): ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser, decodeBase64Bytes(), hmacSha256Base64() (+10 more)

### Community 37 - "src/index.ts"
Cohesion: 0.08
Nodes (39): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+31 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.15
Nodes (38): AccessSection(), ContextMenu(), SelectionActionBar(), SelectionActionButton(), DialogFooter(), Field(), FieldLabel(), Input() (+30 more)

### Community 39 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 40 - "react"
Cohesion: 0.11
Nodes (31): class-variance-authority@^0.7.1, AskPanel(), AskPanelProps, CommentsDrawer(), CommentsDrawerProps, hasAnchor(), Badge(), badgeVariants (+23 more)

### Community 41 - "worker/index.ts"
Cohesion: 0.15
Nodes (19): hono@^4.7.4, app, isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit() (+11 more)

### Community 42 - "RemotePresenceExtension.ts"
Cohesion: 0.25
Nodes (7): @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, RemotePresenceExtension, remotePresenceKey, PeerPresence, @tiptap/pm, @tiptap/react

### Community 43 - "FormStudio.tsx"
Cohesion: 0.14
Nodes (29): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+21 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.11
Nodes (18): Checkbox(), AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme (+10 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.07
Nodes (28): handleWs(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate(), apiRouter, askHeaders() (+20 more)

### Community 46 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 47 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 48 - "outline.test.ts"
Cohesion: 0.32
Nodes (5): MIGRATIONS, ROOT, seedOwner(), tree(), uid()

### Community 51 - "access.ts"
Cohesion: 0.18
Nodes (12): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+4 more)

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 53 - "DiagramStudioProps"
Cohesion: 0.67
Nodes (3): DiagramStudioProps, CommentAnchor, DiagramData

### Community 54 - "dots.tsx"
Cohesion: 0.29
Nodes (5): DotIcon(), DotIconKind, DotMeter(), P, PATTERNS

### Community 59 - "doHarness.ts"
Cohesion: 0.25
Nodes (3): fakeSql(), makeDO(), WRITE_TOKEN

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 524 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `dependencies`, `SlidesStudio.tsx`, `web/package.json`, `SlidesStudio.tsx`, `Button`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `HomePage.tsx`, `field.tsx`, `popover.tsx`, `src/index.ts`, `AppStudio.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `App.tsx`, `progress.tsx`, `sheet.tsx`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11083743842364532 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017094017094017096 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `popover.tsx`, `dependencies`, `AppStudio.tsx`, `SlidesStudio.tsx`, `web/package.json`, `SlidesStudio.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `Button`, `context-menu.tsx`, `progress.tsx`, `DashboardPage.tsx`, `dots.tsx`, `sheet.tsx`, `CliAuthPage.tsx`, `ArtifactNode.tsx`, `HomePage.tsx`, `field.tsx`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._