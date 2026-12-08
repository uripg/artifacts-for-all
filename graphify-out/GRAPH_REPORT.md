# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 148 files · ~118,735 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1377 nodes · 3659 edges · 68 communities (52 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `398c8bee`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/index.ts
- src/types.ts
- dependencies
- lib/api.ts
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- web/package.json
- ref_vitest
- devDependencies
- authClient.ts
- components.json
- Button
- shared/package.json
- cli/package.json
- ArtifactDO.ts
- ArtifactPage.tsx
- package.json
- src/utils.ts
- ArtifactNode.tsx
- shared.test.ts
- DashboardPage.tsx
- CliAuthPage.tsx
- allowBuilds
- address.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- field.tsx
- agentView.ts
- pokki
- exportDocx.ts
- worker.test.ts
- src/index.ts
- AppStudio.tsx
- diff.ts
- Badge
- worker/index.ts
- bench-tokens.mjs
- FormStudio.tsx
- BoardStudio.tsx
- resolveAccess
- SlidesStudio.tsx
- exportPptx.ts
- outline.test.ts
- lucide-react
- ArtifactType
- og.ts
- progress.tsx
- schema.ts
- dots.tsx
- sheet.tsx
- react-dom
- react-markdown
- ArtifactView
- doHarness.ts
- DiagramNode
- shadcn@^4.24.1
- asks-api.test.ts
- agentView.test.ts
- @tiptap/extension-placeholder
- @univerjs/preset-sheets-core
- yjs@^13.6.24
- @ui-sdk/core@0.1.0-beta.24

## God Nodes (most connected - your core abstractions)
1. `Button()` - 74 edges
2. `react` - 57 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 46 edges
5. `FormStudio()` - 42 edges
6. `ArtifactPage()` - 40 edges
7. `Badge()` - 40 edges
8. `lucide-react` - 38 edges
9. `ArtifactDO` - 37 edges
10. `DashboardStudio()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `DiagramStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/diagram/DiagramStudio.tsx → packages/shared/src/types.ts
- `AuthContext` --references--> `UserProfile`  [EXTRACTED]
  apps/web/worker/lib/auth.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (68 total, 16 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.14
Nodes (20): AuthContext, createCliToken(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+12 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (115): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+107 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4 (+20 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.12
Nodes (11): accessFetch(), addGrant(), authHeaders(), clearFormResponses(), createCanvasSubArtifact(), getAccess(), getCanvasSubSecrets(), PokkiAccessSettings (+3 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.11
Nodes (14): ArtifactDO, pickColor(), Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki (+6 more)

### Community 6 - "cli.ts"
Cohesion: 0.12
Nodes (30): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+22 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.11
Nodes (24): ExportOption, TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent() (+16 more)

### Community 8 - "web/package.json"
Cohesion: 0.09
Nodes (21): exceljs@^4.4.0, @polar-sh/sdk@^1.5.0, pptxgenjs@^4.0.1, remark-gfm@^4.0.1, @tiptap/extension-table@^3.35.2, @tiptap/pm@^3.35.2, tw-animate-css@^1.4.0, zod@^3.25.0 (+13 more)

### Community 9 - "ref_vitest"
Cohesion: 0.10
Nodes (3): render, store, Conflict

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "Button"
Cohesion: 0.10
Nodes (30): Button(), buttonVariants, Textarea(), ToggleGroupContext, toggleVariants, withRenderToken(), CanvasStudio(), CanvasStudioProps (+22 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.04
Nodes (7): PEER_COLORS, WsAttachment, CardRow, closeSockets(), getPokkiRow(), SUB_ARTIFACT_DEFAULT_SIZES, trustedHeaders

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.11
Nodes (23): listFormResponses(), updateArtifact(), setRenderToken(), tokens, getRecentArtifacts(), setEditSecretForArtifact(), upsertRecentArtifact(), AppStudio (+15 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.18
Nodes (17): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), COLLECTION_ADDRESS, Container, duplicateId() (+9 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.10
Nodes (18): getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview() (+10 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.17
Nodes (11): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, defaultArtifactData(), PlanTierSchema (+3 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.10
Nodes (35): DotMeter(), PokkiLogo(), daysLeft(), formatBytesShort(), initials(), INK_CARD, INK_CHIP, INK_MUTED (+27 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.14
Nodes (24): App(), PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert() (+16 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "address.ts"
Cohesion: 0.47
Nodes (4): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix()

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "field.tsx"
Cohesion: 0.18
Nodes (3): FieldSeparator(), fieldVariants, Label()

### Community 32 - "agentView.ts"
Cohesion: 0.06
Nodes (46): DiagramStudioProps, agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines() (+38 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 36 - "worker.test.ts"
Cohesion: 0.09
Nodes (30): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+22 more)

### Community 37 - "src/index.ts"
Cohesion: 0.09
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.17
Nodes (38): AccessSection(), ContextMenu(), SelectionActionBar(), SelectionActionButton(), Dialog(), DialogFooter(), DialogHeader(), DialogTitle() (+30 more)

### Community 39 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 40 - "Badge"
Cohesion: 0.14
Nodes (24): AskPanel(), AskPanelProps, CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Badge() (+16 more)

### Community 41 - "worker/index.ts"
Cohesion: 0.12
Nodes (20): app, getUserUsage(), randomHumanCode(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC (+12 more)

### Community 42 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 43 - "FormStudio.tsx"
Cohesion: 0.17
Nodes (20): Card(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), Switch(), Table() (+12 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 45 - "resolveAccess"
Cohesion: 0.17
Nodes (20): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), accessGate(), askHeaders() (+12 more)

### Community 46 - "SlidesStudio.tsx"
Cohesion: 0.15
Nodes (7): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, resolveClientSandboxOrigin(), SlidesStudioProps, THEMES

### Community 47 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "lucide-react"
Cohesion: 0.29
Nodes (8): ShareModal(), ShareModalProps, AlertTitle(), DialogContent(), DialogDescription(), DialogOverlay(), rotateEditSecret(), lucide-react

### Community 50 - "ArtifactType"
Cohesion: 0.20
Nodes (10): KindInfo, RecentArtifactItem, AgentViewInput, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactComment (+2 more)

### Community 51 - "og.ts"
Cohesion: 0.28
Nodes (6): agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 53 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 54 - "dots.tsx"
Cohesion: 0.25
Nodes (6): DotIcon(), DotIconKind, P, PATTERNS, createArtifact(), NewPokkiDialog()

### Community 59 - "doHarness.ts"
Cohesion: 0.11
Nodes (7): Msg, board, Board, ALL_MIGRATIONS, fakeSql(), makeDO(), WRITE_TOKEN

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 528 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13846153846153847 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `Button` to `popover.tsx`, `dependencies`, `AppStudio.tsx`, `SlidesStudio.tsx`, `web/package.json`, `Badge`, `FormStudio.tsx`, `BoardStudio.tsx`, `SlidesStudio.tsx`, `context-menu.tsx`, `lucide-react`, `progress.tsx`, `sheet.tsx`, `dots.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `ArtifactNode.tsx`, `field.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017094017094017096 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `dependencies`, `SlidesStudio.tsx`, `web/package.json`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `field.tsx`, `popover.tsx`, `src/index.ts`, `AppStudio.tsx`, `Badge`, `FormStudio.tsx`, `BoardStudio.tsx`, `SlidesStudio.tsx`, `lucide-react`, `progress.tsx`, `sheet.tsx`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._