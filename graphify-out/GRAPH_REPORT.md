# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 123 files · ~95,535 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1149 nodes · 3202 edges · 48 communities (42 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a6a26522`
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
- DocStudio.tsx
- components.json
- ReviewStudio.tsx
- shared/package.json
- cli/package.json
- routes/api.ts
- context-menu.tsx
- lib/api.ts
- package.json
- worker/index.ts
- ArtifactNode.tsx
- shared.test.ts
- DashboardPage.tsx
- CliAuthPage.tsx
- allowBuilds
- cli.ts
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
- ArtifactType
- progress.tsx
- HomePage.tsx
- App.tsx
- field.tsx
- Pokki
- ShareModal.tsx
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
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts
- `WsAttachment` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/worker/do/ArtifactDO.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (48 total, 6 thin omitted)

### Community 0 - "react"
Cohesion: 0.15
Nodes (20): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Input(), ScrollBar(), Tabs() (+12 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (74): AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema, ArtifactSummarySchema, AssetSchema (+66 more)

### Community 2 - "web/package.json"
Cohesion: 0.05
Nodes (50): dependencies, @afa/shared@workspace:*, better-auth@^1.7.29, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1 (+42 more)

### Community 3 - "src/index.ts"
Cohesion: 0.07
Nodes (39): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+31 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.25
Nodes (5): ArtifactDO, sha256Hex(), ArtifactData, defaultArtifactData(), parseArtifactData()

### Community 6 - "FormStudio.tsx"
Cohesion: 0.13
Nodes (28): Card(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), Dialog(), DialogContent() (+20 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.14
Nodes (14): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+6 more)

### Community 8 - "routes/api.ts"
Cohesion: 0.06
Nodes (32): PEER_COLORS, pickColor(), AppDataSchema, AppUpsertFileRequestSchema, AssetMeta, BoardData, BoardDataSchema, BoardMoveCardRequestSchema (+24 more)

### Community 9 - "betterAuth.ts"
Cohesion: 0.11
Nodes (27): drizzle-orm@^0.45.4, AuthMeResponse, account, authSchema, session, user, verification, AuthContext (+19 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "DocStudio.tsx"
Cohesion: 0.09
Nodes (21): @tiptap/extension-image@^3.35.2, @tiptap/extension-placeholder@^3.35.2, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/extension-task-list@^3.35.2, @tiptap/markdown@^3.35.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2 (+13 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "ReviewStudio.tsx"
Cohesion: 0.10
Nodes (45): ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, Badge() (+37 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "routes/api.ts"
Cohesion: 0.04
Nodes (28): isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner() (+20 more)

### Community 18 - "lib/api.ts"
Cohesion: 0.17
Nodes (17): AccessSection(), Switch(), accessFetch(), addGrant(), createArtifact(), getAccess(), PokkiAccessSettings, removeGrant() (+9 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.15
Nodes (19): hono@^4.7.4, app, handleWs(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC (+11 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.10
Nodes (18): getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview() (+10 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.22
Nodes (8): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, SheetDataSchema, SlidesDataSchema

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.12
Nodes (26): DotMeter(), PokkiLogo(), CodeChip(), daysLeft(), timeAgo(), useCopy(), DropdownMenuLabel(), DropdownMenuSeparator() (+18 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.14
Nodes (20): DotIcon(), DotIconKind, P, PATTERNS, PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS (+12 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "cli.ts"
Cohesion: 0.15
Nodes (19): apiJson(), authWriteHeaders(), formatBytes(), getConfigPath(), guessMimeType(), loadConfig(), main(), numFlag() (+11 more)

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
Cohesion: 0.11
Nodes (31): Button(), buttonVariants, Textarea(), authHeaders(), createCanvasSubArtifact(), getCanvasSubSecrets(), uploadAsset(), tokens (+23 more)

### Community 32 - "ArtifactPage.tsx"
Cohesion: 0.13
Nodes (27): VersionDrawer(), VersionDrawerProps, listFormResponses(), listVersions(), restoreVersion(), updateArtifact(), setRenderToken(), setEditSecretForArtifact() (+19 more)

### Community 33 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 36 - "worker.test.ts"
Cohesion: 0.10
Nodes (28): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+20 more)

### Community 37 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 39 - "ArtifactType"
Cohesion: 0.18
Nodes (11): TopBarProps, DiagramStudioProps, WsAttachment, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactType (+3 more)

### Community 40 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 41 - "HomePage.tsx"
Cohesion: 0.22
Nodes (12): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), BillingToggle(), HeroBadge(), HomePage() (+4 more)

### Community 42 - "App.tsx"
Cohesion: 0.23
Nodes (6): App(), getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setStoredTheme(), upsertRecentArtifact()

### Community 43 - "field.tsx"
Cohesion: 0.18
Nodes (4): Field(), FieldSeparator(), fieldVariants, Label()

### Community 44 - "Pokki"
Cohesion: 0.15
Nodes (11): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Pokki (+3 more)

### Community 45 - "ShareModal.tsx"
Cohesion: 0.38
Nodes (7): ShareModal(), ShareModalProps, Alert(), AlertDescription(), AlertTitle(), alertVariants, rotateEditSecret()

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `web/package.json`, `src/index.ts`, `FormStudio.tsx`, `SlidesStudio.tsx`, `DocStudio.tsx`, `ReviewStudio.tsx`, `context-menu.tsx`, `lib/api.ts`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`, `ArtifactPage.tsx`, `BoardStudio.tsx`, `popover.tsx`, `progress.tsx`, `HomePage.tsx`, `App.tsx`, `field.tsx`, `ShareModal.tsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.14717741935483872 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `BoardStudio.tsx`, `web/package.json`, `FormStudio.tsx`, `SlidesStudio.tsx`, `popover.tsx`, `HomePage.tsx`, `progress.tsx`, `field.tsx`, `ReviewStudio.tsx`, `ShareModal.tsx`, `context-menu.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02631578947368421 - nodes in this community are weakly interconnected._
- **Why does `Button()` connect `CanvasStudio.tsx` to `react`, `ArtifactPage.tsx`, `BoardStudio.tsx`, `src/index.ts`, `FormStudio.tsx`, `SlidesStudio.tsx`, `HomePage.tsx`, `DocStudio.tsx`, `ReviewStudio.tsx`, `ShareModal.tsx`, `context-menu.tsx`, `lib/api.ts`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05411764705882353 - nodes in this community are weakly interconnected._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07312925170068027 - nodes in this community are weakly interconnected._