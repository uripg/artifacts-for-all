# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 198 files · ~150,825 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1663 nodes · 4441 edges · 80 communities (62 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f596d590`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Badge
- src/types.ts
- dependencies
- DiagramStudio.tsx
- compilerOptions
- ArtifactDO
- cli.ts
- agentView.ts
- Pokki
- bench-tokens.mjs
- devDependencies
- sha256Hex
- components.json
- address.ts
- shared/package.json
- cli/package.json
- lib/api.ts
- CanvasStudio.tsx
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
- routes/api.ts
- CanvasStudio.tsx
- pokki
- lib/keyBridge.ts
- field.tsx
- src/index.ts
- history.ts
- worker.test.ts
- caps.test.ts
- dots.tsx
- search-api.test.ts
- App.tsx
- do-asks.test.ts
- routes/api.ts
- exportDocx.ts
- schema.ts
- outline.test.ts
- CommentAnchor
- web/package.json
- sourceLoc.ts
- @fontsource-variable/doto@^5.3.1
- parse5
- access.ts
- authClient.ts
- applyInPlaceEdit
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- worker/index.ts
- BoardStudio.tsx
- ArtifactNode.tsx
- DocStudio.tsx
- asks-api.test.ts
- HomePage.tsx
- remark-gfm
- lib/auth.ts
- context-menu.tsx
- AskMessage
- shadcn@^4.24.1
- Pokki plugin for Claude Code
- exportPptx.ts
- channel.ts
- agent-view-cache.test.ts
- pptxgenjs
- react-markdown
- @tiptap/markdown
- DiagramNode

## God Nodes (most connected - your core abstractions)
1. `Button()` - 77 edges
2. `react` - 64 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 50 edges
5. `ArtifactPage()` - 42 edges
6. `FormStudio()` - 42 edges
7. `Badge()` - 40 edges
8. `ArtifactDO` - 39 edges
9. `lucide-react` - 39 edges
10. `DashboardStudio()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `SheetStudioProps` --references--> `CommentAnchor`  [EXTRACTED]
  apps/web/src/studios/sheet/SheetStudio.tsx → packages/shared/src/types.ts
- `SheetStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/sheet/SheetStudio.tsx → packages/shared/src/types.ts
- `TopBarProps` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts

