# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 137 files · ~111,385 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1325 nodes · 3523 edges · 60 communities (45 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a77fbc20`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- worker/index.ts
- src/types.ts
- dependencies
- ShareModal.tsx
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- lib/api.ts
- ref_vitest
- devDependencies
- CanvasStudio.tsx
- components.json
- sheet.tsx
- shared/package.json
- cli/package.json
- ArtifactDO.ts
- context-menu.tsx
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
- PeerPresence
- agentView.ts
- react
- pokki
- exportDocx.ts
- worker.test.ts
- src/index.ts
- AppStudio.tsx
- diff.ts
- @polar-sh/sdk
- SlidesStudio.tsx
- pptxgenjs
- FormStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- @tiptap/extension-image
- exportPptx.ts
- HomePage.tsx
- @tiptap/extension-table
- @tiptap/starter-kit
- react-markdown
- access.ts
- DiagramNode
- exceljs
- @tiptap/markdown
- RemotePresenceExtension.ts
- tw-animate-css@^1.4.0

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
10. `ArtifactDO` - 33 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `TopBarProps` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts
- `AuthMeResponse` --references--> `AccountUsage`  [EXTRACTED]
  apps/web/src/lib/api.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (60 total, 15 thin omitted)

### Community 0 - "worker/index.ts"
Cohesion: 0.11
Nodes (24): hono@^4.7.4, app, NO_UPGRADE_HEADER, getUserUsage(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx (+16 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (108): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema (+100 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (27): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource/space-mono@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, lucide-react@^0.487.0, @polar-sh/better-auth@^3.0.0 (+19 more)

### Community 3 - "ShareModal.tsx"
Cohesion: 0.38
Nodes (7): ShareModal(), ShareModalProps, Alert(), AlertDescription(), AlertTitle(), alertVariants, rotateEditSecret()

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (14): ArtifactDO, sha256Hex(), timingSafeEqualHex(), Access model, Architecture, For agents: the CLI, License, Local development and self-hosting (+6 more)

### Community 6 - "cli.ts"
Cohesion: 0.07
Nodes (43): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+35 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.15
Nodes (14): PokkiLogo(), ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent() (+6 more)

### Community 8 - "lib/api.ts"
Cohesion: 0.12
Nodes (25): AccessSection(), Switch(), VersionDrawer(), VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), createArtifact() (+17 more)

### Community 9 - "ref_vitest"
Cohesion: 0.06
Nodes (13): render, store, GRANTS, USERS, Msg, Conflict, board, Board (+5 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "CanvasStudio.tsx"
Cohesion: 0.12
Nodes (27): Button(), buttonVariants, Textarea(), resolveClientSandboxOrigin(), withRenderToken(), CanvasInner(), CanvasStudio(), CanvasStudioProps (+19 more)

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
Cohesion: 0.04
Nodes (9): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+1 more)

### Community 17 - "context-menu.tsx"
Cohesion: 0.07
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.15
Nodes (22): getArtifact(), listFormResponses(), updateArtifact(), setRenderToken(), tokens, setEditSecretForArtifact(), AppStudio, ArtifactPage() (+14 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.12
Nodes (24): drizzle-orm@^0.45.4, AuthMeResponse, account, authSchema, session, user, verification, AuthContext (+16 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (17): KindInfo, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactType, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema (+9 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.12
Nodes (25): DotMeter(), CodeChip(), daysLeft(), formatBytesShort(), timeAgo(), useCopy(), DropdownMenuLabel(), createBillingCheckout() (+17 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.14
Nodes (20): DotIcon(), DotIconKind, P, PATTERNS, PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS (+12 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "web/package.json"
Cohesion: 0.10
Nodes (19): better-auth@^1.7.29, @fontsource-variable/doto@^5.3.1, remark-gfm@^4.0.1, @tiptap/extension-task-list@^3.35.2, @ui-sdk/core@0.1.0-beta.24, @univerjs/presets@^1.6.3, zod@^3.25.0, zod (+11 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "PeerPresence"
Cohesion: 0.40
Nodes (5): TopBarProps, DiagramStudioProps, CommentAnchor, DiagramData, PeerPresence

### Community 32 - "agentView.ts"
Cohesion: 0.07
Nodes (41): agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv() (+33 more)

### Community 33 - "react"
Cohesion: 0.10
Nodes (21): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), FieldSeparator(), fieldVariants, Label() (+13 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 36 - "worker.test.ts"
Cohesion: 0.13
Nodes (18): decodeBase64Bytes(), hmacSha256Base64(), randomHumanCode(), verifyStandardWebhookSignature(), agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta (+10 more)

### Community 37 - "src/index.ts"
Cohesion: 0.06
Nodes (52): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+44 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.14
Nodes (40): ContextMenu(), SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader() (+32 more)

### Community 39 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 41 - "SlidesStudio.tsx"
Cohesion: 0.18
Nodes (12): Badge(), badgeVariants, ScrollArea(), ScrollBar(), Toggle(), uploadAsset(), DiagramNodeCard(), makeTemplateSlide() (+4 more)

### Community 43 - "FormStudio.tsx"
Cohesion: 0.14
Nodes (23): Card(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), Table(), TableBody() (+15 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.10
Nodes (20): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES (+12 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.07
Nodes (24): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate() (+16 more)

### Community 47 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 48 - "HomePage.tsx"
Cohesion: 0.12
Nodes (16): App(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), getRecentArtifacts(), getStoredTheme(), RecentArtifactItem (+8 more)

### Community 52 - "access.ts"
Cohesion: 0.24
Nodes (9): AccessRole, authCache, GrantRole, normalizeEmail(), PokkiAccess, RANK, renderSig(), signRenderToken() (+1 more)

### Community 67 - "RemotePresenceExtension.ts"
Cohesion: 0.29
Nodes (6): @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, RemotePresenceExtension, remotePresenceKey, @tiptap/pm, @tiptap/react

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 508 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `worker/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11092436974789915 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `dependencies`, `ShareModal.tsx`, `src/index.ts`, `AppStudio.tsx`, `SlidesStudio.tsx`, `lib/api.ts`, `SlidesStudio.tsx`, `CanvasStudio.tsx`, `BoardStudio.tsx`, `FormStudio.tsx`, `sheet.tsx`, `HomePage.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `web/package.json`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.01818181818181818 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `dependencies`, `ShareModal.tsx`, `AppStudio.tsx`, `SlidesStudio.tsx`, `SlidesStudio.tsx`, `CanvasStudio.tsx`, `BoardStudio.tsx`, `FormStudio.tsx`, `sheet.tsx`, `HomePage.tsx`, `context-menu.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `web/package.json`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._