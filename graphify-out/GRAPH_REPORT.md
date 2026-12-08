# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 173 files · ~136,677 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1484 nodes · 4217 edges · 84 communities (59 shown, 25 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `960c9310`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- lib/auth.ts
- src/types.ts
- dependencies
- lib/api.ts
- compilerOptions
- agentView.ts
- cli.ts
- Badge
- Button
- bench-tokens.mjs
- devDependencies
- DiagramStudio.tsx
- components.json
- src/index.ts
- shared/package.json
- cli/package.json
- ArtifactDO.ts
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
- ArtifactType
- CanvasStudio.tsx
- pokki
- docx
- ArtifactType
- src/index.ts
- MediaStudio.tsx
- plans.ts
- caps.test.ts
- search-api.test.ts
- do-asks.test.ts
- routes/auth.ts
- routes/api.ts
- @tiptap/pm
- betterAuth.ts
- outline.test.ts
- BoardStudio.tsx
- Pokki
- sourceLoc.ts
- progress.tsx
- sheet.tsx
- worker.test.ts
- authClient.ts
- applyInPlaceEdit
- changes.test.ts
- do-ops.test.ts
- doHarness.ts
- worker/index.ts
- ReviewStudio.tsx
- exportExcel.ts
- TopBar.tsx
- asks-api.test.ts
- HomePage.tsx
- agentView.test.ts
- catalog.test.ts
- billing.ts
- web/package.json
- pptxgenjs
- ask
- @polar-sh/sdk
- exceljs
- remark-gfm
- @fontsource-variable/space-grotesk@^5.3.1
- react-markdown
- @tiptap/extension-image
- @tiptap/extension-table
- @tiptap/markdown
- @univerjs/preset-sheets-core
- yjs@^13.6.24
- rand

## God Nodes (most connected - your core abstractions)
1. `Button()` - 77 edges
2. `react` - 59 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 50 edges
5. `FormStudio()` - 42 edges
6. `ArtifactPage()` - 40 edges
7. `Badge()` - 40 edges
8. `ArtifactDO` - 39 edges
9. `lucide-react` - 39 edges
10. `DashboardStudio()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `AuthMeResponse` --references--> `AccountUsage`  [EXTRACTED]
  apps/web/src/lib/api.ts → packages/shared/src/types.ts
- `AuthMeResponse` --references--> `UserProfile`  [EXTRACTED]
  apps/web/src/lib/api.ts → packages/shared/src/types.ts
- `fakeD1()` --calls--> `catalogFromProducts()`  [EXTRACTED]
  apps/web/worker/__tests__/doHarness.ts → packages/shared/src/plans.ts

## Import Cycles
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`

## Communities (84 total, 25 thin omitted)

