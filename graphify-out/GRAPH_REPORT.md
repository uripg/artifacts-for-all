# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 672 files · ~325,675 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .css 1, .jsonc 1)

## Summary
- 2385 nodes · 6961 edges · 107 communities (85 shown, 22 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 474 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e482e717`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- design.ts
- src/types.ts
- dependencies
- Button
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
- DashboardPage.tsx
- bench-scale.mjs
- package.json
- history.ts
- ArtifactPage.tsx
- HomePage.tsx
- pageRuntime.tsx
- sheet.tsx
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
- univerAdapter.ts
- betterAuth.ts
- worker.test.ts
- caps.test.ts
- Pokki
- search-api.test.ts
- CommentsDrawer.tsx
- commands/types.rs
- live.rs
- exportDocx.ts
- schema.ts
- outline.test.ts
- progress.tsx
- sourceLoc.ts
- shared/types.rs
- src/http.rs
- lib/keyBridge.ts
- lib/api.ts
- applyInPlaceEdit
- changes.test.ts
- do-asks.test.ts
- ref_vitest
- fixtures.rs
- FormStudio.tsx
- do-db.test.ts
- save_config
- hotkeys.ts
- ported.rs
- lib/auth.ts
- ArtifactType
- CommandCenter.tsx
- analytics.test.ts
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
- CommentAnchor
- do-ops.test.ts
- SheetStudio.tsx
- exportPptx.ts
- ArtifactNode.tsx
- liveData.ts
- exportExcel.ts
- js.rs
- authClient.ts
- cli-dist.test.ts
- ContextMenu.tsx
- catalog.test.ts
- pokki CLI snapshot suite
- pptxgenjs
- install.sh script
- do-base-version.test.ts
- release-local.sh
- SuggestionsExtension.ts
- @tiptap/extension-placeholder
- zod@^3.25.0
- pokki

## God Nodes (most connected - your core abstractions)
1. `Button()` - 82 edges
2. `react` - 70 edges
3. `DashboardPage()` - 53 edges
4. `cn` - 52 edges
5. `ArtifactPage()` - 47 edges
6. `ArtifactDO` - 47 edges
7. `FormStudio()` - 42 edges
8. `lucide-react` - 40 edges
9. `Config` - 39 edges
10. `DashboardStudio()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `WsAttachment` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/worker/do/ArtifactDO.ts → packages/shared/src/types.ts
- `AskPanelProps` --references--> `AskMessage`  [EXTRACTED]
  apps/web/src/components/AskPanel.tsx → packages/shared/src/types.ts
- `CommentsDrawerProps` --references--> `ArtifactComment`  [EXTRACTED]
  apps/web/src/components/CommentsDrawer.tsx → packages/shared/src/types.ts
- `TopBarProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts

## Import Cycles
- 1-file cycle: `packages/cli/tests/ported.rs -> packages/cli/tests/ported.rs`
- 2-file cycle: `packages/cli/src/flags.rs -> packages/cli/src/http.rs -> packages/cli/src/flags.rs`
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`
- 2-file cycle: `packages/cli/src/config.rs -> packages/cli/src/http.rs -> packages/cli/src/config.rs`
- 4-file cycle: `apps/web/worker/lib/access.ts -> apps/web/worker/lib/auth.ts -> apps/web/worker/lib/betterAuth.ts -> apps/web/worker/lib/analytics.ts -> apps/web/worker/lib/access.ts`

## Communities (107 total, 22 thin omitted)

### Community 0 - "design.ts"
Cohesion: 0.08
Nodes (44): getDesignConsumers(), ComponentPreview(), DesignSystemStudio(), fill(), formatAddress(), parseAddress(), PokkiAddress, resolvePrefix() (+36 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (124): PEER_COLORS, WsAttachment, RFC-6901, AgentViewInput, renderAgentBody(), describeChanges(), lineDiff(), BUILTIN_TEMPLATES (+116 more)

### Community 2 - "dependencies"
Cohesion: 0.06
Nodes (35): dependencies, @afa/shared@workspace:*, @better-auth/mcp@1.7.30, class-variance-authority@^0.7.1, cn@^0.5.2, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, hono@^4.7.4 (+27 more)

### Community 3 - "Button"
Cohesion: 0.11
Nodes (29): Button(), buttonVariants, Textarea(), ToggleGroupContext, toggleVariants, CodeNode(), CodeNodeData, ImageNode() (+21 more)

### Community 4 - "compilerOptions"
Cohesion: 0.05
Nodes (36): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+28 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.09
Nodes (26): AskPanelProps, ArtifactDO, pickColor(), collections(), DB_MAX_ROW_BYTES, DB_MAX_ROWS, DbCaller, DbRow (+18 more)

### Community 6 - "content.rs"
Cohesion: 0.15
Nodes (40): author(), base36(), create(), db(), enc(), encodes_like_js(), link_design(), now_ms() (+32 more)

### Community 7 - "agentView.ts"
Cohesion: 0.11
Nodes (31): agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS, fence() (+23 more)

### Community 8 - "ui.rs"
Cohesion: 0.08
Nodes (60): len16(), num(), slice16(), to_fixed(), trim_end(), apply_budget(), fence_count(), argv() (+52 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.12
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.08
Nodes (27): @sentry/cloudflare@11.24.0, devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0 (+19 more)

### Community 11 - "doHarness.ts"
Cohesion: 0.08
Nodes (9): GRANTS, USERS, owner, ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN (+1 more)

### Community 12 - "components.json"
Cohesion: 0.10
Nodes (20): aliases, components, hooks, lib, utils, iconLibrary, menuAccent, menuColor (+12 more)

### Community 13 - "DocStudio.tsx"
Cohesion: 0.12
Nodes (19): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+11 more)

### Community 14 - "design.rs"
Cohesion: 0.07
Nodes (52): check_drift(), contrast_checks(), contrast_ratio(), ContrastCheck, css_block(), css_var_name(), dark_media(), declaration() (+44 more)

### Community 15 - "account.rs"
Cohesion: 0.14
Nodes (36): access(), body(), checksum_for(), checksum_lines(), config(), encode(), encodes_like_encode_uri_component(), env_set() (+28 more)

### Community 16 - "web/package.json"
Cohesion: 0.07
Nodes (27): exceljs@^4.4.0, @fontsource-variable/space-grotesk@^5.3.1, @modelcontextprotocol/server@2.4.0, parse5@^8.1.1, @polar-sh/sdk@^1.5.0, @tiptap/extension-image@^3.35.2, @tiptap/extension-task-item@^3.35.2, @tiptap/markdown@^3.35.2 (+19 more)

### Community 17 - "DashboardPage.tsx"
Cohesion: 0.16
Nodes (23): DotMeter(), PokkiLogo(), CodeChip(), daysLeft(), DropdownMenuLabel(), createWorkspace(), deletePokki(), listCliTokens() (+15 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.12
Nodes (16): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+8 more)

### Community 20 - "history.ts"
Cohesion: 0.09
Nodes (36): Change, Collections, diffStep(), Entity, esc(), isObj(), keyedList(), keyOf() (+28 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.11
Nodes (30): formatAnchorLabel(), ExportOption, VersionDrawerProps, applyArtifactOps(), listFormResponses(), updateArtifact(), setRenderToken(), clearEditSecretForArtifact() (+22 more)

### Community 22 - "HomePage.tsx"
Cohesion: 0.18
Nodes (20): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+12 more)

### Community 23 - "pageRuntime.tsx"
Cohesion: 0.19
Nodes (15): askAi(), getMe(), kvRequest(), listComments(), dbFetch(), download(), isScoped(), listen() (+7 more)

### Community 24 - "sheet.tsx"
Cohesion: 0.13
Nodes (5): ContextMenuContent(), OverlayScope(), PopoverContent(), SheetContent(), SheetOverlay()

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.11
Nodes (34): App(), DotIcon(), PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, initials(), ThemeToggle() (+26 more)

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
Nodes (54): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), workspaceRole(), AI_DEFAULT_MODEL (+46 more)

### Community 33 - "steps"
Cohesion: 0.05
Nodes (41): defaults, env, runs-on, steps, strategy, concurrency, run, CC_aarch64_unknown_linux_musl (+33 more)

### Community 35 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (18): Checkbox(), AssigneeAvatar(), AVATAR_TONES, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+10 more)

### Community 36 - "mcp.ts"
Cohesion: 0.13
Nodes (21): Api, apiError(), Ask, askLine(), Comment, commentLine(), fail(), flat() (+13 more)

### Community 37 - "univerAdapter.ts"
Cohesion: 0.19
Nodes (13): colLetterToIndex(), fromUniverStyle(), sheetDataToUniverWorkbook(), toUniverStyle(), UniverCell, UniverSheet, UniverStyle, UniverWorkbookSnapshot (+5 more)

### Community 38 - "betterAuth.ts"
Cohesion: 0.07
Nodes (49): aiAccountFor(), applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth(), iso(), MCP_SCOPES, mcpResource(), PersonalSubscription (+41 more)

### Community 39 - "worker.test.ts"
Cohesion: 0.08
Nodes (33): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+25 more)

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
Cohesion: 0.10
Nodes (26): AskPanel(), CommentsDrawer(), hasAnchor(), Badge(), badgeVariants, Card(), CardContent(), FieldSeparator() (+18 more)

