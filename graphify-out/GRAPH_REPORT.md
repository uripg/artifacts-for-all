# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 136 files · ~109,777 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1318 nodes · 3510 edges · 60 communities (47 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `59c85d01`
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
- web/package.json
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- progress.tsx
- agentView.ts
- Badge
- pokki
- exportDocx.ts
- worker.test.ts
- src/utils.ts
- AppStudio.tsx
- AccessSection.tsx
- authClient.ts
- App.tsx
- FormStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- sha256Hex
- exportPptx.ts
- HomePage.tsx
- react-dom
- field.tsx
- react-markdown
- diff.ts
- shadcn@^4.24.1
- CommentAnchor
- @tiptap/extension-placeholder
- @ui-sdk/core@0.1.0-beta.24
- @univerjs/preset-sheets-core
- yjs@^13.6.24
- DiagramNode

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
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `TopBarProps` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts
- `AuthMeResponse` --references--> `UserProfile`  [EXTRACTED]
  apps/web/src/lib/api.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (60 total, 13 thin omitted)

### Community 0 - "worker/index.ts"
Cohesion: 0.17
Nodes (16): app, getUserUsage(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, apiRouter (+8 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (108): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema (+100 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4 (+20 more)

### Community 3 - "SheetStudio.tsx"
Cohesion: 0.09
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (12): ArtifactDO, Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types (+4 more)

### Community 6 - "cli.ts"
Cohesion: 0.07
Nodes (42): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+34 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.12
Nodes (19): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+11 more)

### Community 8 - "lib/api.ts"
Cohesion: 0.13
Nodes (21): VersionDrawerProps, authHeaders(), clearFormResponses(), createArtifact(), createCanvasSubArtifact(), getArtifact(), getCanvasSubSecrets(), listVersions() (+13 more)

### Community 9 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "CanvasStudio.tsx"
Cohesion: 0.11
Nodes (30): Button(), buttonVariants, Textarea(), resolveClientSandboxOrigin(), tokens, withRenderToken(), CanvasInner(), CanvasStudio() (+22 more)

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
Nodes (8): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.18
Nodes (19): listFormResponses(), setRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage(), ArtifactPageProps, BoardStudio, buildStandaloneCanvasHtml() (+11 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.18
Nodes (18): AuthContext, createCliToken(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+10 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.10
Nodes (19): AgentViewInput, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactComment, ArtifactType, ArtifactTypeSchema (+11 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.12
Nodes (22): DotIcon(), DotIconKind, DotMeter(), P, PATTERNS, PokkiLogo(), deletePokki(), listCliTokens() (+14 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (21): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle(), Alert() (+13 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "web/package.json"
Cohesion: 0.09
Nodes (21): exceljs@^4.4.0, @polar-sh/sdk@^1.5.0, pptxgenjs@^4.0.1, remark-gfm@^4.0.1, @tiptap/extension-table@^3.35.2, @tiptap/pm@^3.35.2, tw-animate-css@^1.4.0, zod@^3.25.0 (+13 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 32 - "agentView.ts"
Cohesion: 0.07
Nodes (40): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS (+32 more)

### Community 33 - "Badge"
Cohesion: 0.17
Nodes (17): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge(), badgeVariants, Tabs() (+9 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 36 - "worker.test.ts"
Cohesion: 0.13
Nodes (22): renderSig(), signRenderToken(), verifyRenderToken(), decodeBase64Bytes(), hmacSha256Base64(), randomHumanCode(), timingSafeEqualHex(), verifyStandardWebhookSignature() (+14 more)

### Community 37 - "src/utils.ts"
Cohesion: 0.19
Nodes (17): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), COLLECTION_ADDRESS, Container, duplicateId() (+9 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.11
Nodes (42): ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, DialogFooter() (+34 more)

### Community 39 - "AccessSection.tsx"
Cohesion: 0.40
Nodes (7): AccessSection(), Switch(), accessFetch(), addGrant(), getAccess(), removeGrant(), setRequireSignIn()

### Community 41 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 42 - "App.tsx"
Cohesion: 0.23
Nodes (6): App(), getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setStoredTheme(), upsertRecentArtifact()

### Community 43 - "FormStudio.tsx"
Cohesion: 0.13
Nodes (31): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+23 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.15
Nodes (18): Checkbox(), AssigneeAvatar(), AVATAR_TONES, BoardStudio(), BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph() (+10 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.06
Nodes (33): handleWs(), AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess (+25 more)

### Community 46 - "sha256Hex"
Cohesion: 0.05
Nodes (12): sha256Hex(), render, store, Msg, Conflict, board, Board, fakeSql() (+4 more)

### Community 47 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 48 - "HomePage.tsx"
Cohesion: 0.16
Nodes (17): daysLeft(), formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), timeAgo(), useCopy() (+9 more)

### Community 50 - "field.tsx"
Cohesion: 0.17
Nodes (5): FieldLabel(), FieldSeparator(), fieldVariants, Label(), Separator()

### Community 52 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 54 - "CommentAnchor"
Cohesion: 0.40
Nodes (5): TopBarProps, DiagramStudioProps, CommentAnchor, DiagramData, PeerPresence

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 504 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `CanvasStudio.tsx` to `dependencies`, `SheetStudio.tsx`, `SlidesStudio.tsx`, `lib/api.ts`, `sheet.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `web/package.json`, `progress.tsx`, `Badge`, `AppStudio.tsx`, `AccessSection.tsx`, `popover.tsx`, `App.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `HomePage.tsx`, `field.tsx`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.01818181818181818 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `CanvasStudio.tsx` to `Badge`, `dependencies`, `AppStudio.tsx`, `SlidesStudio.tsx`, `popover.tsx`, `AccessSection.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `sheet.tsx`, `HomePage.tsx`, `context-menu.tsx`, `field.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `web/package.json`, `progress.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `SheetStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08780487804878048 - nodes in this community are weakly interconnected._