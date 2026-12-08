# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 151 files · ~121,196 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1404 nodes · 3702 edges · 68 communities (54 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0071ffcc`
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
- SlidesStudio.tsx
- field.tsx
- edges.test.ts
- devDependencies
- authClient.ts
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
- src/index.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- agentView.ts
- pokki
- exportDocx.ts
- worker.test.ts
- src/index.ts
- FormStudio.tsx
- renderAgentBody
- ArtifactView
- worker/index.ts
- search-api.test.ts
- CommentsDrawer.tsx
- BoardStudio.tsx
- routes/api.ts
- AppStudio.tsx
- access.ts
- outline.test.ts
- sheet.tsx
- Pokki
- AccessSection.tsx
- progress.tsx
- schema.ts
- HomePage.tsx
- App.tsx
- RemotePresenceExtension.ts
- changes.test.ts
- dots.tsx
- doHarness.ts
- DiagramNode
- rateLimit.ts
- asks-api.test.ts
- agentView.test.ts
- do-base-version.test.ts
- do-asks.test.ts
- DiagramStudioProps
- @tiptap/extension-placeholder

## God Nodes (most connected - your core abstractions)
1. `Button()` - 74 edges
2. `react` - 57 edges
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
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `DiagramStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/diagram/DiagramStudio.tsx → packages/shared/src/types.ts
- `AuthContext` --references--> `UserProfile`  [EXTRACTED]
  apps/web/worker/lib/auth.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (68 total, 14 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.14
Nodes (19): AuthContext, createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance (+11 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (114): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+106 more)

### Community 2 - "web/package.json"
Cohesion: 0.05
Nodes (58): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1 (+50 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.12
Nodes (4): AuthMeResponse, createArtifact(), listAsks(), postAsk()

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.19
Nodes (3): ArtifactDO, sha256Hex(), timingSafeEqualHex()

### Community 6 - "cli.ts"
Cohesion: 0.06
Nodes (46): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+38 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.13
Nodes (13): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+5 more)

### Community 8 - "field.tsx"
Cohesion: 0.18
Nodes (3): FieldSeparator(), fieldVariants, Label()

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "Button"
Cohesion: 0.09
Nodes (31): TopBarProps, Button(), buttonVariants, DialogOverlay(), ToggleGroupContext, toggleVariants, Tooltip(), TooltipContent() (+23 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.04
Nodes (3): PEER_COLORS, pickColor(), WsAttachment

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.16
Nodes (21): ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage(), ArtifactPageProps (+13 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.17
Nodes (18): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls(), COLLECTION_ADDRESS, Container (+10 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.12
Nodes (29): DotIcon(), Badge(), badgeVariants, authHeaders(), createCanvasSubArtifact(), getArtifact(), getCanvasSubSecrets(), uploadAsset() (+21 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.14
Nodes (13): BUILTIN_TEMPLATES, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema (+5 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.16
Nodes (23): DotMeter(), CodeChip(), daysLeft(), formatBytesShort(), timeAgo(), useCopy(), DropdownMenuLabel(), createBillingCheckout() (+15 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (18): Provider, ProviderButtons(), PROVIDERS, initials(), ThemeToggle(), Alert(), AlertDescription(), alertVariants (+10 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "src/index.ts"
Cohesion: 0.24
Nodes (8): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), formatAddress(), parseAddress(), PokkiAddress, resolvePrefix(), SlidesData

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
Nodes (44): agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines() (+36 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 36 - "worker.test.ts"
Cohesion: 0.10
Nodes (24): ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser, decodeBase64Bytes(), hmacSha256Base64() (+16 more)

### Community 37 - "src/index.ts"
Cohesion: 0.09
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "FormStudio.tsx"
Cohesion: 0.13
Nodes (52): ContextMenu(), SelectionActionBar(), SelectionActionButton(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), Dialog() (+44 more)

### Community 39 - "renderAgentBody"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 41 - "worker/index.ts"
Cohesion: 0.17
Nodes (15): hono@^4.7.4, app, isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), apiRouter, billingRouter, buildAppHtml() (+7 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.14
Nodes (8): DELETED, FOREIGN, GATED, GRANDCHILD, GRANTED, OPEN, ROOT, USERS

### Community 43 - "CommentsDrawer.tsx"
Cohesion: 0.11
Nodes (29): AskPanel(), AskPanelProps, CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), ShareModal() (+21 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.06
Nodes (28): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate(), askHeaders() (+20 more)

### Community 46 - "AppStudio.tsx"
Cohesion: 0.11
Nodes (16): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, kvRequest(), resolveClientSandboxOrigin(), tokens, withRenderToken() (+8 more)

### Community 47 - "access.ts"
Cohesion: 0.20
Nodes (11): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+3 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 50 - "Pokki"
Cohesion: 0.14
Nodes (12): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+4 more)

### Community 51 - "AccessSection.tsx"
Cohesion: 0.44
Nodes (8): AccessSection(), Switch(), accessFetch(), addGrant(), getAccess(), PokkiAccessSettings, removeGrant(), setRequireSignIn()

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 53 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 54 - "HomePage.tsx"
Cohesion: 0.20
Nodes (10): INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), BillingToggle(), HeroBadge(), HomePage(), HomePageProps (+2 more)

### Community 55 - "App.tsx"
Cohesion: 0.15
Nodes (11): App(), KIND_MAP, KindInfo, KINDS, getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setStoredTheme() (+3 more)

### Community 56 - "RemotePresenceExtension.ts"
Cohesion: 0.25
Nodes (7): @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, RemotePresenceExtension, remotePresenceKey, PeerPresence, @tiptap/pm, @tiptap/react

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 58 - "dots.tsx"
Cohesion: 0.33
Nodes (5): DotIconKind, P, PATTERNS, PokkiLogo(), PokkiWordmark()

### Community 59 - "doHarness.ts"
Cohesion: 0.18
Nodes (6): board, Board, ALL_MIGRATIONS, fakeSql(), makeDO(), WRITE_TOKEN

### Community 61 - "rateLimit.ts"
Cohesion: 0.40
Nodes (5): Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests(), publicWriteLimit()

### Community 66 - "DiagramStudioProps"
Cohesion: 0.67
Nodes (3): DiagramStudioProps, CommentAnchor, DiagramData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 548 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`, `Pokki`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13538461538461538 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `web/package.json`, `SlidesStudio.tsx`, `field.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `popover.tsx`, `src/index.ts`, `FormStudio.tsx`, `CommentsDrawer.tsx`, `BoardStudio.tsx`, `AppStudio.tsx`, `sheet.tsx`, `AccessSection.tsx`, `progress.tsx`, `HomePage.tsx`, `App.tsx`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017241379310344827 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `Button` to `popover.tsx`, `web/package.json`, `FormStudio.tsx`, `SlidesStudio.tsx`, `field.tsx`, `CommentsDrawer.tsx`, `BoardStudio.tsx`, `AppStudio.tsx`, `context-menu.tsx`, `sheet.tsx`, `progress.tsx`, `ArtifactNode.tsx`, `HomePage.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `dots.tsx`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.04734073641145529 - nodes in this community are weakly interconnected._