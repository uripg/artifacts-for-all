# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 238 files · ~186,104 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 2033 nodes · 5250 edges · 105 communities (73 shown, 32 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ad981166`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- design.ts
- src/types.ts
- web/package.json
- Button
- compilerOptions
- ArtifactDO
- cli.ts
- agentView.ts
- ui.ts
- bench-tokens.mjs
- devDependencies
- doHarness.ts
- components.json
- DocStudio.tsx
- shared/package.json
- cli/package.json
- web/package.json
- DashboardPage.tsx
- bench-scale.mjs
- package.json
- history.ts
- ArtifactPage.tsx
- HomePage.tsx
- pageRuntime.tsx
- @tanstack/react-hotkeys
- allowBuilds
- CliAuthPage.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- do-suggestions.test.ts
- routes/api.ts
- plans.ts
- pokki
- BoardStudio.tsx
- mcp.ts
- src/index.ts
- betterAuth.ts
- worker.test.ts
- caps.test.ts
- Pokki
- search-api.test.ts
- CommentsDrawer.tsx
- history.ts
- pageDb.ts
- exportDocx.ts
- schema.ts
- outline.test.ts
- react
- sourceLoc.ts
- ArtifactDO.ts
- address.ts
- lib/keyBridge.ts
- lib/api.ts
- applyInPlaceEdit
- changes.test.ts
- do-asks.test.ts
- ref_vitest
- DesignSystemStudio.tsx
- FormStudio.tsx
- do-db.test.ts
- App.tsx
- hotkeys.ts
- ui.test.ts
- lib/auth.ts
- src/index.ts
- CommandCenter.tsx
- analytics.test.ts
- worker/index.ts
- asks-api.test.ts
- Pokki plugin for Claude Code
- ArtifactComment
- CanvasStudio.tsx
- main.tsx
- sheet.tsx
- do-lifecycle.test.ts
- Tracking plan
- channel.ts
- agent-view-cache.test.ts
- do-ops.test.ts
- ask
- exportPptx.ts
- ArtifactNode.tsx
- yjs@^13.6.24
- rand
- worker/__tests__/patch-range.test.ts
- @better-auth/oauth-provider
- @fontsource/space-mono@^5.3.1
- @fontsource-variable/space-grotesk@^5.3.1
- parse5
- @polar-sh/better-auth
- pptxgenjs
- react-markdown
- shadcn@^4.24.1
- @tiptap/extension-task-item
- @tiptap/markdown
- @tiptap/pm
- @tiptap/starter-kit
- tw-animate-css@^1.4.0
- zod4
- ShapeKind

## God Nodes (most connected - your core abstractions)
1. `Button()` - 82 edges
2. `react` - 70 edges
3. `DashboardPage()` - 53 edges
4. `main()` - 52 edges
5. `cn` - 52 edges
6. `ArtifactDO` - 47 edges
7. `ArtifactPage()` - 44 edges
8. `FormStudio()` - 42 edges
9. `lucide-react` - 40 edges
10. `DashboardStudio()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `pokkiServer()` --calls--> `applyBudget()`  [EXTRACTED]
  apps/web/worker/routes/mcp.ts → packages/shared/src/utils.ts
- `retitle()` --calls--> `applyInPlaceEdit()`  [EXTRACTED]
  apps/web/worker/__tests__/edit-in-place.test.ts → packages/shared/src/inPlace.ts
- `aiAccountFor()` --calls--> `planFor()`  [EXTRACTED]
  apps/web/worker/lib/aiCredits.ts → packages/shared/src/plans.ts

## Import Cycles
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`
- 4-file cycle: `apps/web/worker/lib/access.ts -> apps/web/worker/lib/auth.ts -> apps/web/worker/lib/betterAuth.ts -> apps/web/worker/lib/analytics.ts -> apps/web/worker/lib/access.ts`

## Communities (105 total, 32 thin omitted)

