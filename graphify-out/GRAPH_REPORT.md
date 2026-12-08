# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 156 files · ~124,281 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1360 nodes · 3884 edges · 66 communities (56 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `223d6a59`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/index.ts
- src/types.ts
- web/package.json
- lib/api.ts
- compilerOptions
- ArtifactDO
- cli.ts
- TopBar.tsx
- ArtifactDO.ts
- bench-tokens.mjs
- devDependencies
- web/package.json
- components.json
- CanvasStudio.tsx
- shared/package.json
- cli/package.json
- commentIdentity.ts
- context-menu.tsx
- bench-scale.mjs
- package.json
- src/utils.ts
- ArtifactPage.tsx
- shared.test.ts
- DashboardPage.tsx
- FormStudio.tsx
- allowBuilds
- CliAuthPage.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- ref_vitest
- agentView.ts
- react
- pokki
- exportDocx.ts
- og.ts
- src/index.ts
- AppStudio.tsx
- ArtifactType
- HomePage.tsx
- worker/index.ts
- search-api.test.ts
- SlidesData
- App.tsx
- routes/api.ts
- worker.test.ts
- outline.test.ts
- BoardStudio.tsx
- Pokki
- sourceLoc.ts
- progress.tsx
- DocStudio.tsx
- do-asks.test.ts
- ShareModal.tsx
- address.ts
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- sandbox.ts
- asks-api.test.ts
- renderAgentBody
- @tiptap/extension-image
- PeerPresence

