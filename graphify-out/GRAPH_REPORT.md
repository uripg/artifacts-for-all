# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 125 files · ~97,120 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1167 nodes · 3258 edges · 48 communities (41 shown, 7 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9342b9a8`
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
- CanvasStudio.tsx
- agentView.ts
- BoardStudio.tsx
- pokki
- exportDocx.ts
- worker.test.ts
- sheet.tsx
- ArtifactType
- progress.tsx
- HomePage.tsx
- App.tsx
- field.tsx
- authClient.ts
- kinds.ts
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

## Communities (48 total, 7 thin omitted)

### Community 0 - "react"
Cohesion: 0.13
Nodes (22): class-variance-authority@^0.7.1, CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge(), badgeVariants (+14 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (73): AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema, ArtifactSummarySchema, AssetSchema (+65 more)

### Community 2 - "web/package.json"
Cohesion: 0.07
Nodes (27): dependencies, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0, react@^19.1.0 (+19 more)

### Community 3 - "src/index.ts"
Cohesion: 0.06
Nodes (54): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+46 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (15): ArtifactDO, ArtifactData, defaultArtifactData(), parseArtifactData(), Access model, Architecture, For agents: the CLI, License (+7 more)

### Community 6 - "FormStudio.tsx"
Cohesion: 0.12
Nodes (35): ShareModal(), ShareModalProps, Alert(), AlertDescription(), AlertTitle(), alertVariants, Card(), CardContent() (+27 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.14
Nodes (14): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+6 more)

### Community 8 - "routes/api.ts"
Cohesion: 0.05
Nodes (38): PEER_COLORS, pickColor(), KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES, serializeKvValue(), validateKvKey() (+30 more)

### Community 9 - "betterAuth.ts"
Cohesion: 0.13
Nodes (24): account, authSchema, session, user, verification, AuthContext, createCliToken(), mapUserRow() (+16 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "DocStudio.tsx"
Cohesion: 0.10
Nodes (21): @tiptap/extension-image@^3.35.2, @tiptap/extension-placeholder@^3.35.2, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/extension-task-list@^3.35.2, @tiptap/markdown@^3.35.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2 (+13 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "ReviewStudio.tsx"
Cohesion: 0.11
Nodes (36): AccessSection(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, Input() (+28 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "routes/api.ts"
Cohesion: 0.05
Nodes (25): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), decodeVerifiedUser(), encodeVerifiedUser() (+17 more)

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.06
Nodes (55): VersionDrawer(), VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), AuthMeResponse, createArtifact(), createCanvasSubArtifact() (+47 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.15
Nodes (20): app, NO_UPGRADE_HEADER, getUserUsage(), randomHumanCode(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx (+12 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.14
Nodes (13): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, PlanTierSchema, SheetDataSchema (+5 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.15
Nodes (19): DotMeter(), PokkiLogo(), daysLeft(), timeAgo(), DropdownMenuLabel(), DropdownMenuSeparator(), deletePokki(), listCliTokens() (+11 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.14
Nodes (20): DotIcon(), DotIconKind, P, PATTERNS, PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS (+12 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "web/package.json"
Cohesion: 0.09
Nodes (21): @afa/shared@workspace:*, drizzle-orm@^0.45.4, @fontsource-variable/doto@^5.3.1, @polar-sh/sdk@^1.5.0, pptxgenjs@^4.0.1, remark-gfm@^4.0.1, tw-animate-css@^1.4.0, @univerjs/preset-sheets-core@^1.6.3 (+13 more)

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
Cohesion: 0.12
Nodes (29): ContextMenu(), Button(), buttonVariants, Separator(), Textarea(), tokens, withRenderToken(), CanvasInner() (+21 more)

### Community 32 - "agentView.ts"
Cohesion: 0.14
Nodes (17): agentViewHeader(), AgentViewInput, EDIT_HINTS, fence(), mdCell(), mdTable(), Renderer, RENDERERS (+9 more)

### Community 33 - "BoardStudio.tsx"
Cohesion: 0.15
Nodes (18): Checkbox(), AssigneeAvatar(), AVATAR_TONES, BoardStudio(), BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph() (+10 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 36 - "worker.test.ts"
Cohesion: 0.15
Nodes (20): AccessRole, authCache, GrantRole, normalizeEmail(), PokkiAccess, RANK, renderSig(), signRenderToken() (+12 more)

### Community 39 - "ArtifactType"
Cohesion: 0.18
Nodes (11): TopBarProps, DiagramStudioProps, WsAttachment, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactType (+3 more)

### Community 40 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 41 - "HomePage.tsx"
Cohesion: 0.18
Nodes (17): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), ThemeToggle(), useCopy(), createBillingCheckout() (+9 more)

### Community 42 - "App.tsx"
Cohesion: 0.27
Nodes (4): App(), getStoredTheme(), RecentArtifactItem, setStoredTheme()

### Community 43 - "field.tsx"
Cohesion: 0.12
Nodes (8): Field(), FieldLabel(), FieldSeparator(), fieldVariants, Label(), computeLineDiff(), DiffLine, ReviewStudioProps

### Community 44 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 45 - "kinds.ts"
Cohesion: 0.50
Nodes (3): KIND_MAP, KindInfo, KINDS

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `web/package.json`, `src/index.ts`, `FormStudio.tsx`, `SlidesStudio.tsx`, `DocStudio.tsx`, `ReviewStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `web/package.json`, `CanvasStudio.tsx`, `BoardStudio.tsx`, `sheet.tsx`, `popover.tsx`, `progress.tsx`, `HomePage.tsx`, `App.tsx`, `field.tsx`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `BoardStudio.tsx`, `web/package.json`, `sheet.tsx`, `FormStudio.tsx`, `SlidesStudio.tsx`, `popover.tsx`, `HomePage.tsx`, `progress.tsx`, `field.tsx`, `ReviewStudio.tsx`, `context-menu.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `web/package.json`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02666666666666667 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `routes/api.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05576923076923077 - nodes in this community are weakly interconnected._