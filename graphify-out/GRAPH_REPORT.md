# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 687 files · ~332,602 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .css 1, .jsonc 1)

## Summary
- 2515 nodes · 6905 edges · 100 communities (81 shown, 19 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 483 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d14aca0c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- design.ts
- src/types.ts
- dependencies
- Input
- compilerOptions
- ArtifactDO
- content.rs
- agentView.ts
- ui.rs
- bench-tokens.mjs
- devDependencies
- doHarness.ts
- components.json
- DocStudio.tsx
- design.rs
- account.rs
- web/package.json
- pageDb.ts
- bench-scale.mjs
- package.json
- src/utils.ts
- ArtifactPage.tsx
- HomePage.tsx
- pageRuntime.tsx
- context-menu.tsx
- allowBuilds
- CliAuthPage.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- do-suggestions.test.ts
- routes/api.ts
- steps
- pokki
- BoardStudio.tsx
- mcp.ts
- SheetStudio.tsx
- src/index.ts
- worker.test.ts
- caps.test.ts
- CommentsDrawer.tsx
- search-api.test.ts
- react
- commands/types.rs
- live.rs
- resolveAccess
- schema.ts
- outline.test.ts
- aiCredits.ts
- rateLimit.ts
- sourceLoc.ts
- shared/types.rs
- src/http.rs
- lib/keyBridge.ts
- lib/api.ts
- applyInPlaceEdit
- changes.test.ts
- do-ask-webhook.test.ts
- ref_vitest
- fixtures.rs
- FormStudio.tsx
- do-db.test.ts
- shared.test.ts
- plans.ts
- ArtifactType
- CommandCenter.tsx
- worker/index.ts
- cli-ci.yml
- Pokki plugin for Claude Code
- run.mjs
- CanvasStudio.tsx
- main.tsx
- mock.mjs
- do-lifecycle.test.ts
- Tracking plan
- scenarios.mjs
- AppStudio.tsx
- exportPptx.ts
- ArtifactNode.tsx
- save_config
- device-auth.test.ts
- authClient.ts
- cli-dist.test.ts
- catalog.test.ts
- pokki CLI snapshot suite
- install.sh script
- cliFixtures.test.ts
- asks-api.test.ts
- release-local.sh
- exportDocx.ts
- pokki
- agent-view-cache.test.ts

## God Nodes (most connected - your core abstractions)
1. `Button()` - 82 edges
2. `react` - 70 edges
3. `DashboardPage()` - 53 edges
4. `cn` - 52 edges
5. `ArtifactDO` - 48 edges
6. `ArtifactPage()` - 45 edges
7. `FormStudio()` - 42 edges
8. `Config` - 40 edges
9. `lucide-react` - 40 edges
10. `DashboardStudio()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `DesignSystemStudioProps` --references--> `DesignSystemData`  [EXTRACTED]
  apps/web/src/studios/design/DesignSystemStudio.tsx → packages/shared/src/types.ts
- `DocStudioProps` --references--> `CommentAnchor`  [EXTRACTED]
  apps/web/src/studios/doc/DocStudio.tsx → packages/shared/src/types.ts
- `DocStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/doc/DocStudio.tsx → packages/shared/src/types.ts
- `SheetStudioProps` --references--> `SheetData`  [EXTRACTED]
  apps/web/src/studios/sheet/SheetStudio.tsx → packages/shared/src/types.ts

## Import Cycles
- 1-file cycle: `packages/cli/tests/ported.rs -> packages/cli/tests/ported.rs`
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`
- 2-file cycle: `packages/cli/src/config.rs -> packages/cli/src/http.rs -> packages/cli/src/config.rs`
- 2-file cycle: `packages/cli/src/flags.rs -> packages/cli/src/http.rs -> packages/cli/src/flags.rs`
- 4-file cycle: `apps/web/worker/lib/access.ts -> apps/web/worker/lib/auth.ts -> apps/web/worker/lib/betterAuth.ts -> apps/web/worker/lib/analytics.ts -> apps/web/worker/lib/access.ts`

## Communities (100 total, 19 thin omitted)

### Community 0 - "design.ts"
Cohesion: 0.12
Nodes (29): renderDesignSystem(), checkDrift(), ContrastCheck, contrastChecks(), contrastRatio(), cssBlock(), cssVarName(), DriftReport (+21 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (115): AskPanelProps, RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema (+107 more)

### Community 2 - "dependencies"
Cohesion: 0.05
Nodes (38): dependencies, @afa/shared@workspace:*, @better-auth/mcp@1.7.30, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4 (+30 more)

### Community 3 - "Input"
Cohesion: 0.26
Nodes (12): AccessSection(), Input(), Switch(), accessFetch(), addGrant(), getAccess(), removeGrant(), setRequireSignIn() (+4 more)

### Community 4 - "compilerOptions"
Cohesion: 0.05
Nodes (36): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+28 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.07
Nodes (29): ArtifactDO, editableText(), headerBase(), pickColor(), aesKey(), b64(), Cell, cell() (+21 more)

### Community 6 - "content.rs"
Cohesion: 0.14
Nodes (40): author(), base36(), create(), db(), enc(), encodes_like_js(), link_design(), now_ms() (+32 more)

### Community 7 - "agentView.ts"
Cohesion: 0.08
Nodes (42): FormStudioProps, agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary() (+34 more)

### Community 8 - "ui.rs"
Cohesion: 0.05
Nodes (68): Flag, On, Val, len16(), slice16(), apply_budget(), fence_count(), argv() (+60 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.08
Nodes (27): @sentry/cloudflare@11.24.0, devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0 (+19 more)

### Community 11 - "doHarness.ts"
Cohesion: 0.08
Nodes (7): Msg, Conflict, ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN

### Community 12 - "components.json"
Cohesion: 0.10
Nodes (20): aliases, components, hooks, lib, utils, iconLibrary, menuAccent, menuColor (+12 more)

### Community 13 - "DocStudio.tsx"
Cohesion: 0.11
Nodes (22): DotIcon(), TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+14 more)

### Community 14 - "design.rs"
Cohesion: 0.07
Nodes (52): check_drift(), contrast_checks(), contrast_ratio(), ContrastCheck, css_block(), css_var_name(), dark_media(), declaration() (+44 more)

### Community 15 - "account.rs"
Cohesion: 0.13
Nodes (38): access(), body(), checksum_for(), checksum_lines(), config(), device_label(), encode(), encodes_like_encode_uri_component() (+30 more)

### Community 16 - "web/package.json"
Cohesion: 0.07
Nodes (29): exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @modelcontextprotocol/server@2.4.0, parse5@^8.1.1, pptxgenjs@^4.0.1, react-dom@^19.1.0, shadcn@^4.24.1, @tiptap/extension-table@^3.35.2 (+21 more)

### Community 17 - "pageDb.ts"
Cohesion: 0.12
Nodes (16): collections(), DB_MAX_ROW_BYTES, DB_MAX_ROWS, DbCaller, DbRow, DbRules, DEFAULT_RULE, getRow() (+8 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.12
Nodes (16): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+8 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.09
Nodes (39): Change, Collections, diffStep(), Entity, esc(), isObj(), keyedList(), keyOf() (+31 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.06
Nodes (28): ExportOption, applyArtifactOps(), createArtifact(), listFormResponses(), updateArtifact(), setRenderToken(), clearEditSecretForArtifact(), getEditSecretForArtifact() (+20 more)

### Community 22 - "HomePage.tsx"
Cohesion: 0.17
Nodes (21): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+13 more)

### Community 23 - "pageRuntime.tsx"
Cohesion: 0.19
Nodes (15): askAi(), kvRequest(), listComments(), postComment(), dbFetch(), download(), isScoped(), listen() (+7 more)

### Community 24 - "context-menu.tsx"
Cohesion: 0.07
Nodes (5): ContextMenuContent(), OverlayScope(), PopoverContent(), SheetContent(), SheetOverlay()

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.12
Nodes (35): App(), PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle() (+27 more)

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
Cohesion: 0.03
Nodes (15): PEER_COLORS, WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+7 more)

### Community 33 - "steps"
Cohesion: 0.05
Nodes (41): defaults, env, runs-on, steps, strategy, concurrency, run, CC_aarch64_unknown_linux_musl (+33 more)

### Community 35 - "BoardStudio.tsx"
Cohesion: 0.09
Nodes (29): CommentsDrawerProps, AppStudioProps, AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph() (+21 more)

### Community 36 - "mcp.ts"
Cohesion: 0.14
Nodes (20): Api, apiError(), Ask, askLine(), Comment, commentLine(), fail(), flat() (+12 more)

### Community 37 - "SheetStudio.tsx"
Cohesion: 0.10
Nodes (35): SheetStudio, escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode() (+27 more)

### Community 38 - "src/index.ts"
Cohesion: 0.05
Nodes (48): aiCreditsUsed(), getUserUsage(), getWorkspaceUsage(), GUEST_EMAIL_SUFFIX, GUEST_ERROR, internalCallers, TOP_LEVEL_SQL, UserRow (+40 more)

### Community 39 - "worker.test.ts"
Cohesion: 0.09
Nodes (30): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+22 more)

### Community 40 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 41 - "CommentsDrawer.tsx"
Cohesion: 0.31
Nodes (10): CommentsDrawer(), formatAnchorLabel(), hasAnchor(), Tabs(), TabsList(), tabsListVariants, TabsTrigger(), listPeople() (+2 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 43 - "react"
Cohesion: 0.09
Nodes (43): AskPanel(), Badge(), badgeVariants, Button(), buttonVariants, Progress(), ProgressIndicator(), ProgressTrack() (+35 more)

### Community 44 - "commands/types.rs"
Cohesion: 0.21
Nodes (34): arg(), basename(), board(), call(), canvas(), design(), doc(), ds() (+26 more)

### Community 45 - "live.rs"
Cohesion: 0.07
Nodes (37): answer(), channel(), INSTRUCTIONS, iso(), iso_matches_to_iso_string(), keep_alive(), listen(), next_text() (+29 more)

### Community 46 - "resolveAccess"
Cohesion: 0.13
Nodes (26): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), loadUserProfile(), mapUserRow(), resolveAuthUser() (+18 more)

### Community 47 - "schema.ts"
Cohesion: 0.12
Nodes (15): drizzle-orm@^0.45.4, account, authSchema, jwks, oauthAccessToken, oauthClient, oauthClientAssertion, oauthClientResource (+7 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "aiCredits.ts"
Cohesion: 0.24
Nodes (10): AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS, aiAccountFor(), aiPeriod(), chargeAiCredit(), refundAiCredit(), freePlan() (+2 more)

### Community 50 - "rateLimit.ts"
Cohesion: 0.40
Nodes (5): Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests(), publicWriteLimit()

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "shared/types.rs"
Cohesion: 0.11
Nodes (27): AGAIN, device_poll_step(), PollStep, Approved, Fail, Retry, Wait, ARTIFACT_TYPES (+19 more)

### Community 53 - "src/http.rs"
Cohesion: 0.13
Nodes (17): account_get(), api_json(), api_text(), ApiRes, bearer(), CliError, confirm_destructive(), get_raw() (+9 more)

### Community 54 - "lib/keyBridge.ts"
Cohesion: 0.20
Nodes (7): KeyMessage, pickingFrames, recent, sandboxKey(), underRate(), useSandboxKeyBridge(), forwardableKey()

### Community 55 - "lib/api.ts"
Cohesion: 0.09
Nodes (45): DotMeter(), PokkiLogo(), daysLeft(), timeAgo(), DropdownMenuLabel(), ConnectedApp, createWorkspace(), deletePokki() (+37 more)

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 59 - "ref_vitest"
Cohesion: 0.08
Nodes (4): app(), call(), sent, app

### Community 60 - "fixtures.rs"
Cohesion: 0.13
Nodes (21): Anchor, cell_ref(), digits(), id_segment(), is_uuid(), Lines, parse_address(), PokkiAddress (+13 more)

### Community 61 - "FormStudio.tsx"
Cohesion: 0.14
Nodes (45): SelectionActionBar(), SelectionActionButton(), ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent(), CardDescription() (+37 more)

### Community 64 - "shared.test.ts"
Cohesion: 0.14
Nodes (14): renderAgentBody(), describeChanges(), lineDiff(), BUILTIN_TEMPLATES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema (+6 more)

### Community 66 - "plans.ts"
Cohesion: 0.16
Nodes (13): fakeD1(), catalogFromProducts(), count, MetaSchema, PlanCatalog, PlanPrice, PolarProductLike, priceOf() (+5 more)

### Community 67 - "ArtifactType"
Cohesion: 0.13
Nodes (13): DotIconKind, P, PATTERNS, TopBarProps, KIND_MAP, KindInfo, KINDS, RecentArtifactItem (+5 more)

### Community 68 - "CommandCenter.tsx"
Cohesion: 0.12
Nodes (26): bindingOf(), CheatSheetList(), CommandCenter(), groupOf(), Item, nameOf(), Palette(), ShortcutRow() (+18 more)

### Community 70 - "worker/index.ts"
Cohesion: 0.09
Nodes (28): app, analyticsId(), capture(), POSTHOG_HOST, Props, REFUSAL_CODES, Rule, RULES (+20 more)

### Community 71 - "cli-ci.yml"
Cohesion: 0.09
Nodes (24): run, jobs, rust, shared, name, on, pull_request, push (+16 more)

### Community 72 - "Pokki plugin for Claude Code"
Cohesion: 0.50
Nodes (3): Channel (two-way, research preview), Monitor (listening), Pokki plugin for Claude Code

### Community 73 - "run.mjs"
Cohesion: 0.12
Nodes (23): argv, block(), flush(), HERE, jobs, normalize(), picked, q() (+15 more)

### Community 74 - "CanvasStudio.tsx"
Cohesion: 0.09
Nodes (51): KeyHint(), authHeaders(), createCanvasSubArtifact(), getCanvasSubSecrets(), uploadAsset(), ClipKind, freshCopies(), Item (+43 more)

### Community 75 - "main.tsx"
Cohesion: 0.29
Nodes (8): posthog-js@1.457.14, @sentry/react@11.24.0, analyticsUrl(), initObservability(), scrub(), scrubUrls(), posthog-js, @sentry/react

### Community 76 - "mock.mjs"
Cohesion: 0.10
Nodes (22): APP_DATA, CHANGED, COMMENTS, DOC_MD, DS_DATA, fixtures(), frame(), FREE (+14 more)

### Community 78 - "Tracking plan"
Cohesion: 0.29
Nodes (6): Browser events (PostHog), Errors and performance (Sentry), Legal basis and rules, Possible later (needs a consent banner first), Server events (PostHog), Tracking plan

### Community 79 - "scenarios.mjs"
Cohesion: 0.11
Nodes (17): IDS, OWNER_ASK, USER, ALL, ANON, BARE, DOWN, FILES (+9 more)

### Community 82 - "AppStudio.tsx"
Cohesion: 0.12
Nodes (12): ContextMenu(), ContextMenuEntry, ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps, FieldSeparator(), fieldVariants (+4 more)

### Community 84 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 85 - "ArtifactNode.tsx"
Cohesion: 0.13
Nodes (21): VersionDrawerProps, getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview() (+13 more)

### Community 86 - "save_config"
Cohesion: 0.14
Nodes (15): ui, cache_user(), DEFAULT_URL, env(), get_config_path(), home(), load_config(), save_config() (+7 more)

### Community 90 - "authClient.ts"
Cohesion: 0.18
Nodes (10): better-auth@1.7.30, @better-auth/oauth-provider@1.7.30, @polar-sh/better-auth@^3.0.0, authClient, oauthAuthClient, oauthPost(), OAuthResult, better-auth (+2 more)

### Community 91 - "cli-dist.test.ts"
Cohesion: 0.33
Nodes (3): CLI_BUCKET, gets, objects

### Community 94 - "pokki CLI snapshot suite"
Cohesion: 0.40
Nodes (4): Files, Not covered, pokki CLI snapshot suite, What is compared

### Community 96 - "install.sh script"
Cohesion: 0.83
Nodes (3): die(), fetch(), install.sh script

### Community 97 - "cliFixtures.test.ts"
Cohesion: 0.14
Nodes (14): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix(), Case, cases(), css, designSystems (+6 more)

### Community 100 - "exportDocx.ts"
Cohesion: 0.18
Nodes (12): docx@^9.16.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), RemotePresenceExtension (+4 more)

## Knowledge Gaps
- **15 isolated node(s):** `pokki`, `RFC-6901`, `Error`, `Ask`, `Go` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 862 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `dependencies`, `Input`, `DocStudio.tsx`, `web/package.json`, `src/utils.ts`, `ArtifactPage.tsx`, `HomePage.tsx`, `pageRuntime.tsx`, `context-menu.tsx`, `CliAuthPage.tsx`, `BoardStudio.tsx`, `SheetStudio.tsx`, `CommentsDrawer.tsx`, `lib/keyBridge.ts`, `lib/api.ts`, `FormStudio.tsx`, `CommandCenter.tsx`, `CanvasStudio.tsx`, `AppStudio.tsx`, `ArtifactNode.tsx`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **What connects `pokki`, `RFC-6901`, `Error` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `design.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12298387096774194 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `react` to `dependencies`, `ArtifactType`, `CommandCenter.tsx`, `BoardStudio.tsx`, `Input`, `CommentsDrawer.tsx`, `CanvasStudio.tsx`, `DocStudio.tsx`, `web/package.json`, `AppStudio.tsx`, `ArtifactNode.tsx`, `HomePage.tsx`, `lib/api.ts`, `context-menu.tsx`, `CliAuthPage.tsx`, `FormStudio.tsx`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017241379310344827 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `routes/api.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._