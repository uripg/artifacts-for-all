# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 133 files · ~105,425 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1264 nodes · 3414 edges · 63 communities (47 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `12c11cf0`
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
- AppStudio.tsx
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
- lib/api.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- agentView.ts
- src/utils.ts
- pokki
- web/package.json
- worker.test.ts
- progress.tsx
- ReviewStudio.tsx
- dots.tsx
- Badge
- @fontsource-variable/doto@^5.3.1
- App.tsx
- FormStudio.tsx
- BoardStudio.tsx
- resolveAccess
- sha256Hex
- exportDocx.ts
- HomePage.tsx
- ArtifactType
- toggle-group.tsx
- agentView.test.ts
- diff.ts
- @tiptap/starter-kit
- better-auth
- @fontsource-variable/space-grotesk@^5.3.1
- @polar-sh/better-auth
- @polar-sh/sdk
- @tiptap/extension-placeholder
- @tiptap/extension-task-item
- DiagramNode
- tw-animate-css@^1.4.0
- @ui-sdk/core@0.1.0-beta.24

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
- `TopBarProps` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (63 total, 16 thin omitted)

### Community 0 - "worker/index.ts"
Cohesion: 0.15
Nodes (17): app, agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS, isLocalHost() (+9 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (102): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema (+94 more)

### Community 2 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, @afa/shared@workspace:*, cn@^0.5.2, lucide-react@^0.487.0, pptxgenjs@^4.0.1, react@^19.1.0, react-markdown@^10.1.0, @tiptap/extension-table@^3.35.2 (+18 more)

### Community 3 - "SheetStudio.tsx"
Cohesion: 0.09
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.13
Nodes (14): ArtifactDO, sha256Hex(), timingSafeEqualHex(), Access model, Architecture, For agents: the CLI, License, Local development and self-hosting (+6 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (27): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+19 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.12
Nodes (19): TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+11 more)

### Community 8 - "AppStudio.tsx"
Cohesion: 0.09
Nodes (15): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, DialogOverlay(), kvRequest(), resolveClientSandboxOrigin(), AppStudioProps (+7 more)

### Community 9 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "CanvasStudio.tsx"
Cohesion: 0.11
Nodes (29): Button(), buttonVariants, Textarea(), tokens, withRenderToken(), CanvasStudio(), CanvasStudioProps, isNodeInsidePage() (+21 more)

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
Nodes (14): PEER_COLORS, pickColor(), WsAttachment, decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+6 more)

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.13
Nodes (27): ExportOption, getArtifact(), listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage() (+19 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.10
Nodes (29): hono@^4.7.4, AuthMeResponse, AuthContext, createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow (+21 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.20
Nodes (9): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, defaultArtifactData(), SheetDataSchema (+1 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.15
Nodes (19): DotMeter(), PokkiLogo(), daysLeft(), initials(), timeAgo(), DropdownMenuLabel(), deletePokki(), listCliTokens() (+11 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.17
Nodes (19): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert(), AlertDescription() (+11 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "lib/api.ts"
Cohesion: 0.12
Nodes (24): AccessSection(), Switch(), VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), createArtifact(), createCanvasSubArtifact() (+16 more)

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
Nodes (38): DiagramStudioProps, agentViewHeader(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS (+30 more)

### Community 33 - "src/utils.ts"
Cohesion: 0.19
Nodes (14): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls(), Container, FORBIDDEN_KEYS (+6 more)

### Community 35 - "web/package.json"
Cohesion: 0.10
Nodes (19): exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, react-dom@^19.1.0, remark-gfm@^4.0.1, shadcn@^4.24.1, @tiptap/extension-image@^3.35.2, @univerjs/preset-sheets-core@^1.6.3, license (+11 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.12
Nodes (22): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+14 more)

### Community 37 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 38 - "ReviewStudio.tsx"
Cohesion: 0.14
Nodes (38): ContextMenu(), SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogFooter(), DialogHeader(), DialogTitle() (+30 more)

### Community 39 - "dots.tsx"
Cohesion: 0.33
Nodes (4): DotIcon(), DotIconKind, P, PATTERNS

### Community 40 - "Badge"
Cohesion: 0.19
Nodes (15): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge(), badgeVariants, FieldSeparator() (+7 more)

### Community 42 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 43 - "FormStudio.tsx"
Cohesion: 0.12
Nodes (29): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+21 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 45 - "resolveAccess"
Cohesion: 0.18
Nodes (18): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), accessGate(), createCanvasSubArtifact() (+10 more)

### Community 46 - "sha256Hex"
Cohesion: 0.07
Nodes (8): render, store, Conflict, board, Board, fakeSql(), makeDO(), WRITE_TOKEN

### Community 47 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 48 - "HomePage.tsx"
Cohesion: 0.19
Nodes (15): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+7 more)

### Community 49 - "ArtifactType"
Cohesion: 0.22
Nodes (9): KIND_MAP, KindInfo, KINDS, RecentArtifactItem, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE (+1 more)

### Community 50 - "toggle-group.tsx"
Cohesion: 0.43
Nodes (5): class-variance-authority@^0.7.1, ToggleGroupContext, Toggle(), toggleVariants, class-variance-authority

### Community 51 - "agentView.test.ts"
Cohesion: 0.33
Nodes (5): AgentViewInput, fixtures, tiptap, ArtifactComment, FormResponse

### Community 52 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 478 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.019230769230769232 - nodes in this community are weakly interconnected._
- **Why does `react` connect `CanvasStudio.tsx` to `dependencies`, `SheetStudio.tsx`, `SlidesStudio.tsx`, `AppStudio.tsx`, `sheet.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `lib/api.ts`, `popover.tsx`, `web/package.json`, `progress.tsx`, `ReviewStudio.tsx`, `Badge`, `App.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `HomePage.tsx`, `toggle-group.tsx`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `CanvasStudio.tsx` to `dependencies`, `web/package.json`, `SheetStudio.tsx`, `ReviewStudio.tsx`, `SlidesStudio.tsx`, `Badge`, `AppStudio.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `sheet.tsx`, `HomePage.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `lib/api.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `SheetStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08780487804878048 - nodes in this community are weakly interconnected._