## God Nodes (most connected - your core abstractions)
1. `Button()` - 75 edges
2. `react` - 58 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 46 edges
5. `FormStudio()` - 42 edges
6. `ArtifactPage()` - 40 edges
7. `Badge()` - 40 edges
8. `ArtifactDO` - 39 edges
9. `lucide-react` - 38 edges
10. `DashboardStudio()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `createCanvasSubArtifact()` --calls--> `buildArtifactUrls()`  [EXTRACTED]
  apps/web/worker/routes/api.ts → packages/shared/src/utils.ts
- `importSpreadsheetFile()` --calls--> `rowColToA1()`  [EXTRACTED]
  apps/web/src/studios/sheet/exportExcel.ts → packages/shared/src/utils.ts
- `SheetStudio()` --calls--> `rowColToA1()`  [EXTRACTED]
  apps/web/src/studios/sheet/SheetStudio.tsx → packages/shared/src/utils.ts
- `univerWorkbookToSheetData()` --calls--> `rowColToA1()`  [EXTRACTED]
  apps/web/src/studios/sheet/univerAdapter.ts → packages/shared/src/utils.ts

## Import Cycles
- None detected.

## Communities (66 total, 10 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.14
Nodes (23): account, authSchema, session, user, verification, AuthContext, createCliToken(), mapUserRow() (+15 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (78): DiagramNodePayload, RFC-6901, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema (+70 more)

### Community 2 - "web/package.json"
Cohesion: 0.06
Nodes (32): dependencies, better-auth@^1.7.29, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1 (+24 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.06
Nodes (49): Badge(), badgeVariants, VersionDrawerProps, accessFetch(), addGrant(), authHeaders(), AuthMeResponse, createCanvasSubArtifact() (+41 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.17
Nodes (5): AskPanelProps, ArtifactDO, ArtifactData, AskMessage, defaultArtifactData()

### Community 6 - "cli.ts"
Cohesion: 0.12
Nodes (36): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+28 more)

### Community 7 - "TopBar.tsx"
Cohesion: 0.26
Nodes (9): PokkiLogo(), ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), Tooltip(), TooltipContent() (+1 more)

### Community 8 - "ArtifactDO.ts"
Cohesion: 0.06
Nodes (37): PEER_COLORS, pickColor(), KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES, serializeKvValue(), validateKvKey() (+29 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "web/package.json"
Cohesion: 0.08
Nodes (23): @afa/shared@workspace:*, drizzle-orm@^0.45.4, parse5@^8.1.1, @polar-sh/better-auth@^3.0.0, pptxgenjs@^4.0.1, react-markdown@^10.1.0, tw-animate-css@^1.4.0, @univerjs/presets@^1.6.3 (+15 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "CanvasStudio.tsx"
Cohesion: 0.08
Nodes (34): Button(), buttonVariants, Textarea(), resolveClientSandboxOrigin(), Picked, pickedAnchor(), usePicker(), tokens (+26 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "commentIdentity.ts"
Cohesion: 0.29
Nodes (6): ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.20
Nodes (15): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), COLLECTION_ADDRESS, Container, duplicateId() (+7 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.16
Nodes (23): formatAnchorLabel(), formatTimecodeShort(), listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage() (+15 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.20
Nodes (9): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, PlanTierSchema, SheetDataSchema (+1 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.11
Nodes (32): DotMeter(), CodeChip(), daysLeft(), formatBytesShort(), initials(), ThemeToggle(), timeAgo(), useCopy() (+24 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.15
Nodes (29): AskPanel(), CommentsDrawer(), hasAnchor(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+21 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.14
Nodes (18): DotIcon(), DotIconKind, P, PATTERNS, PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS (+10 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 32 - "agentView.ts"
Cohesion: 0.09
Nodes (35): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines(), csv() (+27 more)

### Community 33 - "react"
Cohesion: 0.22
Nodes (10): ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, Switch(), ToggleGroupContext, toggleVariants, class-variance-authority, cn (+2 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 36 - "og.ts"
Cohesion: 0.22
Nodes (8): app, agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS, apiRouter

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (34): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+26 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.13
Nodes (37): ContextMenu(), ContextMenuEntry, SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogFooter(), DialogHeader() (+29 more)

### Community 39 - "ArtifactType"
Cohesion: 0.16
Nodes (12): TopBarProps, KIND_MAP, KindInfo, KINDS, RecentArtifactItem, ArtifactNodeData, ArtifactTypeMeta, BUILTIN_TEMPLATES (+4 more)

### Community 40 - "HomePage.tsx"
Cohesion: 0.22
Nodes (13): INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), createBillingCheckout(), createBillingPortal(), BillingToggle(), HeroBadge() (+5 more)

### Community 41 - "worker/index.ts"
Cohesion: 0.15
Nodes (11): getUserUsage(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests(), publicWriteLimit(), authRouter, billingRouter (+3 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.14
Nodes (8): DELETED, FOREIGN, GATED, GRANDCHILD, GRANTED, OPEN, ROOT, USERS

### Community 43 - "SlidesData"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 44 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 45 - "routes/api.ts"
Cohesion: 0.16
Nodes (28): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate(), askHeaders() (+20 more)

### Community 47 - "worker.test.ts"
Cohesion: 0.16
Nodes (18): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+10 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "BoardStudio.tsx"
Cohesion: 0.13
Nodes (17): Checkbox(), AssigneeAvatar(), AVATAR_TONES, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+9 more)

### Community 50 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.27
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 53 - "DocStudio.tsx"
Cohesion: 0.11
Nodes (22): @tiptap/extension-placeholder@^3.35.2, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/extension-task-list@^3.35.2, @tiptap/markdown@^3.35.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, @tiptap/starter-kit@^3.35.2 (+14 more)

### Community 55 - "ShareModal.tsx"
Cohesion: 0.28
Nodes (12): AccessSection(), ShareModal(), ShareModalProps, Alert(), AlertDescription(), AlertTitle(), alertVariants, DialogDescription() (+4 more)

### Community 56 - "address.ts"
Cohesion: 0.47
Nodes (4): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix()

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.17
Nodes (5): Conflict, ALL_MIGRATIONS, fakeSql(), makeDO(), WRITE_TOKEN

### Community 60 - "sandbox.ts"
Cohesion: 0.20
Nodes (7): isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), buildAppHtml(), safeInlineScript(), safeInlineStyle(), sandboxRouter

### Community 63 - "renderAgentBody"
Cohesion: 0.53
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 66 - "PeerPresence"
Cohesion: 0.11
Nodes (19): CommentsDrawerProps, BoardStudioProps, DashboardStudioProps, DiagramStudioProps, FormStudioProps, MediaStudioProps, ReviewStudioProps, AgentViewInput (+11 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 463 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `web/package.json`, `lib/api.ts`, `src/index.ts`, `AppStudio.tsx`, `TopBar.tsx`, `HomePage.tsx`, `web/package.json`, `App.tsx`, `CanvasStudio.tsx`, `BoardStudio.tsx`, `context-menu.tsx`, `progress.tsx`, `ShareModal.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `DocStudio.tsx`, `CliAuthPage.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13846153846153847 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `Pokki`, `og.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.025 - nodes in this community are weakly interconnected._
- **Why does `ArtifactType` connect `ArtifactType` to `agentView.ts`, `src/types.ts`, `PeerPresence`, `lib/api.ts`, `cli.ts`, `TopBar.tsx`, `ArtifactDO.ts`, `App.tsx`, `routes/api.ts`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `renderAgentBody`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._