## Import Cycles
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`

## Communities (80 total, 18 thin omitted)

### Community 0 - "Badge"
Cohesion: 0.21
Nodes (18): AskPanel(), CommentsDrawer(), hasAnchor(), Badge(), badgeVariants, Card(), CardContent(), ScrollArea() (+10 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (111): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+103 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0 (+22 more)

### Community 3 - "DiagramStudio.tsx"
Cohesion: 0.13
Nodes (37): AccessSection(), ShareModal(), ShareModalProps, AlertTitle(), Dialog(), DialogContent(), DialogDescription(), DialogHeader() (+29 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (14): ArtifactDO, timingSafeEqualHex(), aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE (+6 more)

### Community 6 - "cli.ts"
Cohesion: 0.10
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "agentView.ts"
Cohesion: 0.08
Nodes (39): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines(), csv() (+31 more)

### Community 8 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.08
Nodes (25): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0 (+17 more)

### Community 11 - "sha256Hex"
Cohesion: 0.32
Nodes (8): createCliToken(), mapUserRow(), resolveAuthUser(), randomToken(), sha256Hex(), countTreeChildren(), createCanvasSubArtifact(), resolveOwnerForQuota()

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "address.ts"
Cohesion: 0.47
Nodes (4): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix()

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "lib/api.ts"
Cohesion: 0.10
Nodes (15): DotIcon(), timeAgo(), listWorkspaceMembers(), listWorkspacePokkis(), PokkiAccessSettings, removeWorkspaceMember(), setWorkspaceMember(), startTeamCheckout() (+7 more)

### Community 17 - "CanvasStudio.tsx"
Cohesion: 0.07
Nodes (48): SelectionActionButton(), askAi(), authHeaders(), createCanvasSubArtifact(), getArtifact(), getCanvasSubSecrets(), kvRequest(), ClipKind (+40 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.14
Nodes (21): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), canonical() (+13 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.13
Nodes (25): formatAnchorLabel(), formatTimecodeShort(), applyArtifactOps(), listFormResponses(), updateArtifact(), useUndoHistory(), setRenderToken(), setEditSecretForArtifact() (+17 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.13
Nodes (14): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+6 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.17
Nodes (22): DotMeter(), PokkiLogo(), daysLeft(), initials(), DropdownMenuLabel(), createArtifact(), createWorkspace(), deletePokki() (+14 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.14
Nodes (27): SelectionActionBar(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), DialogFooter(), FieldLabel(), Progress() (+19 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (20): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert(), AlertDescription() (+12 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 32 - "routes/api.ts"
Cohesion: 0.05
Nodes (36): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS (+28 more)

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.14
Nodes (22): Button(), buttonVariants, Textarea(), ToggleGroupContext, ToggleGroupItem(), toggleVariants, CodeNode(), CodeNodeData (+14 more)

### Community 35 - "lib/keyBridge.ts"
Cohesion: 0.25
Nodes (4): KeyMessage, sandboxKey(), useSandboxKeyBridge(), forwardableKey()

### Community 36 - "field.tsx"
Cohesion: 0.18
Nodes (4): Field(), FieldSeparator(), fieldVariants, Label()

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "history.ts"
Cohesion: 0.18
Nodes (10): Change, Collections, diffStep(), Entity, esc(), mergeSteps(), sameJson(), Step (+2 more)

### Community 39 - "worker.test.ts"
Cohesion: 0.14
Nodes (17): decodeBase64Bytes(), hmacSha256Base64(), randomHumanCode(), verifyStandardWebhookSignature(), agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta (+9 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 41 - "dots.tsx"
Cohesion: 0.40
Nodes (3): DotIconKind, P, PATTERNS

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 43 - "App.tsx"
Cohesion: 0.27
Nodes (6): App(), getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setStoredTheme(), upsertRecentArtifact()

### Community 45 - "routes/api.ts"
Cohesion: 0.04
Nodes (9): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+1 more)

### Community 46 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 47 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "CommentAnchor"
Cohesion: 0.12
Nodes (22): CommentsDrawerProps, TopBarProps, AppStudioProps, DashboardStudioProps, DiagramStudioProps, DocStudioProps, FormStudioProps, MediaStudioProps (+14 more)

### Community 50 - "web/package.json"
Cohesion: 0.09
Nodes (21): @afa/shared@workspace:*, @tiptap/extension-image@^3.35.2, @tiptap/extension-placeholder@^3.35.2, @tiptap/extension-table@^3.35.2, @ui-sdk/core@0.1.0-beta.24, @univerjs/preset-sheets-core@^1.6.3, @univerjs/presets@^1.6.3, yjs@^13.6.24 (+13 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 54 - "access.ts"
Cohesion: 0.10
Nodes (13): AccessRole, authCache, GrantRole, isGrantRole(), normalizeEmail(), PokkiAccess, RANK, renderSig() (+5 more)

### Community 55 - "authClient.ts"
Cohesion: 0.33
Nodes (5): better-auth@^1.7.29, @polar-sh/better-auth@^3.0.0, authClient, better-auth, @polar-sh/better-auth

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "doHarness.ts"
Cohesion: 0.09
Nodes (6): Conflict, ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN

### Community 60 - "worker/index.ts"
Cohesion: 0.10
Nodes (21): app, NO_UPGRADE_HEADER, isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit() (+13 more)

### Community 61 - "BoardStudio.tsx"
Cohesion: 0.11
Nodes (23): ContextMenu(), ContextMenuEntry, ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps, AssigneeAvatar(), AVATAR_TONES (+15 more)

### Community 62 - "ArtifactNode.tsx"
Cohesion: 0.12
Nodes (24): VersionDrawerProps, KIND_MAP, KindInfo, KINDS, ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData (+16 more)

### Community 63 - "DocStudio.tsx"
Cohesion: 0.12
Nodes (18): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+10 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.19
Nodes (18): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+10 more)

### Community 68 - "lib/auth.ts"
Cohesion: 0.08
Nodes (43): AuthContext, getWorkspaceUsage(), TOP_LEVEL_SQL, UserRow, workspaceLimits(), applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+35 more)

### Community 69 - "context-menu.tsx"
Cohesion: 0.06
Nodes (15): ContextMenuContent(), OverlayScope(), PopoverContent(), SheetContent(), SheetOverlay(), AppHotkeyId, appHotkeys, ariaKeys() (+7 more)

### Community 72 - "Pokki plugin for Claude Code"
Cohesion: 0.50
Nodes (3): Channel (two-way, research preview), Monitor (listening), Pokki plugin for Claude Code

### Community 73 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 624 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `Pokki`, `worker/index.ts`, `routes/api.ts`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017857142857142856 - nodes in this community are weakly interconnected._
- **Why does `react` connect `CanvasStudio.tsx` to `Badge`, `dependencies`, `DiagramStudio.tsx`, `lib/api.ts`, `CanvasStudio.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `lib/keyBridge.ts`, `field.tsx`, `src/index.ts`, `history.ts`, `App.tsx`, `web/package.json`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `DocStudio.tsx`, `HomePage.tsx`, `context-menu.tsx`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `CanvasStudio.tsx` to `Badge`, `HomePage.tsx`, `dependencies`, `DiagramStudio.tsx`, `field.tsx`, `context-menu.tsx`, `dots.tsx`, `CanvasStudio.tsx`, `web/package.json`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `BoardStudio.tsx`, `ArtifactNode.tsx`, `DocStudio.tsx`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `DiagramStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13031914893617022 - nodes in this community are weakly interconnected._