### Community 44 - "commands/types.rs"
Cohesion: 0.21
Nodes (35): arg(), basename(), board(), call(), canvas(), design(), doc(), ds() (+27 more)

### Community 45 - "live.rs"
Cohesion: 0.10
Nodes (23): answer(), channel(), INSTRUCTIONS, iso(), iso_matches_to_iso_string(), keep_alive(), listen(), next_text() (+15 more)

### Community 46 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 47 - "schema.ts"
Cohesion: 0.12
Nodes (15): drizzle-orm@^0.45.4, account, authSchema, jwks, oauthAccessToken, oauthClient, oauthClientAssertion, oauthClientResource (+7 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 50 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "shared/types.rs"
Cohesion: 0.16
Nodes (18): ARTIFACT_TYPES, Check, Max, Min, Regex, DesignSystemData, DesignToken, Field (+10 more)

### Community 53 - "src/http.rs"
Cohesion: 0.12
Nodes (17): account_get(), api_text(), ApiRes, bearer(), CliError, confirm_destructive(), get_raw(), require_auth_token() (+9 more)

### Community 54 - "lib/keyBridge.ts"
Cohesion: 0.20
Nodes (7): KeyMessage, pickingFrames, recent, sandboxKey(), underRate(), useSandboxKeyBridge(), forwardableKey()

### Community 55 - "lib/api.ts"
Cohesion: 0.14
Nodes (23): timeAgo(), AuthMeResponse, ConnectedApp, createArtifact(), listWorkspaceMembers(), listWorkspacePokkis(), Person, PokkiAccessSettings (+15 more)

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 60 - "fixtures.rs"
Cohesion: 0.15
Nodes (21): Anchor, cell_ref(), digits(), id_segment(), is_uuid(), Lines, parse_address(), PokkiAddress (+13 more)

### Community 61 - "FormStudio.tsx"
Cohesion: 0.13
Nodes (56): AccessSection(), ContextMenu(), ContextMenuEntry, SelectionActionBar(), SelectionActionButton(), ShareModal(), ShareModalProps, AlertTitle() (+48 more)

### Community 63 - "save_config"
Cohesion: 0.13
Nodes (15): ui, cache_user(), DEFAULT_URL, env(), get_config_path(), home(), load_config(), save_config() (+7 more)

### Community 64 - "hotkeys.ts"
Cohesion: 0.20
Nodes (10): AppHotkeyId, appHotkeys, ariaKeys(), CODE_CHARS, Custom, definitions, RESERVED_CHORDS, useHotkeyLabel() (+2 more)

### Community 65 - "ported.rs"
Cohesion: 0.07
Nodes (22): Flag, On, Val, AGAIN, backoff_ms(), device_poll_step(), interval_seconds(), PollStep (+14 more)

### Community 66 - "lib/auth.ts"
Cohesion: 0.13
Nodes (16): aiCreditsUsed(), AuthContext, createCliToken(), getUserUsage(), getWorkspaceUsage(), internalCallers, loadUserProfile(), mapUserRow() (+8 more)

### Community 67 - "ArtifactType"
Cohesion: 0.12
Nodes (14): DotIconKind, P, PATTERNS, TopBarProps, WorkspacePokki, KIND_MAP, KindInfo, KINDS (+6 more)

### Community 68 - "CommandCenter.tsx"
Cohesion: 0.25
Nodes (15): bindingOf(), CheatSheetList(), CommandCenter(), groupOf(), Item, nameOf(), Palette(), ShortcutRow() (+7 more)

### Community 69 - "analytics.test.ts"
Cohesion: 0.67
Nodes (3): app(), call(), sent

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
Nodes (51): KeyHint(), authHeaders(), clearFormResponses(), createCanvasSubArtifact(), getArtifact(), getCanvasSubSecrets(), uploadAsset(), ClipKind (+43 more)

### Community 75 - "main.tsx"
Cohesion: 0.23
Nodes (9): @sentry/react@11.24.0, saveCustomHotkeys(), analyticsUrl(), initObservability(), scrub(), scrubUrls(), savedHotkeys, react-dom (+1 more)

### Community 76 - "mock.mjs"
Cohesion: 0.11
Nodes (20): APP_DATA, CHANGED, COMMENTS, DOC_MD, DS_DATA, fixtures(), frame(), FREE (+12 more)

### Community 78 - "Tracking plan"
Cohesion: 0.29
Nodes (6): Browser events (PostHog), Errors and performance (Sentry), Legal basis and rules, Possible later (needs a consent banner first), Server events (PostHog), Tracking plan

### Community 79 - "scenarios.mjs"
Cohesion: 0.12
Nodes (15): OWNER_ASK, USER, ALL, ANON, BARE, DOWN, FILES, list (+7 more)

### Community 80 - "CommentAnchor"
Cohesion: 0.21
Nodes (15): CommentsDrawerProps, AppStudioProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, DocStudioProps, FormStudioProps (+7 more)

### Community 82 - "SheetStudio.tsx"
Cohesion: 0.22
Nodes (13): applyWorkbookMode(), computeRangeViewportRect(), getMainGridCanvas(), getPeerSheetLocation(), isMutatingSheetCommand(), isSameSheet(), LocalSheetSelection, READ_ONLY_MUTATION_KEYWORDS (+5 more)

### Community 84 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 85 - "ArtifactNode.tsx"
Cohesion: 0.20
Nodes (15): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), COLS, renderAppPreview(), renderBoardPreview(), renderCanvasPortalPreview(), renderDashboardPreview() (+7 more)

