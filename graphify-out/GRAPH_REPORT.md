# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 132 files · ~103,430 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1239 nodes · 3413 edges · 60 communities (48 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `46759506`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- routes/api.ts
- src/types.ts
- dependencies
- SheetStudio.tsx
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- diff.ts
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
- exportPptx.ts
- pokki
- web/package.json
- worker.test.ts
- progress.tsx
- AppStudio.tsx
- dots.tsx
- react
- field.tsx
- App.tsx
- FormStudio.tsx
- BoardStudio.tsx
- og.ts
- sha256Hex
- exportDocx.ts
- HomePage.tsx
- CommentAnchor
- ReviewStudio.tsx
- sandbox.ts
- exceljs
- authClient.ts
- pptxgenjs
- react-markdown
- @fontsource-variable/space-grotesk@^5.3.1
- @polar-sh/sdk
- @tiptap/extension-placeholder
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

## Communities (60 total, 12 thin omitted)

### Community 0 - "routes/api.ts"
Cohesion: 0.05
Nodes (45): app, handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), encodeVerifiedUser() (+37 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (80): DiagramNodePayload, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema (+72 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource/space-mono@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, react@^19.1.0 (+21 more)

### Community 3 - "SheetStudio.tsx"
Cohesion: 0.08
Nodes (38): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+30 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.14
Nodes (12): ArtifactDO, Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types (+4 more)

### Community 6 - "cli.ts"
Cohesion: 0.12
Nodes (25): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+17 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.09
Nodes (29): TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+21 more)

### Community 8 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 9 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "CanvasStudio.tsx"
Cohesion: 0.11
Nodes (25): Button(), buttonVariants, DialogOverlay(), Textarea(), CanvasStudio(), CanvasStudioProps, isNodeInsidePage(), JumpAnchorTarget (+17 more)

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

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.12
Nodes (28): ExportOption, VersionDrawerProps, getArtifact(), listFormResponses(), updateArtifact(), setRenderToken(), tokens, withRenderToken() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.12
Nodes (26): AuthContext, createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance (+18 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.13
Nodes (14): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+6 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.12
Nodes (22): DotIcon(), PokkiLogo(), daysLeft(), timeAgo(), DropdownMenuLabel(), createArtifact(), deletePokki(), listCliTokens() (+14 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (20): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle(), Alert() (+12 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "lib/api.ts"
Cohesion: 0.13
Nodes (21): accessFetch(), addGrant(), authHeaders(), AuthMeResponse, clearFormResponses(), createCanvasSubArtifact(), getAccess(), getCanvasSubSecrets() (+13 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.25
Nodes (7): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 32 - "agentView.ts"
Cohesion: 0.07
Nodes (41): agentViewHeader(), AgentViewInput, anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS (+33 more)

### Community 33 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 35 - "web/package.json"
Cohesion: 0.09
Nodes (21): @fontsource-variable/doto@^5.3.1, shadcn@^4.24.1, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-list@^3.35.2, @tiptap/markdown@^3.35.2, @tiptap/starter-kit@^3.35.2, @ui-sdk/core@0.1.0-beta.24, zod@^3.25.0 (+13 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.10
Nodes (27): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+19 more)

### Community 37 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 38 - "AppStudio.tsx"
Cohesion: 0.20
Nodes (37): AccessSection(), ContextMenu(), SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogFooter(), DialogHeader() (+29 more)

### Community 39 - "dots.tsx"
Cohesion: 0.33
Nodes (4): DotIconKind, DotMeter(), P, PATTERNS

### Community 40 - "react"
Cohesion: 0.14
Nodes (21): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge(), badgeVariants, ScrollArea() (+13 more)

### Community 41 - "field.tsx"
Cohesion: 0.14
Nodes (5): FieldSeparator(), fieldVariants, Label(), ToggleGroupContext, cn

### Community 42 - "App.tsx"
Cohesion: 0.20
Nodes (8): App(), KindInfo, getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setStoredTheme(), upsertRecentArtifact(), ArtifactType

### Community 43 - "FormStudio.tsx"
Cohesion: 0.12
Nodes (23): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+15 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 45 - "og.ts"
Cohesion: 0.28
Nodes (6): agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS

### Community 46 - "sha256Hex"
Cohesion: 0.10
Nodes (3): render, store, Conflict

### Community 47 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 48 - "HomePage.tsx"
Cohesion: 0.23
Nodes (15): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+7 more)

### Community 49 - "CommentAnchor"
Cohesion: 0.67
Nodes (3): DiagramStudioProps, CommentAnchor, DiagramData

### Community 50 - "ReviewStudio.tsx"
Cohesion: 0.20
Nodes (7): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, computeLineDiff(), DiffLine, ReviewStudioProps

### Community 51 - "sandbox.ts"
Cohesion: 0.42
Nodes (7): isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), buildAppHtml(), safeInlineScript(), safeInlineStyle(), sandboxRouter

### Community 53 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `dependencies`, `SheetStudio.tsx`, `SlidesStudio.tsx`, `CanvasStudio.tsx`, `sheet.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `popover.tsx`, `web/package.json`, `progress.tsx`, `AppStudio.tsx`, `field.tsx`, `App.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `HomePage.tsx`, `ReviewStudio.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `routes/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.051715309779825906 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `routes/api.ts`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.024390243902439025 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `field.tsx` to `dependencies`, `web/package.json`, `progress.tsx`, `AppStudio.tsx`, `dots.tsx`, `react`, `SlidesStudio.tsx`, `CanvasStudio.tsx`, `FormStudio.tsx`, `sheet.tsx`, `BoardStudio.tsx`, `HomePage.tsx`, `context-menu.tsx`, `ReviewStudio.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `popover.tsx`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Should `SheetStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07535460992907801 - nodes in this community are weakly interconnected._