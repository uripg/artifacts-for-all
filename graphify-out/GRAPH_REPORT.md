# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 127 files · ~101,261 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1221 nodes · 3330 edges · 44 communities (38 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0e60214e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- exportExcel.ts
- src/types.ts
- web/package.json
- SheetStudio.tsx
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- src/index.ts
- betterAuth.ts
- devDependencies
- Pokki
- components.json
- sheet.tsx
- shared/package.json
- cli/package.json
- routes/api.ts
- ArtifactPage.tsx
- package.json
- worker/index.ts
- CanvasStudio.tsx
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
- worker.test.ts
- progress.tsx
- FormStudio.tsx
- TopBar.tsx
- HomePage.tsx
- App.tsx
- ref_vitest
- exportDocx.ts
- DiagramNode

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
- `DiagramStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/diagram/DiagramStudio.tsx → packages/shared/src/types.ts
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (44 total, 6 thin omitted)

### Community 0 - "exportExcel.ts"
Cohesion: 0.19
Nodes (12): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), a1ToRowCol(), applyTextPatch() (+4 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (97): AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema (+89 more)

### Community 2 - "web/package.json"
Cohesion: 0.04
Nodes (65): dependencies, @afa/shared@workspace:*, better-auth@^1.7.29, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1 (+57 more)

### Community 3 - "SheetStudio.tsx"
Cohesion: 0.17
Nodes (14): applyWorkbookMode(), computeRangeViewportRect(), getMainGridCanvas(), getPeerSheetLocation(), isMutatingSheetCommand(), isSameSheet(), LocalSheetSelection, READ_ONLY_MUTATION_KEYWORDS (+6 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.26
Nodes (3): ArtifactDO, sha256Hex(), timingSafeEqualHex()

### Community 6 - "cli.ts"
Cohesion: 0.12
Nodes (24): apiJson(), apiText(), authWriteHeaders(), Comment, commentLine(), emit(), formatBytes(), getConfigPath() (+16 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.17
Nodes (10): DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem(), DropdownMenuSeparator(), DropdownMenuTrigger(), DocStudio(), DocStudioProps (+2 more)

### Community 8 - "src/index.ts"
Cohesion: 0.18
Nodes (13): colLetterToIndex(), fromUniverStyle(), sheetDataToUniverWorkbook(), toUniverStyle(), UniverCell, UniverSheet, UniverStyle, UniverWorkbookSnapshot (+5 more)

### Community 9 - "betterAuth.ts"
Cohesion: 0.12
Nodes (24): drizzle-orm@^0.45.4, AuthMeResponse, account, authSchema, session, user, verification, AuthContext (+16 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "Pokki"
Cohesion: 0.15
Nodes (11): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Pokki (+3 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "routes/api.ts"
Cohesion: 0.04
Nodes (18): PEER_COLORS, pickColor(), WsAttachment, resolveAuthUserCached(), decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner(), resolveCommentIdentity() (+10 more)

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.12
Nodes (27): ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), tokens, withRenderToken(), setEditSecretForArtifact(), AppStudio (+19 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.10
Nodes (35): hono@^4.7.4, app, handleWs(), resolveAccess(), roleAllows(), createCliToken(), getUserUsage(), randomToken() (+27 more)

### Community 21 - "CanvasStudio.tsx"
Cohesion: 0.06
Nodes (37): getArtifact(), CanvasStudio(), CanvasStudioProps, isNodeInsidePage(), JumpAnchorTarget, NODE_TYPES, RemoteCursors(), ARTIFACT_TYPE_CATALOG (+29 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.14
Nodes (13): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+5 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.14
Nodes (21): DotMeter(), PokkiLogo(), daysLeft(), initials(), timeAgo(), DropdownMenuLabel(), createArtifact(), deletePokki() (+13 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.17
Nodes (19): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert(), AlertDescription() (+11 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "lib/api.ts"
Cohesion: 0.11
Nodes (23): VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), clearFormResponses(), createCanvasSubArtifact(), getAccess(), getCanvasSubSecrets() (+15 more)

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
Nodes (38): agentViewHeader(), AgentViewInput, anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS (+30 more)

### Community 33 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 36 - "worker.test.ts"
Cohesion: 0.11
Nodes (24): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+16 more)

### Community 37 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 38 - "FormStudio.tsx"
Cohesion: 0.05
Nodes (125): class-variance-authority@^0.7.1, AccessSection(), CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), ContextMenu() (+117 more)

### Community 39 - "TopBar.tsx"
Cohesion: 0.13
Nodes (18): DotIcon(), DotIconKind, P, PATTERNS, TopBar(), TopBarProps, Avatar(), AvatarFallback() (+10 more)

### Community 41 - "HomePage.tsx"
Cohesion: 0.19
Nodes (15): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+7 more)

### Community 42 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 46 - "ref_vitest"
Cohesion: 0.08
Nodes (10): agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS, render, store (+2 more)

### Community 47 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `FormStudio.tsx` to `web/package.json`, `SheetStudio.tsx`, `progress.tsx`, `TopBar.tsx`, `SlidesStudio.tsx`, `HomePage.tsx`, `App.tsx`, `sheet.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `CanvasStudio.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `popover.tsx`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.020202020202020204 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `FormStudio.tsx` to `web/package.json`, `progress.tsx`, `TopBar.tsx`, `SlidesStudio.tsx`, `HomePage.tsx`, `sheet.tsx`, `context-menu.tsx`, `CanvasStudio.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `popover.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.042890442890442894 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `CanvasStudio.tsx` to `web/package.json`, `SheetStudio.tsx`, `FormStudio.tsx`, `TopBar.tsx`, `SlidesStudio.tsx`, `HomePage.tsx`, `sheet.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12183908045977011 - nodes in this community are weakly interconnected._