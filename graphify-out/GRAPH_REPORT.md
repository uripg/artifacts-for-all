# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 126 files · ~100,596 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1193 nodes · 3324 edges · 52 communities (47 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6146002c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ReviewStudio.tsx
- src/types.ts
- web/package.json
- src/index.ts
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- routes/api.ts
- betterAuth.ts
- devDependencies
- ReviewStudio.tsx
- components.json
- FormStudio.tsx
- shared/package.json
- cli/package.json
- routes/api.ts
- context-menu.tsx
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
- og.ts
- pokki
- BoardStudio.tsx
- worker.test.ts
- sheet.tsx
- CommentsDrawer.tsx
- ArtifactType
- worker/index.ts
- HomePage.tsx
- App.tsx
- Pokki
- lib/api.ts
- fence
- ref_vitest
- exportDocx.ts
- schema.ts
- exportPptx.ts
- dots.tsx
- CommentAnchor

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
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts
- `DiagramStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/diagram/DiagramStudio.tsx → packages/shared/src/types.ts
- `WsAttachment` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/worker/do/ArtifactDO.ts → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (52 total, 5 thin omitted)

### Community 0 - "ReviewStudio.tsx"
Cohesion: 0.11
Nodes (11): DialogOverlay(), FieldSeparator(), fieldVariants, Label(), Separator(), ToggleGroupContext, Toggle(), toggleVariants (+3 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (75): DiagramNodePayload, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema, ArtifactSummarySchema (+67 more)

### Community 2 - "web/package.json"
Cohesion: 0.04
Nodes (65): dependencies, @afa/shared@workspace:*, better-auth@^1.7.29, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1 (+57 more)

### Community 3 - "src/index.ts"
Cohesion: 0.09
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 6 - "cli.ts"
Cohesion: 0.14
Nodes (19): apiJson(), apiText(), authWriteHeaders(), formatBytes(), getConfigPath(), guessMimeType(), loadConfig(), main() (+11 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.15
Nodes (16): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+8 more)

### Community 8 - "routes/api.ts"
Cohesion: 0.06
Nodes (33): PEER_COLORS, pickColor(), KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES, serializeKvValue(), validateKvKey() (+25 more)

### Community 9 - "betterAuth.ts"
Cohesion: 0.22
Nodes (16): createCliToken(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth(), getConfiguredPolarProducts() (+8 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "ReviewStudio.tsx"
Cohesion: 0.12
Nodes (10): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, computeLineDiff(), DiffLine, ReviewStudioProps, makeTemplateSlide() (+2 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "FormStudio.tsx"
Cohesion: 0.14
Nodes (25): ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+17 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "routes/api.ts"
Cohesion: 0.06
Nodes (7): closeSockets(), forwardAuthHeaders(), forwardToDo(), getPokkiRow(), requireOwner(), SUB_ARTIFACT_DEFAULT_SIZES, trustedHeaders

### Community 17 - "context-menu.tsx"
Cohesion: 0.07
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.14
Nodes (24): ExportOption, getArtifact(), listFormResponses(), updateArtifact(), setRenderToken(), tokens, withRenderToken(), setEditSecretForArtifact() (+16 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.15
Nodes (18): getUserUsage(), randomHumanCode(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit() (+10 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.09
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (15): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, defaultArtifactData(), parseArtifactData() (+7 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.13
Nodes (24): DotIcon(), DotMeter(), PokkiLogo(), daysLeft(), initials(), timeAgo(), DropdownMenuLabel(), createArtifact() (+16 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.17
Nodes (19): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert(), AlertDescription() (+11 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "AppStudio.tsx"
Cohesion: 0.17
Nodes (38): ContextMenu(), SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogFooter(), DialogHeader(), DialogTitle() (+30 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.25
Nodes (7): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "CanvasStudio.tsx"
Cohesion: 0.12
Nodes (27): Badge(), badgeVariants, Button(), buttonVariants, Textarea(), CanvasStudio(), CanvasStudioProps, isNodeInsidePage() (+19 more)

### Community 32 - "agentView.ts"
Cohesion: 0.09
Nodes (26): agentViewHeader(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), EDIT_HINTS, mdCell(), mdTable() (+18 more)

### Community 33 - "og.ts"
Cohesion: 0.28
Nodes (6): agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS

### Community 35 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.11
Nodes (25): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+17 more)

### Community 38 - "CommentsDrawer.tsx"
Cohesion: 0.21
Nodes (13): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), ScrollArea(), ScrollBar(), Tabs() (+5 more)

### Community 39 - "ArtifactType"
Cohesion: 0.15
Nodes (13): TopBarProps, KindInfo, RecentArtifactItem, WsAttachment, AgentViewInput, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES (+5 more)

### Community 40 - "worker/index.ts"
Cohesion: 0.21
Nodes (14): app, handleWs(), resolveAccess(), resolveAuthUserCached(), roleAllows(), accessGate(), apiRouter, getArtifactStub() (+6 more)

### Community 41 - "HomePage.tsx"
Cohesion: 0.19
Nodes (15): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+7 more)

### Community 42 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 43 - "Pokki"
Cohesion: 0.15
Nodes (11): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Pokki (+3 more)

### Community 44 - "lib/api.ts"
Cohesion: 0.12
Nodes (27): AccessSection(), Switch(), VersionDrawer(), VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), AuthMeResponse (+19 more)

### Community 45 - "fence"
Cohesion: 0.22
Nodes (10): csv(), fence(), miniDiff(), renderApp(), renderCanvas(), renderCanvasNode(), renderDashboard(), renderReview() (+2 more)

### Community 47 - "exportDocx.ts"
Cohesion: 0.18
Nodes (12): docx@^9.16.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), RemotePresenceExtension (+4 more)

### Community 48 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 49 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 50 - "dots.tsx"
Cohesion: 0.40
Nodes (3): DotIconKind, P, PATTERNS

### Community 51 - "CommentAnchor"
Cohesion: 0.67
Nodes (3): DiagramStudioProps, CommentAnchor, DiagramData

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `SlidesStudio.tsx` to `ReviewStudio.tsx`, `web/package.json`, `BoardStudio.tsx`, `src/index.ts`, `sheet.tsx`, `CommentsDrawer.tsx`, `HomePage.tsx`, `App.tsx`, `ReviewStudio.tsx`, `lib/api.ts`, `FormStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `AppStudio.tsx`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `ReviewStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10846560846560846 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `routes/api.ts`, `worker/index.ts`, `Pokki`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.025974025974025976 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `ReviewStudio.tsx` to `web/package.json`, `BoardStudio.tsx`, `sheet.tsx`, `CommentsDrawer.tsx`, `SlidesStudio.tsx`, `HomePage.tsx`, `ReviewStudio.tsx`, `lib/api.ts`, `FormStudio.tsx`, `context-menu.tsx`, `dots.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `AppStudio.tsx`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.04242424242424243 - nodes in this community are weakly interconnected._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09446693657219973 - nodes in this community are weakly interconnected._