### Community 0 - "lib/auth.ts"
Cohesion: 0.17
Nodes (11): getUserUsage(), getWorkspaceUsage(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL, UserRow, workspaceLimits(), resolveOwnerForQuota() (+3 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (72): DiagramNodePayload, RFC-6901, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema (+64 more)

### Community 2 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, lucide-react@^0.487.0, react@^19.1.0 (+16 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.11
Nodes (30): DotIcon(), timeAgo(), accessFetch(), addGrant(), createArtifact(), getAccess(), listWorkspaceMembers(), listWorkspacePokkis() (+22 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "agentView.ts"
Cohesion: 0.06
Nodes (47): AskPanelProps, ArtifactDO, sha256Hex(), timingSafeEqualHex(), cardLine(), renderAgentView(), agentViewHeader(), agentViewSection() (+39 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (34): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+26 more)

### Community 7 - "Badge"
Cohesion: 0.26
Nodes (12): AskPanel(), Badge(), badgeVariants, ScrollArea(), ScrollBar(), Separator(), VersionDrawer(), listAsks() (+4 more)

### Community 8 - "Button"
Cohesion: 0.13
Nodes (27): CommentsDrawer(), formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Button(), buttonVariants, Tabs(), TabsList() (+19 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.12
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "DiagramStudio.tsx"
Cohesion: 0.20
Nodes (17): ShareModal(), ShareModalProps, AlertTitle(), Dialog(), DialogContent(), DialogDescription(), DialogHeader(), DialogOverlay() (+9 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "src/index.ts"
Cohesion: 0.29
Nodes (6): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix(), describeChanges(), lineDiff()

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.05
Nodes (34): CommentsDrawerProps, PEER_COLORS, pickColor(), KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES, serializeKvValue() (+26 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (23): all, before, canvas, canvasFile, cleanup(), cli, d1(), everything (+15 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.17
Nodes (18): EditOp, PatchRequestSchema, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), COLLECTION_ADDRESS, Container (+10 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.05
Nodes (73): VersionDrawerProps, getArtifact(), listFormResponses(), updateArtifact(), setRenderToken(), tokens, setEditSecretForArtifact(), AppStudio (+65 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.11
Nodes (12): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+4 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.16
Nodes (24): DotMeter(), PokkiLogo(), daysLeft(), formatBytesShort(), DropdownMenuLabel(), createBillingCheckout(), createBillingPortal(), createWorkspace() (+16 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.21
Nodes (20): SelectionActionBar(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), FieldLabel() (+12 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (21): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle(), Alert() (+13 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "ref_vitest"
Cohesion: 0.11
Nodes (3): render, store, Conflict

### Community 32 - "ArtifactType"
Cohesion: 0.15
Nodes (11): DotIconKind, P, PATTERNS, TopBarProps, WorkspacePokki, KIND_MAP, KindInfo, KINDS (+3 more)

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.12
Nodes (25): authHeaders(), createCanvasSubArtifact(), getCanvasSubSecrets(), uploadAsset(), resolveClientSandboxOrigin(), editSource(), InPlaceMessage, Picked (+17 more)

### Community 36 - "ArtifactType"
Cohesion: 0.23
Nodes (6): App(), getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setStoredTheme(), upsertRecentArtifact()

### Community 37 - "src/index.ts"
Cohesion: 0.12
Nodes (25): applyWorkbookMode(), computeRangeViewportRect(), getMainGridCanvas(), getPeerSheetLocation(), isMutatingSheetCommand(), isSameSheet(), LocalSheetSelection, READ_ONLY_MUTATION_KEYWORDS (+17 more)

### Community 38 - "MediaStudio.tsx"
Cohesion: 0.18
Nodes (4): Field(), FieldSeparator(), fieldVariants, Label()

### Community 39 - "plans.ts"
Cohesion: 0.19
Nodes (10): fakeD1(), catalogFromProducts(), count, MetaSchema, PlanCatalog, PlanPrice, PolarProductLike, priceOf() (+2 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 44 - "routes/auth.ts"
Cohesion: 0.16
Nodes (10): hono@^4.7.4, createCliToken(), randomToken(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests(), authRouter (+2 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.06
Nodes (44): app, handleWs(), NO_UPGRADE_HEADER, requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner() (+36 more)

### Community 47 - "betterAuth.ts"
Cohesion: 0.18
Nodes (15): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, applyPolarPlanUpdate(), BetterAuthInstance (+7 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "BoardStudio.tsx"
Cohesion: 0.14
Nodes (22): ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants, AssigneeAvatar(), AVATAR_TONES, BoardStudio(), COLUMN_THEMES (+14 more)

### Community 50 - "Pokki"
Cohesion: 0.13
Nodes (13): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+5 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 54 - "worker.test.ts"
Cohesion: 0.09
Nodes (29): AccessRole, authCache, GrantRole, isGrantRole(), normalizeEmail(), PokkiAccess, RANK, renderSig() (+21 more)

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
Cohesion: 0.13
Nodes (6): ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN, app

### Community 60 - "worker/index.ts"
Cohesion: 0.20
Nodes (7): isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), buildAppHtml(), safeInlineScript(), safeInlineStyle(), sandboxRouter

### Community 61 - "ReviewStudio.tsx"
Cohesion: 0.17
Nodes (28): AccessSection(), ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, DialogFooter() (+20 more)

### Community 62 - "exportExcel.ts"
Cohesion: 0.36
Nodes (8): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), SheetTab, a1ToRowCol()

### Community 63 - "TopBar.tsx"
Cohesion: 0.14
Nodes (15): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+7 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.19
Nodes (15): INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), BillingToggle(), HeroBadge(), HomePage() (+7 more)

### Community 68 - "billing.ts"
Cohesion: 0.18
Nodes (11): getCatalog(), memo, createPlanCheckout(), createTeamCheckout(), findTeamProduct(), PAYING, polarBase(), polarRequest() (+3 more)

### Community 69 - "web/package.json"
Cohesion: 0.11
Nodes (17): parse5@^8.1.1, react-dom@^19.1.0, @tiptap/extension-placeholder@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/starter-kit@^3.35.2, @univerjs/presets@^1.6.3, license, name (+9 more)

### Community 72 - "ask"
Cohesion: 0.67
Nodes (3): ask(), pokki(), tokens()

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 513 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `agentView.ts` to `ArtifactDO.ts`, `Pokki`, `routes/auth.ts`, `routes/api.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0273972602739726 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `dependencies`, `lib/api.ts`, `Badge`, `DiagramStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `DashboardPage.tsx`, `FormStudio.tsx`, `CliAuthPage.tsx`, `CanvasStudio.tsx`, `ArtifactType`, `src/index.ts`, `MediaStudio.tsx`, `popover.tsx`, `BoardStudio.tsx`, `progress.tsx`, `sheet.tsx`, `ReviewStudio.tsx`, `TopBar.tsx`, `HomePage.tsx`, `web/package.json`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Architecture` connect `Pokki` to `agentView.ts`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `lib/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10606060606060606 - nodes in this community are weakly interconnected._