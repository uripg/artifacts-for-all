# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 103 files · ~81,998 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 960 nodes · 2749 edges · 44 communities (32 shown, 12 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2a6cd096`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CanvasStudio.tsx
- src/types.ts
- ArtifactPage.tsx
- SheetStudio.tsx
- compilerOptions
- ArtifactDO
- PeerPresence
- SlidesStudio.tsx
- routes/api.ts
- src/index.ts
- devDependencies
- dependencies
- components.json
- cli.ts
- shared/package.json
- cli/package.json
- pptxgenjs
- HomePage.tsx
- package.json
- lib/api.ts
- web/package.json
- shared.test.ts
- CanvasStudio.tsx
- exportDocx.ts
- allowBuilds
- authClient.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- @fontsource-variable/inter@^5.3.1
- react-dom
- ArtifactDO.ts
- pokki
- storage.ts
- CliAuthPage.tsx
- remark-gfm
- exportPptx.ts
- @univerjs/preset-sheets-core
- @tiptap/extension-task-item
- @tiptap/pm
- tw-animate-css@^1.4.0

## God Nodes (most connected - your core abstractions)
1. `Button()` - 60 edges
2. `react` - 52 edges
3. `cn` - 47 edges
4. `FormStudio()` - 42 edges
5. `Badge()` - 42 edges
6. `HomePage()` - 35 edges
7. `DashboardStudio()` - 34 edges
8. `lucide-react` - 33 edges
9. `ArtifactPage()` - 32 edges
10. `BoardStudio()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `HtmlNodeData` --references--> `HtmlViewport`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/HtmlNode.tsx → packages/shared/src/types.ts
- `TopBarProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `ArtifactNodeData` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (44 total, 12 thin omitted)

### Community 0 - "CanvasStudio.tsx"
Cohesion: 0.06
Nodes (101): CommentsDrawer(), formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar() (+93 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (74): AccountUsage, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNode, ArtifactCanvasNodeSchema, ArtifactDataSchema (+66 more)

### Community 2 - "ArtifactPage.tsx"
Cohesion: 0.18
Nodes (20): ExportOption, listFormResponses(), updateArtifact(), setEditSecretForArtifact(), AppStudio, ArtifactPage(), ArtifactPageProps, BoardStudio (+12 more)

### Community 3 - "SheetStudio.tsx"
Cohesion: 0.11
Nodes (32): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+24 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.09
Nodes (22): ArtifactDO, timingSafeEqualHex(), ArtifactData, defaultArtifactData(), parseArtifactData(), `afa` CLI, Architecture, Artifacts for All (+14 more)

### Community 6 - "PeerPresence"
Cohesion: 0.12
Nodes (23): AppStudioProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, DiagramStudioProps, DocStudioProps, FormStudioProps (+15 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.12
Nodes (22): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+14 more)

### Community 8 - "routes/api.ts"
Cohesion: 0.09
Nodes (24): apiRouter, forwardAuthHeaders(), forwardToDo(), getPokkiRow(), parseByteRange(), serveArtifactAsset(), SUB_ARTIFACT_DEFAULT_SIZES, withOwnerHeaders() (+16 more)

### Community 9 - "src/index.ts"
Cohesion: 0.08
Nodes (45): account, authSchema, session, user, verification, app, handleWs(), AuthContext (+37 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "dependencies"
Cohesion: 0.07
Nodes (27): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, hono@^4.7.4, lucide-react@^0.487.0, react@^19.1.0, react-markdown@^10.1.0 (+19 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "cli.ts"
Cohesion: 0.17
Nodes (17): apiJson(), authWriteHeaders(), formatBytes(), getConfigPath(), guessMimeType(), loadConfig(), main(), numFlag() (+9 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.10
Nodes (22): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+14 more)

### Community 18 - "HomePage.tsx"
Cohesion: 0.13
Nodes (18): Tooltip(), TooltipContent(), TooltipTrigger(), createArtifact(), createBillingCheckout(), createBillingPortal(), deletePokki(), listCliTokens() (+10 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "lib/api.ts"
Cohesion: 0.12
Nodes (10): VersionDrawer(), VersionDrawerProps, authHeaders(), clearFormResponses(), createCanvasSubArtifact(), getCanvasSubSecrets(), listVersions(), restoreVersion() (+2 more)

### Community 21 - "web/package.json"
Cohesion: 0.10
Nodes (19): @afa/shared@workspace:*, drizzle-orm@^0.45.4, @polar-sh/sdk@^1.5.0, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-list@^3.35.2, @ui-sdk/core@0.1.0-beta.24, yjs@^13.6.24, @afa/shared (+11 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.20
Nodes (8): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, PlanTierSchema, SheetDataSchema, SlidesDataSchema

### Community 23 - "CanvasStudio.tsx"
Cohesion: 0.07
Nodes (47): TopBarProps, Badge(), badgeVariants, Button(), buttonVariants, SheetContent(), SheetOverlay(), getArtifact() (+39 more)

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
Cohesion: 0.40
Nodes (4): Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Setup

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 33 - "ArtifactDO.ts"
Cohesion: 0.10
Nodes (20): CommentsDrawerProps, MediaStudioProps, PEER_COLORS, pickColor(), AppDataSchema, ArtifactComment, AssetMeta, BoardDataSchema (+12 more)

### Community 35 - "storage.ts"
Cohesion: 0.23
Nodes (6): App(), getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setStoredTheme(), upsertRecentArtifact()

### Community 36 - "CliAuthPage.tsx"
Cohesion: 0.29
Nodes (9): Alert(), AlertDescription(), alertVariants, approveDeviceCode(), AuthMeResponse, getMe(), signInWith(), CliAuthPage() (+1 more)

### Community 39 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `CanvasStudio.tsx` to `ArtifactPage.tsx`, `storage.ts`, `CliAuthPage.tsx`, `SheetStudio.tsx`, `popover.tsx`, `SlidesStudio.tsx`, `dependencies`, `context-menu.tsx`, `HomePage.tsx`, `lib/api.ts`, `web/package.json`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `CanvasStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06433632498819084 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `src/index.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02631578947368421 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `CanvasStudio.tsx` to `CliAuthPage.tsx`, `popover.tsx`, `SlidesStudio.tsx`, `dependencies`, `context-menu.tsx`, `HomePage.tsx`, `web/package.json`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `SheetStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._