### Community 0 - "design.ts"
Cohesion: 0.12
Nodes (29): renderDesignSystem(), checkDrift(), ContrastCheck, contrastChecks(), contrastRatio(), cssBlock(), cssVarName(), DriftReport (+21 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (117): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+109 more)

### Community 2 - "web/package.json"
Cohesion: 0.07
Nodes (29): dependencies, @afa/shared@workspace:*, better-auth@1.7.30, @better-auth/mcp@1.7.30, cn@^0.5.2, @fontsource-variable/doto@^5.3.1, hono@^4.7.4, lucide-react@^0.487.0 (+21 more)

### Community 3 - "Button"
Cohesion: 0.17
Nodes (18): Button(), buttonVariants, Textarea(), CodeNode(), CodeNodeData, ImageNode(), ImageNodeData, MarkdownNode() (+10 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (43): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+35 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (12): ArtifactDO, aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError (+4 more)

### Community 6 - "cli.ts"
Cohesion: 0.08
Nodes (43): accountGet(), apiJson(), apiText(), authWriteHeaders(), baseVersion(), cacheUser(), cliVersion(), Comment (+35 more)

### Community 7 - "agentView.ts"
Cohesion: 0.09
Nodes (40): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines(), csv() (+32 more)

### Community 8 - "ui.ts"
Cohesion: 0.11
Nodes (44): askScreen(), b, bg(), chip(), CliError, createdScreen(), cut(), errorScreen() (+36 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.08
Nodes (27): @sentry/cloudflare@11.24.0, devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0 (+19 more)

### Community 11 - "doHarness.ts"
Cohesion: 0.08
Nodes (6): Conflict, ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "DocStudio.tsx"
Cohesion: 0.12
Nodes (18): TopBar(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem(), DropdownMenuSeparator(), DropdownMenuTrigger(), createSuggestion() (+10 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (25): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+17 more)

### Community 16 - "web/package.json"
Cohesion: 0.09
Nodes (21): docx@^9.16.2, exceljs@^4.4.0, @modelcontextprotocol/server@2.4.0, posthog-js@1.457.14, @tiptap/extension-placeholder@^3.35.2, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-list@^3.35.2, @univerjs/presets@^1.6.3 (+13 more)

### Community 17 - "DashboardPage.tsx"
Cohesion: 0.14
Nodes (28): DotMeter(), PokkiLogo(), CodeChip(), daysLeft(), timeAgo(), useCopy(), DropdownMenuLabel(), createBillingCheckout() (+20 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (23): all, before, canvas, canvasFile, cleanup(), cli, d1(), everything (+15 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "history.ts"
Cohesion: 0.13
Nodes (22): EditOp, PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), canonical() (+14 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.13
Nodes (27): ExportOption, applyArtifactOps(), authHeaders(), getArtifact(), listFormResponses(), updateArtifact(), setRenderToken(), clearEditSecretForArtifact() (+19 more)

### Community 22 - "HomePage.tsx"
Cohesion: 0.15
Nodes (17): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), KIND_MAP, KindInfo, KINDS (+9 more)

### Community 23 - "pageRuntime.tsx"
Cohesion: 0.13
Nodes (22): askAi(), kvRequest(), listComments(), postComment(), uploadAsset(), dbFetch(), download(), isScoped() (+14 more)

### Community 24 - "@tanstack/react-hotkeys"
Cohesion: 0.22
Nodes (4): ContextMenuContent(), OverlayScope(), PopoverContent(), @tanstack/react-hotkeys

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.10
Nodes (35): DotIcon(), DotIconKind, P, PATTERNS, PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS (+27 more)

### Community 27 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, deploy, dev, sourcemaps, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.18
Nodes (10): Design System (`design-system` kind), Listening for asks, Page Runtime (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Reading big trees (the ladder) (+2 more)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 32 - "routes/api.ts"
Cohesion: 0.07
Nodes (34): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), workspaceRole(), getWorkspaceUsage() (+26 more)

### Community 33 - "plans.ts"
Cohesion: 0.16
Nodes (15): fakeD1(), catalogFromProducts(), CatalogPlan, count, freePlan(), MetaSchema, PlanCatalog, planFor() (+7 more)

### Community 35 - "BoardStudio.tsx"
Cohesion: 0.11
Nodes (31): AccessSection(), SelectContent(), SelectGroup(), SelectItem(), SelectTrigger(), SelectValue(), Switch(), accessFetch() (+23 more)

### Community 36 - "mcp.ts"
Cohesion: 0.13
Nodes (21): Api, apiError(), Ask, askLine(), Comment, commentLine(), fail(), flat() (+13 more)

### Community 37 - "src/index.ts"
Cohesion: 0.09
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "betterAuth.ts"
Cohesion: 0.07
Nodes (41): AuthContext, internalCallers, loadUserProfile(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL, UserRow, applyPolarPlanUpdate() (+33 more)

### Community 39 - "worker.test.ts"
Cohesion: 0.11
Nodes (25): AccessRole, authCache, GrantRole, normalizeEmail(), PokkiAccess, RANK, renderSig(), signRenderToken() (+17 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 41 - "Pokki"
Cohesion: 0.12
Nodes (14): Access model, Architecture, For agents: the CLI, From Claude chat: the MCP connector, License, Local development and self-hosting, Pokki, Types (+6 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 43 - "CommentsDrawer.tsx"
Cohesion: 0.13
Nodes (25): AskPanel(), AskPanelProps, CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), hasAnchor(), Badge(), badgeVariants (+17 more)

### Community 44 - "history.ts"
Cohesion: 0.17
Nodes (17): Change, Collections, diffStep(), Entity, esc(), isObj(), keyedList(), keyOf() (+9 more)

### Community 45 - "pageDb.ts"
Cohesion: 0.12
Nodes (16): collections(), DB_MAX_ROW_BYTES, DB_MAX_ROWS, DbCaller, DbRow, DbRules, DEFAULT_RULE, getRow() (+8 more)

### Community 46 - "exportDocx.ts"
Cohesion: 0.70
Nodes (4): convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns()

### Community 47 - "schema.ts"
Cohesion: 0.12
Nodes (15): drizzle-orm@^0.45.4, account, authSchema, jwks, oauthAccessToken, oauthClient, oauthClientAssertion, oauthClientResource (+7 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 50 - "react"
Cohesion: 0.08
Nodes (17): class-variance-authority@^0.7.1, TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), FieldSeparator(), fieldVariants, Label() (+9 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "ArtifactDO.ts"
Cohesion: 0.03
Nodes (15): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+7 more)

### Community 53 - "address.ts"
Cohesion: 0.47
Nodes (4): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix()

### Community 54 - "lib/keyBridge.ts"
Cohesion: 0.21
Nodes (6): KeyMessage, pickingFrames, recent, sandboxKey(), underRate(), forwardableKey()

### Community 55 - "lib/api.ts"
Cohesion: 0.11
Nodes (21): ConnectedApp, createArtifact(), listWorkspaceMembers(), listWorkspacePokkis(), PokkiAccessSettings, removeWorkspaceMember(), setWorkspaceMember(), startTeamCheckout() (+13 more)

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 60 - "DesignSystemStudio.tsx"
Cohesion: 0.12
Nodes (5): getDesignConsumers(), ComponentPreview(), DesignSystemStudioProps, fill(), Section

### Community 61 - "FormStudio.tsx"
Cohesion: 0.12
Nodes (46): SelectionActionBar(), SelectionActionButton(), ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription() (+38 more)

### Community 63 - "App.tsx"
Cohesion: 0.26
Nodes (7): App(), useSandboxKeyBridge(), getRecentArtifacts(), getStoredTheme(), RecentArtifactItem, setStoredTheme(), upsertRecentArtifact()

### Community 64 - "hotkeys.ts"
Cohesion: 0.20
Nodes (10): AppHotkeyId, appHotkeys, ariaKeys(), CODE_CHARS, Custom, definitions, RESERVED_CHORDS, useHotkeyLabel() (+2 more)

### Community 65 - "ui.test.ts"
Cohesion: 0.25
Nodes (6): backoffMs(), devicePollStep(), intervalSeconds(), PollStep, bytesPair(), isStyled()

### Community 66 - "lib/auth.ts"
Cohesion: 0.14
Nodes (11): AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS, aiAccountFor(), aiCreditsUsed(), aiPeriod(), chargeAiCredit(), refundAiCredit() (+3 more)

### Community 67 - "src/index.ts"
Cohesion: 0.08
Nodes (22): POKKI_CLIP_TYPE, renderAgentBody(), describeChanges(), lineDiff(), BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE (+14 more)

### Community 68 - "CommandCenter.tsx"
Cohesion: 0.27
Nodes (14): bindingOf(), CheatSheetList(), CommandCenter(), groupOf(), Item, nameOf(), Palette(), ShortcutRow() (+6 more)

### Community 69 - "analytics.test.ts"
Cohesion: 0.67
Nodes (3): app(), call(), sent

### Community 70 - "worker/index.ts"
Cohesion: 0.09
Nodes (27): app, NO_UPGRADE_HEADER, analyticsId(), capture(), POSTHOG_HOST, Props, REFUSAL_CODES, Rule (+19 more)

### Community 72 - "Pokki plugin for Claude Code"
Cohesion: 0.50
Nodes (3): Channel (two-way, research preview), Monitor (listening), Pokki plugin for Claude Code

### Community 73 - "ArtifactComment"
Cohesion: 0.33
Nodes (5): AgentViewInput, fixtures, tiptap, ArtifactComment, FormResponse

### Community 74 - "CanvasStudio.tsx"
Cohesion: 0.07
Nodes (53): KeyHint(), ContextMenu(), ContextMenuEntry, ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps, createCanvasSubArtifact() (+45 more)

### Community 75 - "main.tsx"
Cohesion: 0.17
Nodes (12): react-dom@^19.1.0, @sentry/react@11.24.0, loadCustomHotkeys(), saveCustomHotkeys(), analyticsUrl(), initObservability(), scrub(), scrubUrls() (+4 more)

### Community 78 - "Tracking plan"
Cohesion: 0.29
Nodes (6): Browser events (PostHog), Errors and performance (Sentry), Legal basis and rules, Possible later (needs a consent banner first), Server events (PostHog), Tracking plan

### Community 79 - "channel.ts"
Cohesion: 0.29
Nodes (4): Msg, runChannel(), confirmDestructive(), confirmMode()

### Community 82 - "ask"
Cohesion: 0.67
Nodes (3): ask(), pokki(), tokens()

### Community 84 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 85 - "ArtifactNode.tsx"
Cohesion: 0.11
Nodes (15): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+7 more)

## Knowledge Gaps
- **3 isolated node(s):** `RFC-8252`, `RFC-6901`, `RFC-9728`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 771 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `web/package.json`, `Button`, `DocStudio.tsx`, `web/package.json`, `DashboardPage.tsx`, `ArtifactPage.tsx`, `HomePage.tsx`, `pageRuntime.tsx`, `@tanstack/react-hotkeys`, `CliAuthPage.tsx`, `BoardStudio.tsx`, `src/index.ts`, `CommentsDrawer.tsx`, `history.ts`, `context-menu.tsx`, `lib/keyBridge.ts`, `lib/api.ts`, `DesignSystemStudio.tsx`, `FormStudio.tsx`, `App.tsx`, `hotkeys.ts`, `CommandCenter.tsx`, `CanvasStudio.tsx`, `main.tsx`, `sheet.tsx`, `ArtifactNode.tsx`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **What connects `RFC-8252`, `RFC-6901`, `RFC-9728` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `design.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12298387096774194 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `Pokki`, `ArtifactDO.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.01694915254237288 - nodes in this community are weakly interconnected._
- **Why does `hono` connect `worker/index.ts` to `routes/api.ts`, `web/package.json`, `mcp.ts`, `analytics.test.ts`, `betterAuth.ts`, `web/package.json`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._