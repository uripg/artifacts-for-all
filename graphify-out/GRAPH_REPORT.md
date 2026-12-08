# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 184 files · ~142,243 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1598 nodes · 4234 edges · 77 communities (59 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `14b906e4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- plans.ts
- src/types.ts
- web/package.json
- lib/api.ts
- compilerOptions
- ArtifactDO
- cli.ts
- agentView.ts
- react
- bench-tokens.mjs
- devDependencies
- sha256Hex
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
- Button
- CanvasStudio.tsx
- pokki
- App.tsx
- CommentAnchor
- src/index.ts
- field.tsx
- AccessSection.tsx
- caps.test.ts
- dots.tsx
- search-api.test.ts
- do-asks.test.ts
- catalog.test.ts
- routes/api.ts
- exportDocx.ts
- schema.ts
- outline.test.ts
- sandbox.ts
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
- team-billing.test.ts
- BoardStudio.tsx
- ArtifactNode.tsx
- TopBar.tsx
- asks-api.test.ts
- HomePage.tsx
- agentView.test.ts
- src/index.ts
- @tiptap/starter-kit
- Pokki plugin for Claude Code
- exportPptx.ts
- agent-view-cache.test.ts
- AskMessage
- DiagramNode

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
10. `DashboardStudio()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `TopBarProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts
- `ArtifactNodeData` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts
- `ArtifactTypeMeta` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts

## Import Cycles
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`

## Communities (77 total, 18 thin omitted)

### Community 0 - "plans.ts"
Cohesion: 0.16
Nodes (15): catalogFromProducts(), CatalogPlan, count, freePlan(), MetaSchema, PlanCatalog, planFor(), PlanLimits (+7 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (111): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+103 more)

### Community 2 - "web/package.json"
Cohesion: 0.04
Nodes (61): dependencies, @afa/shared@workspace:*, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1 (+53 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.11
Nodes (22): timeAgo(), authHeaders(), createCanvasSubArtifact(), getCanvasSubSecrets(), listAsks(), listVersions(), listWorkspaceMembers(), listWorkspacePokkis() (+14 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (12): ArtifactDO, aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError (+4 more)

### Community 6 - "cli.ts"
Cohesion: 0.11
Nodes (32): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+24 more)

### Community 7 - "agentView.ts"
Cohesion: 0.09
Nodes (36): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines(), csv() (+28 more)

### Community 8 - "react"
Cohesion: 0.14
Nodes (25): AskPanel(), CommentsDrawer(), hasAnchor(), Badge(), badgeVariants, ScrollArea(), ScrollBar(), Separator() (+17 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.12
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "sha256Hex"
Cohesion: 0.32
Nodes (8): createCliToken(), mapUserRow(), resolveAuthUser(), randomToken(), sha256Hex(), countTreeChildren(), createCanvasSubArtifact(), resolveOwnerForQuota()

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "src/index.ts"
Cohesion: 0.27
Nodes (7): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix(), renderAgentBody(), describeChanges(), lineDiff()

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.04
Nodes (15): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+7 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.13
Nodes (22): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls() (+14 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.10
Nodes (23): formatAnchorLabel(), formatTimecodeShort(), listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), upsertRecentArtifact(), AppStudio (+15 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.09
Nodes (14): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema (+6 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.13
Nodes (27): DotMeter(), CodeChip(), daysLeft(), useCopy(), DropdownMenuLabel(), createArtifact(), createBillingCheckout(), createBillingPortal() (+19 more)

### Community 24 - "FormStudio.tsx"
Cohesion: 0.18
Nodes (20): Card(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), Table(), TableBody() (+12 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.15
Nodes (20): DotIcon(), Provider, ProviderButtons(), PROVIDERS, initials(), ThemeToggle(), Alert(), AlertDescription() (+12 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 32 - "Button"
Cohesion: 0.15
Nodes (16): ShareModal(), ShareModalProps, AlertTitle(), Button(), buttonVariants, DialogContent(), DialogDescription(), DialogOverlay() (+8 more)

### Community 33 - "CanvasStudio.tsx"
Cohesion: 0.08
Nodes (34): ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, askAi(), kvRequest(), uploadAsset(), resolveClientSandboxOrigin() (+26 more)

### Community 35 - "App.tsx"
Cohesion: 0.31
Nodes (3): App(), getStoredTheme(), setStoredTheme()

### Community 36 - "CommentAnchor"
Cohesion: 0.13
Nodes (21): CommentsDrawerProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DiagramStudioProps, DocStudioProps, FormStudioProps, MediaStudioProps (+13 more)

### Community 37 - "src/index.ts"
Cohesion: 0.10
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "field.tsx"
Cohesion: 0.18
Nodes (3): FieldSeparator(), fieldVariants, Label()

### Community 39 - "AccessSection.tsx"
Cohesion: 0.38
Nodes (8): AccessSection(), Switch(), accessFetch(), addGrant(), getAccess(), PokkiAccessSettings, removeGrant(), setRequireSignIn()

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 41 - "dots.tsx"
Cohesion: 0.33
Nodes (5): DotIconKind, P, PATTERNS, PokkiLogo(), PokkiWordmark()

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.07
Nodes (29): app, handleWs(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate(), apiRouter (+21 more)

### Community 46 - "exportDocx.ts"
Cohesion: 0.18
Nodes (12): docx@^9.16.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), RemotePresenceExtension (+4 more)

### Community 47 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "sandbox.ts"
Cohesion: 0.12
Nodes (14): isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests(), authRouter (+6 more)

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
Cohesion: 0.11
Nodes (25): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+17 more)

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
Cohesion: 0.12
Nodes (6): ALL_MIGRATIONS, fakeD1(), fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN

### Community 60 - "team-billing.test.ts"
Cohesion: 0.29
Nodes (3): isGrantRole(), workspaceRole(), USERS

### Community 61 - "BoardStudio.tsx"
Cohesion: 0.15
Nodes (47): ContextMenu(), SelectionActionBar(), SelectionActionButton(), Dialog(), DialogFooter(), DialogHeader(), DialogTitle(), Field() (+39 more)

### Community 62 - "ArtifactNode.tsx"
Cohesion: 0.12
Nodes (25): TopBarProps, VersionDrawerProps, getArtifact(), KindInfo, RecentArtifactItem, ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode() (+17 more)

### Community 63 - "TopBar.tsx"
Cohesion: 0.14
Nodes (16): ExportOption, TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+8 more)

### Community 65 - "HomePage.tsx"
Cohesion: 0.19
Nodes (15): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), getRecentArtifacts(), BillingToggle(), HeroBadge() (+7 more)

### Community 68 - "src/index.ts"
Cohesion: 0.08
Nodes (35): AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS, aiAccountFor(), aiCreditsUsed(), aiPeriod(), chargeAiCredit(), refundAiCredit() (+27 more)

### Community 73 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 599 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `Pokki`, `routes/api.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017857142857142856 - nodes in this community are weakly interconnected._
- **Why does `Architecture` connect `Pokki` to `ArtifactDO`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0449497620306716 - nodes in this community are weakly interconnected._
- **Should `lib/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11088709677419355 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._