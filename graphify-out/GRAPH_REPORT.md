# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 135 files · ~108,060 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1299 nodes · 3478 edges · 49 communities (44 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `35f455ab`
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
- og.ts
- package.json
- worker/index.ts
- ArtifactPage.tsx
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
- react
- pokki
- src/index.ts
- worker.test.ts
- AppStudio.tsx
- App.tsx
- FormStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- sha256Hex
- HomePage.tsx
- dots.tsx
- AppStudio.tsx
- diff.ts
- CommentAnchor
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
10. `BoardStudio()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `TopBarProps` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts
- `AuthMeResponse` --references--> `AccountUsage`  [EXTRACTED]
  apps/web/src/lib/api.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (49 total, 5 thin omitted)

### Community 0 - "worker/index.ts"
Cohesion: 0.14
Nodes (19): app, getUserUsage(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit() (+11 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (103): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema (+95 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0 (+22 more)

### Community 3 - "SheetStudio.tsx"
Cohesion: 0.06
Nodes (53): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+45 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.13
Nodes (13): ArtifactDO, timingSafeEqualHex(), Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki (+5 more)

### Community 6 - "cli.ts"
Cohesion: 0.07
Nodes (42): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+34 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.14
Nodes (14): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+6 more)

### Community 8 - "lib/api.ts"
Cohesion: 0.12
Nodes (24): AccessSection(), Switch(), VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), createArtifact(), createCanvasSubArtifact() (+16 more)

### Community 9 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "CanvasStudio.tsx"
Cohesion: 0.13
Nodes (26): Button(), buttonVariants, Textarea(), withRenderToken(), CanvasStudio(), CanvasStudioProps, isNodeInsidePage(), JumpAnchorTarget (+18 more)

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
Nodes (7): PEER_COLORS, pickColor(), WsAttachment, decodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser

### Community 18 - "og.ts"
Cohesion: 0.28
Nodes (6): agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.19
Nodes (17): AuthContext, createCliToken(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+9 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.06
Nodes (49): VersionDrawer(), getArtifact(), listFormResponses(), updateArtifact(), setRenderToken(), tokens, setEditSecretForArtifact(), upsertRecentArtifact() (+41 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.10
Nodes (19): RecentArtifactItem, AgentViewInput, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactComment, ArtifactType (+11 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.12
Nodes (23): DotMeter(), PokkiLogo(), daysLeft(), initials(), timeAgo(), DropdownMenuLabel(), DropdownMenuSeparator(), deletePokki() (+15 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (20): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert(), AlertDescription() (+12 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "web/package.json"
Cohesion: 0.08
Nodes (23): @afa/shared@workspace:*, better-auth@^1.7.29, docx@^9.16.2, @fontsource/space-mono@^5.3.1, @polar-sh/better-auth@^3.0.0, pptxgenjs@^4.0.1, react-dom@^19.1.0, yjs@^13.6.24 (+15 more)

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

### Community 33 - "react"
Cohesion: 0.22
Nodes (7): DialogOverlay(), ToggleGroupContext, Toggle(), toggleVariants, class-variance-authority, react, @ui-sdk/react

### Community 35 - "src/index.ts"
Cohesion: 0.09
Nodes (21): @tiptap/extension-image@^3.35.2, @tiptap/extension-placeholder@^3.35.2, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/extension-task-list@^3.35.2, @tiptap/markdown@^3.35.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2 (+13 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.12
Nodes (22): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+14 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.18
Nodes (38): ContextMenu(), SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogFooter(), DialogHeader(), DialogTitle() (+30 more)

### Community 42 - "App.tsx"
Cohesion: 0.31
Nodes (3): App(), getStoredTheme(), setStoredTheme()

### Community 43 - "FormStudio.tsx"
Cohesion: 0.09
Nodes (41): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), ShareModal(), ShareModalProps, AlertTitle() (+33 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.07
Nodes (24): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), encodeVerifiedUser(), isPokkiOwner() (+16 more)

### Community 46 - "sha256Hex"
Cohesion: 0.06
Nodes (11): sha256Hex(), render, store, Conflict, board, Board, fakeSql(), makeDO() (+3 more)

### Community 48 - "HomePage.tsx"
Cohesion: 0.18
Nodes (16): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+8 more)

### Community 49 - "dots.tsx"
Cohesion: 0.33
Nodes (4): DotIcon(), DotIconKind, P, PATTERNS

### Community 50 - "AppStudio.tsx"
Cohesion: 0.08
Nodes (16): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, FieldSeparator(), fieldVariants, Label(), Separator() (+8 more)

### Community 52 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 54 - "CommentAnchor"
Cohesion: 0.40
Nodes (5): TopBarProps, DiagramStudioProps, CommentAnchor, DiagramData, PeerPresence

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 491 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `dependencies`, `SheetStudio.tsx`, `SlidesStudio.tsx`, `lib/api.ts`, `CanvasStudio.tsx`, `sheet.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `web/package.json`, `progress.tsx`, `src/index.ts`, `AppStudio.tsx`, `App.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `HomePage.tsx`, `AppStudio.tsx`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `worker/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14022988505747128 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.01904761904761905 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `CanvasStudio.tsx` to `react`, `dependencies`, `AppStudio.tsx`, `SlidesStudio.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `sheet.tsx`, `HomePage.tsx`, `dots.tsx`, `AppStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `web/package.json`, `progress.tsx`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._