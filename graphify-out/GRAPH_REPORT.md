# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 121 files · ~94,944 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1110 nodes · 3185 edges · 56 communities (37 shown, 19 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `de06b4eb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- react
- src/types.ts
- web/package.json
- src/index.ts
- compilerOptions
- ArtifactDO
- FormStudio.tsx
- SlidesStudio.tsx
- routes/api.ts
- betterAuth.ts
- devDependencies
- dependencies
- components.json
- ReviewStudio.tsx
- shared/package.json
- cli/package.json
- worker/index.ts
- lib/api.ts
- package.json
- AccessSection.tsx
- SlidesStudio.tsx
- shared.test.ts
- DashboardPage.tsx
- Badge
- allowBuilds
- schema.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- CanvasStudio.tsx
- ArtifactPage.tsx
- BoardStudio.tsx
- pokki
- exportDocx.ts
- worker.test.ts
- exportPptx.ts
- CommentAnchor
- progress.tsx
- @tiptap/extension-table
- react-markdown
- @afa/shared@workspace:*
- better-auth
- docx
- @fontsource/space-mono@^5.3.1
- pptxgenjs
- remark-gfm
- @tiptap/markdown
- react-dom
- @tiptap/starter-kit
- tw-animate-css@^1.4.0
- yjs@^13.6.24
- @univerjs/preset-sheets-core
- ArtifactView

## God Nodes (most connected - your core abstractions)
1. `Button()` - 72 edges
2. `react` - 56 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 46 edges
5. `FormStudio()` - 42 edges
6. `Badge()` - 38 edges
7. `ArtifactPage()` - 38 edges
8. `DashboardStudio()` - 37 edges
9. `lucide-react` - 37 edges
10. `BoardStudio()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `AuthContext` --references--> `UserProfile`  [EXTRACTED]
  apps/web/worker/lib/auth.ts → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `TopBarProps` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (56 total, 19 thin omitted)

### Community 0 - "react"
Cohesion: 0.10
Nodes (20): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), FieldSeparator(), fieldVariants, Label() (+12 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (71): DiagramNodePayload, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema, ArtifactSummarySchema (+63 more)

### Community 2 - "web/package.json"
Cohesion: 0.11
Nodes (17): @fontsource-variable/doto@^5.3.1, @polar-sh/sdk@^1.5.0, shadcn@^4.24.1, @tiptap/extension-task-list@^3.35.2, @univerjs/presets@^1.6.3, zod@^3.25.0, zod, license (+9 more)

### Community 3 - "src/index.ts"
Cohesion: 0.06
Nodes (54): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+46 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (16): ArtifactDO, pickColor(), ArtifactData, defaultArtifactData(), parseArtifactData(), Access model, Architecture, For agents: the CLI (+8 more)

### Community 6 - "FormStudio.tsx"
Cohesion: 0.16
Nodes (20): Card(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), Table(), TableBody() (+12 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.11
Nodes (22): @tiptap/react@^3.35.2, ExportOption, TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu() (+14 more)

### Community 8 - "routes/api.ts"
Cohesion: 0.07
Nodes (41): PEER_COLORS, decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser, closeSockets() (+33 more)

### Community 9 - "betterAuth.ts"
Cohesion: 0.09
Nodes (38): AuthContext, createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance (+30 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, @polar-sh/better-auth@^3.0.0 (+16 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "ReviewStudio.tsx"
Cohesion: 0.17
Nodes (38): ContextMenu(), SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogFooter(), DialogHeader(), DialogOverlay() (+30 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "worker/index.ts"
Cohesion: 0.14
Nodes (20): app, handleWs(), isGrantRole(), NO_UPGRADE_HEADER, requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows() (+12 more)

### Community 18 - "lib/api.ts"
Cohesion: 0.11
Nodes (23): authHeaders(), AuthMeResponse, clearFormResponses(), createCanvasSubArtifact(), getArtifact(), getCanvasSubSecrets(), listFormResponses(), postComment() (+15 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "AccessSection.tsx"
Cohesion: 0.44
Nodes (8): AccessSection(), Switch(), accessFetch(), addGrant(), getAccess(), PokkiAccessSettings, removeGrant(), setRequireSignIn()

### Community 21 - "SlidesStudio.tsx"
Cohesion: 0.11
Nodes (12): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, kvRequest(), resolveClientSandboxOrigin(), AppStudioProps, ConsoleEntry (+4 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.09
Nodes (13): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+5 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.05
Nodes (74): App(), DotIcon(), DotIconKind, DotMeter(), P, PATTERNS, PokkiLogo(), PokkiWordmark() (+66 more)

### Community 24 - "Badge"
Cohesion: 0.36
Nodes (7): Badge(), badgeVariants, ScrollArea(), ScrollBar(), VersionDrawer(), listVersions(), DiagramNodeCard()

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.29
Nodes (6): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Setup

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "CanvasStudio.tsx"
Cohesion: 0.05
Nodes (42): Button(), buttonVariants, SheetContent(), SheetOverlay(), CanvasStudio(), CanvasStudioProps, isNodeInsidePage(), JumpAnchorTarget (+34 more)

### Community 32 - "ArtifactPage.tsx"
Cohesion: 0.11
Nodes (28): setRenderToken(), tokens, withRenderToken(), setEditSecretForArtifact(), upsertRecentArtifact(), AppStudio, ArtifactPage(), ArtifactPageProps (+20 more)

### Community 33 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.70
Nodes (4): convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns()

### Community 36 - "worker.test.ts"
Cohesion: 0.13
Nodes (21): AccessRole, authCache, GrantRole, normalizeEmail(), PokkiAccess, RANK, renderSig(), signRenderToken() (+13 more)

### Community 37 - "exportPptx.ts"
Cohesion: 0.83
Nodes (3): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors()

### Community 39 - "CommentAnchor"
Cohesion: 0.67
Nodes (3): DiagramStudioProps, CommentAnchor, DiagramData

### Community 40 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

## Knowledge Gaps
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `ArtifactPage.tsx`, `BoardStudio.tsx`, `web/package.json`, `src/index.ts`, `FormStudio.tsx`, `SlidesStudio.tsx`, `popover.tsx`, `progress.tsx`, `dependencies`, `ReviewStudio.tsx`, `context-menu.tsx`, `AccessSection.tsx`, `SlidesStudio.tsx`, `DashboardPage.tsx`, `Badge`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.10220673635307782 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `BoardStudio.tsx`, `web/package.json`, `FormStudio.tsx`, `SlidesStudio.tsx`, `popover.tsx`, `progress.tsx`, `dependencies`, `ReviewStudio.tsx`, `context-menu.tsx`, `SlidesStudio.tsx`, `DashboardPage.tsx`, `Badge`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0273972602739726 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `routes/api.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05576923076923077 - nodes in this community are weakly interconnected._