# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 125 files · ~99,129 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1181 nodes · 3291 edges · 64 communities (42 shown, 22 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3ddcbc3c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ReviewStudio.tsx
- src/types.ts
- dependencies
- src/index.ts
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- routes/api.ts
- betterAuth.ts
- devDependencies
- CommentsDrawer.tsx
- components.json
- FormStudio.tsx
- shared/package.json
- cli/package.json
- routes/api.ts
- ArtifactPage.tsx
- package.json
- worker/index.ts
- ArtifactNode.tsx
- shared.test.ts
- DashboardPage.tsx
- CliAuthPage.tsx
- allowBuilds
- AppStudio.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- CanvasStudio.tsx
- agentView.ts
- Pokki
- pokki
- BoardStudio.tsx
- worker.test.ts
- sheet.tsx
- ArtifactType
- progress.tsx
- HomePage.tsx
- App.tsx
- @fontsource-variable/space-grotesk@^5.3.1
- lib/api.ts
- react-dom
- web/package.json
- PeerPresence
- exportPptx.ts
- docx
- @polar-sh/better-auth
- react-markdown
- remark-gfm
- @tiptap/extension-task-item
- @tiptap/extension-task-list
- @tiptap/markdown
- @tiptap/starter-kit
- @ui-sdk/core@0.1.0-beta.24
- @univerjs/preset-sheets-core
- @univerjs/presets
- yjs@^13.6.24
- zod@^3.25.0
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
- `TopBarProps` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (64 total, 22 thin omitted)

### Community 0 - "ReviewStudio.tsx"
Cohesion: 0.11
Nodes (16): Field(), FieldSeparator(), fieldVariants, Label(), ScrollArea(), ScrollBar(), ToggleGroupContext, ToggleGroupItem() (+8 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (72): AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema, ArtifactSummarySchema, AssetSchema (+64 more)

### Community 2 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, lucide-react@^0.487.0, pptxgenjs@^4.0.1, react@^19.1.0 (+15 more)

### Community 3 - "src/index.ts"
Cohesion: 0.07
Nodes (38): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+30 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.25
Nodes (5): ArtifactDO, sha256Hex(), ArtifactData, defaultArtifactData(), parseArtifactData()

### Community 6 - "cli.ts"
Cohesion: 0.15
Nodes (19): apiJson(), authWriteHeaders(), formatBytes(), getConfigPath(), guessMimeType(), loadConfig(), main(), numFlag() (+11 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.10
Nodes (23): @tiptap/react@^3.35.2, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+15 more)

### Community 8 - "routes/api.ts"
Cohesion: 0.06
Nodes (29): PEER_COLORS, pickColor(), AppDataSchema, AppUpsertFileRequestSchema, AssetMeta, BoardDataSchema, BoardMoveCardRequestSchema, BoardUpsertCardRequestSchema (+21 more)

### Community 9 - "betterAuth.ts"
Cohesion: 0.11
Nodes (26): drizzle-orm@^0.45.4, AuthMeResponse, account, authSchema, session, user, verification, AuthContext (+18 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "CommentsDrawer.tsx"
Cohesion: 0.27
Nodes (11): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Tabs(), TabsList(), tabsListVariants (+3 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "FormStudio.tsx"
Cohesion: 0.12
Nodes (33): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+25 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "routes/api.ts"
Cohesion: 0.04
Nodes (28): isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner() (+20 more)

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.15
Nodes (22): ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), tokens, setEditSecretForArtifact(), AppStudio, ArtifactPage() (+14 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.15
Nodes (19): hono@^4.7.4, app, handleWs(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC (+11 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (18): getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview() (+10 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.14
Nodes (13): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, PlanTierSchema, SheetDataSchema (+5 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.12
Nodes (25): DotMeter(), PokkiLogo(), daysLeft(), initials(), timeAgo(), DropdownMenuLabel(), DropdownMenuSeparator(), createBillingCheckout() (+17 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.17
Nodes (19): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert(), AlertDescription() (+11 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "AppStudio.tsx"
Cohesion: 0.11
Nodes (32): ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, DialogFooter(), SelectContent(), SelectGroup() (+24 more)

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
Nodes (32): SelectionActionBar(), SelectionActionButton(), Badge(), badgeVariants, Button(), buttonVariants, Textarea(), withRenderToken() (+24 more)

### Community 32 - "agentView.ts"
Cohesion: 0.10
Nodes (27): agentViewHeader(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS, fence() (+19 more)

### Community 33 - "Pokki"
Cohesion: 0.15
Nodes (11): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Pokki (+3 more)

### Community 35 - "BoardStudio.tsx"
Cohesion: 0.14
Nodes (19): Checkbox(), ToggleGroup(), AssigneeAvatar(), AVATAR_TONES, BoardStudio(), BoardStudioProps, COLUMN_THEMES, ColumnKind (+11 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.10
Nodes (28): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+20 more)

### Community 39 - "ArtifactType"
Cohesion: 0.25
Nodes (8): AgentViewInput, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactComment, ArtifactType, FormResponse

### Community 40 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 41 - "HomePage.tsx"
Cohesion: 0.15
Nodes (17): DotIcon(), DotIconKind, P, PATTERNS, formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED (+9 more)

### Community 42 - "App.tsx"
Cohesion: 0.23
Nodes (6): App(), getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setStoredTheme(), upsertRecentArtifact()

### Community 44 - "lib/api.ts"
Cohesion: 0.13
Nodes (24): AccessSection(), Switch(), VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), clearFormResponses(), createArtifact() (+16 more)

### Community 47 - "web/package.json"
Cohesion: 0.12
Nodes (15): @afa/shared@workspace:*, better-auth@^1.7.29, exceljs@^4.4.0, @polar-sh/sdk@^1.5.0, @tiptap/pm@^3.35.2, @afa/shared, license, name (+7 more)

### Community 48 - "PeerPresence"
Cohesion: 0.33
Nodes (6): TopBarProps, DiagramStudioProps, WsAttachment, CommentAnchor, DiagramData, PeerPresence

### Community 49 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

## Knowledge Gaps
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `ReviewStudio.tsx` to `dependencies`, `src/index.ts`, `SlidesStudio.tsx`, `CommentsDrawer.tsx`, `FormStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `AppStudio.tsx`, `CanvasStudio.tsx`, `BoardStudio.tsx`, `sheet.tsx`, `popover.tsx`, `progress.tsx`, `HomePage.tsx`, `App.tsx`, `lib/api.ts`, `web/package.json`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `ReviewStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10793650793650794 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `ReviewStudio.tsx` to `dependencies`, `BoardStudio.tsx`, `sheet.tsx`, `popover.tsx`, `SlidesStudio.tsx`, `progress.tsx`, `HomePage.tsx`, `CommentsDrawer.tsx`, `FormStudio.tsx`, `web/package.json`, `context-menu.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `AppStudio.tsx`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02702702702702703 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `CanvasStudio.tsx` to `ReviewStudio.tsx`, `dependencies`, `BoardStudio.tsx`, `src/index.ts`, `sheet.tsx`, `SlidesStudio.tsx`, `HomePage.tsx`, `CommentsDrawer.tsx`, `lib/api.ts`, `FormStudio.tsx`, `web/package.json`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `AppStudio.tsx`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07358156028368794 - nodes in this community are weakly interconnected._