### Community 86 - "liveData.ts"
Cohesion: 0.22
Nodes (12): aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError, LiveSecret (+4 more)

### Community 88 - "exportExcel.ts"
Cohesion: 0.27
Nodes (11): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), mdCell(), mdTable() (+3 more)

### Community 89 - "js.rs"
Cohesion: 0.29
Nodes (8): parse_duration(), f(), index_key(), is_space(), number(), string(), trim(), write_json()

### Community 90 - "authClient.ts"
Cohesion: 0.18
Nodes (10): better-auth@1.7.30, @better-auth/oauth-provider@1.7.30, @polar-sh/better-auth@^3.0.0, authClient, oauthAuthClient, oauthPost(), OAuthResult, better-auth (+2 more)

### Community 91 - "cli-dist.test.ts"
Cohesion: 0.33
Nodes (3): CLI_BUCKET, gets, objects

### Community 92 - "ContextMenu.tsx"
Cohesion: 0.40
Nodes (4): ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps

### Community 94 - "pokki CLI snapshot suite"
Cohesion: 0.40
Nodes (4): Files, Not covered, pokki CLI snapshot suite, What is compared

### Community 96 - "install.sh script"
Cohesion: 0.83
Nodes (3): die(), fetch(), install.sh script

### Community 100 - "SuggestionsExtension.ts"
Cohesion: 0.25
Nodes (6): @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, SuggestionsExtension, suggestionsKey, @tiptap/pm, @tiptap/react

## Knowledge Gaps
- **15 isolated node(s):** `RFC-8252`, `RFC-9728`, `pokki`, `On`, `Wait` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 750 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Button` to `dependencies`, `DocStudio.tsx`, `web/package.json`, `DashboardPage.tsx`, `history.ts`, `ArtifactPage.tsx`, `HomePage.tsx`, `pageRuntime.tsx`, `sheet.tsx`, `CliAuthPage.tsx`, `BoardStudio.tsx`, `CommentsDrawer.tsx`, `context-menu.tsx`, `progress.tsx`, `lib/keyBridge.ts`, `lib/api.ts`, `FormStudio.tsx`, `hotkeys.ts`, `CommandCenter.tsx`, `CanvasStudio.tsx`, `main.tsx`, `SheetStudio.tsx`, `ArtifactNode.tsx`, `ContextMenu.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **What connects `RFC-8252`, `RFC-9728`, `pokki` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `design.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07673469387755102 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `src/types.ts`, `worker/index.ts`, `Pokki`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.021021726365237817 - nodes in this community are weakly interconnected._
- **Why does `hono` connect `worker/index.ts` to `routes/api.ts`, `dependencies`, `mcp.ts`, `analytics.test.ts`, `betterAuth.ts`, `web/package.json`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._