# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 115 files · ~91,985 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1080 nodes · 2991 edges · 48 communities (36 shown, 12 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5e722115`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CanvasStudio.tsx
- src/types.ts
- web/package.json
- SheetStudio.tsx
- compilerOptions
- ArtifactDO
- PeerPresence
- SlidesStudio.tsx
- routes/api.ts
- betterAuth.ts
- devDependencies
- dependencies
- components.json
- cli.ts
- shared/package.json
- cli/package.json
- worker.test.ts
- lib/api.ts
- package.json
- SheetStudio.tsx
- src/index.ts
- shared.test.ts
- schema.ts
- exportDocx.ts
- allowBuilds
- authClient.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- Badge
- ArtifactType
- ArtifactDO.ts
- pokki
- sheet.tsx
- CommentsDrawer.tsx
- templates.ts
- exportPptx.ts
- progress.tsx
- @tiptap/extension-placeholder
- @tiptap/extension-table
- @tiptap/extension-task-list
- @ui-sdk/core@0.1.0-beta.24
- zod@^3.25.0
- DiagramNode

## God Nodes (most connected - your core abstractions)
1. `Button()` - 62 edges
2. `react` - 53 edges
3. `cn` - 47 edges
4. `FormStudio()` - 42 edges
5. `Badge()` - 42 edges
6. `DashboardStudio()` - 37 edges
7. `HomePage()` - 35 edges
8. `ArtifactPage()` - 35 edges
9. `lucide-react` - 34 edges
10. `BoardStudio()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `AuthContext` --references--> `UserProfile`  [EXTRACTED]
  apps/web/worker/lib/auth.ts → packages/shared/src/types.ts
- `TopBarProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `StudioDefinition` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/pages/HomePage.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (48 total, 12 thin omitted)

### Community 0 - "CanvasStudio.tsx"
Cohesion: 0.06
Nodes (118): ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, Button() (+110 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (102): AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode, ArtifactCanvasNodeSchema (+94 more)

### Community 2 - "web/package.json"
Cohesion: 0.09
Nodes (21): react-dom@^19.1.0, remark-gfm@^4.0.1, @tiptap/extension-image@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/starter-kit@^3.35.2, tw-animate-css@^1.4.0, @univerjs/presets@^1.6.3, yjs@^13.6.24 (+13 more)

### Community 3 - "SheetStudio.tsx"
Cohesion: 0.15
Nodes (20): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), colLetterToIndex(), fromUniverStyle() (+12 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.14
Nodes (12): ArtifactDO, Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types (+4 more)

### Community 6 - "PeerPresence"
Cohesion: 0.12
Nodes (23): AppStudioProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, DiagramStudioProps, DocStudioProps, FormStudioProps (+15 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.13
Nodes (16): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+8 more)

### Community 8 - "routes/api.ts"
Cohesion: 0.06
Nodes (20): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), encodeVerifiedUser(), isPokkiOwner() (+12 more)

### Community 9 - "betterAuth.ts"
Cohesion: 0.19
Nodes (17): AuthContext, createCliToken(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+9 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource-variable/inter@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0 (+20 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "cli.ts"
Cohesion: 0.13
Nodes (18): apiJson(), authWriteHeaders(), formatBytes(), getConfigPath(), guessMimeType(), loadConfig(), main(), numFlag() (+10 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "worker.test.ts"
Cohesion: 0.18
Nodes (16): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+8 more)

### Community 18 - "lib/api.ts"
Cohesion: 0.06
Nodes (73): App(), AccessSection(), ShareModal(), ShareModalProps, ExportOption, Alert(), AlertDescription(), AlertTitle() (+65 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "SheetStudio.tsx"
Cohesion: 0.24
Nodes (12): applyWorkbookMode(), computeRangeViewportRect(), getMainGridCanvas(), getPeerSheetLocation(), isMutatingSheetCommand(), isSameSheet(), LocalSheetSelection, READ_ONLY_MUTATION_KEYWORDS (+4 more)

### Community 21 - "src/index.ts"
Cohesion: 0.14
Nodes (20): app, getUserUsage(), randomHumanCode(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS (+12 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (16): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, defaultArtifactData(), parseArtifactData() (+8 more)

### Community 23 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 24 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.29
Nodes (6): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Setup

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "Badge"
Cohesion: 0.18
Nodes (19): Badge(), badgeVariants, getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview() (+11 more)

### Community 32 - "ArtifactType"
Cohesion: 0.40
Nodes (5): TopBarProps, StudioDefinition, ArtifactNodeData, ArtifactTypeMeta, ArtifactType

### Community 33 - "ArtifactDO.ts"
Cohesion: 0.04
Nodes (13): PEER_COLORS, pickColor(), WsAttachment, decodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser, KV_MAX_KEY_LENGTH (+5 more)

### Community 36 - "CommentsDrawer.tsx"
Cohesion: 0.20
Nodes (15): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Tabs(), TabsList(), tabsListVariants (+7 more)

### Community 37 - "templates.ts"
Cohesion: 0.40
Nodes (4): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE

### Community 39 - "exportPptx.ts"
Cohesion: 0.47
Nodes (5): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesStudioProps, SlidesData

### Community 40 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `CanvasStudio.tsx` to `web/package.json`, `sheet.tsx`, `CommentsDrawer.tsx`, `popover.tsx`, `SlidesStudio.tsx`, `progress.tsx`, `dependencies`, `context-menu.tsx`, `lib/api.ts`, `SheetStudio.tsx`, `Badge`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `CanvasStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05980557903634827 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `src/index.ts`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.019230769230769232 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `CanvasStudio.tsx` to `web/package.json`, `sheet.tsx`, `CommentsDrawer.tsx`, `popover.tsx`, `SlidesStudio.tsx`, `progress.tsx`, `dependencies`, `context-menu.tsx`, `lib/api.ts`, `Badge`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._