# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 687 files · ~331,612 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .css 1, .jsonc 1)

## Summary
- 2488 nodes · 6940 edges · 112 communities (90 shown, 22 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 483 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `45942fc2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- design.ts
- src/types.ts
- dependencies
- CanvasStudio.tsx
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
- shared/package.json
- account.rs
- web/package.json
- ArtifactDO.ts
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
- betterAuth.ts
- worker.test.ts
- caps.test.ts
- Pokki
- search-api.test.ts
- react
- commands/types.rs
- live.rs
- lib/auth.ts
- schema.ts
- outline.test.ts
- history.ts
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
- main.rs
- shared.test.ts
- ported.rs
- plans.ts
- ArtifactType
- CommandCenter.tsx
- m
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
- field.tsx
- exportPptx.ts
- ArtifactNode.tsx
- save_config
- len16
- address.rs
- authClient.ts
- cli-dist.test.ts
- tests/http.rs
- catalog.test.ts
- pokki CLI snapshot suite
- tailwind
- install.sh script
- address.ts
- asks-api.test.ts
- release-local.sh
- src/index.ts
- resolve_prefix
- fg
- pokki
- agent-view-cache.test.ts
- ConfirmMode

## God Nodes (most connected - your core abstractions)
1. `Button()` - 82 edges
2. `react` - 70 edges
3. `DashboardPage()` - 53 edges
4. `cn` - 52 edges
5. `ArtifactDO` - 47 edges
6. `ArtifactPage()` - 45 edges
7. `FormStudio()` - 42 edges
8. `Config` - 40 edges
9. `lucide-react` - 40 edges
10. `DashboardStudio()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `ArtifactNodeData` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts
- `ArtifactTypeMeta` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts
- `WsAttachment` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/worker/do/ArtifactDO.ts → packages/shared/src/types.ts
- `apply()` --calls--> `applyEditOps()`  [EXTRACTED]
  apps/web/src/lib/__tests__/history.test.ts → packages/shared/src/utils.ts

## Import Cycles
- 1-file cycle: `packages/cli/tests/ported.rs -> packages/cli/tests/ported.rs`
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`
- 2-file cycle: `packages/cli/src/config.rs -> packages/cli/src/http.rs -> packages/cli/src/config.rs`
- 2-file cycle: `packages/cli/src/flags.rs -> packages/cli/src/http.rs -> packages/cli/src/flags.rs`
- 4-file cycle: `apps/web/worker/lib/access.ts -> apps/web/worker/lib/auth.ts -> apps/web/worker/lib/betterAuth.ts -> apps/web/worker/lib/analytics.ts -> apps/web/worker/lib/access.ts`

## Communities (112 total, 22 thin omitted)

### Community 0 - "design.ts"
Cohesion: 0.09
Nodes (38): renderDesignSystem(), checkDrift(), ContrastCheck, contrastChecks(), contrastRatio(), cssBlock(), cssVarName(), DriftReport (+30 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (84): RFC-6901, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNode, ArtifactCanvasNodeSchema, ArtifactDataSchema (+76 more)

### Community 2 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource/space-mono@^5.3.1, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, hono@^4.7.4 (+31 more)

### Community 3 - "CanvasStudio.tsx"
Cohesion: 0.14
Nodes (27): Button(), buttonVariants, InPlaceMessage, Picked, tokens, withRenderToken(), useFlowViewKeys(), NODE_TYPES (+19 more)

### Community 4 - "compilerOptions"
Cohesion: 0.05
Nodes (36): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+28 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.06
Nodes (41): AskPanelProps, ArtifactDO, collections(), DB_MAX_ROW_BYTES, DB_MAX_ROWS, DbCaller, DbRow, DbRules (+33 more)

### Community 6 - "content.rs"
Cohesion: 0.13
Nodes (39): ui, author(), base36(), create(), db(), enc(), encodes_like_js(), link_design() (+31 more)

### Community 7 - "agentView.ts"
Cohesion: 0.09
Nodes (39): agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines() (+31 more)

### Community 8 - "ui.rs"
Cohesion: 0.11
Nodes (22): bytes_pair(), CLAIM_HINT, Created, expiry_text(), list_screen(), LOGO, meter(), money() (+14 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.12
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.08
Nodes (27): @sentry/cloudflare@11.24.0, devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0 (+19 more)

### Community 11 - "doHarness.ts"
Cohesion: 0.08
Nodes (7): owner, ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN, app

### Community 12 - "components.json"
Cohesion: 0.13
Nodes (14): aliases, components, hooks, lib, utils, iconLibrary, menuAccent, menuColor (+6 more)

### Community 13 - "DocStudio.tsx"
Cohesion: 0.15
Nodes (13): TopBar(), Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem() (+5 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "account.rs"
Cohesion: 0.11
Nodes (44): access(), body(), checksum_for(), checksum_lines(), config(), device_label(), encode(), encodes_like_encode_uri_component() (+36 more)

### Community 16 - "web/package.json"
Cohesion: 0.06
Nodes (31): @afa/shared@workspace:*, @better-auth/mcp@1.7.30, docx@^9.16.2, @modelcontextprotocol/server@2.4.0, @polar-sh/sdk@^1.5.0, pptxgenjs@^4.0.1, shadcn@^4.24.1, @tiptap/extension-placeholder@^3.35.2 (+23 more)

### Community 17 - "ArtifactDO.ts"
Cohesion: 0.05
Nodes (37): PEER_COLORS, pickColor(), WsAttachment, KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES, serializeKvValue() (+29 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.12
Nodes (16): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+8 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.15
Nodes (20): PatchRequestSchema, applyBudget(), applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), canonical(), COLLECTION_ADDRESS (+12 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.06
Nodes (24): ExportOption, applyArtifactOps(), listFormResponses(), updateArtifact(), setRenderToken(), clearEditSecretForArtifact(), getEditSecretForArtifact(), setEditSecretForArtifact() (+16 more)

### Community 22 - "HomePage.tsx"
Cohesion: 0.13
Nodes (26): DotIcon(), formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), Alert() (+18 more)

### Community 23 - "pageRuntime.tsx"
Cohesion: 0.19
Nodes (15): askAi(), kvRequest(), listComments(), postComment(), dbFetch(), download(), isScoped(), listen() (+7 more)

### Community 24 - "context-menu.tsx"
Cohesion: 0.06
Nodes (9): ContextMenuContent(), OverlayScope(), PopoverContent(), SheetContent(), SheetOverlay(), appHotkeys, RESERVED_CHORDS, DialogKeys() (+1 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.12
Nodes (31): App(), PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle() (+23 more)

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
Cohesion: 0.04
Nodes (38): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), getWorkspaceUsage(), workspaceLimits() (+30 more)

### Community 33 - "steps"
Cohesion: 0.05
Nodes (41): defaults, env, runs-on, steps, strategy, concurrency, run, CC_aarch64_unknown_linux_musl (+33 more)

### Community 35 - "BoardStudio.tsx"
Cohesion: 0.10
Nodes (22): ContextMenuEntry, ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps, AssigneeAvatar(), AVATAR_TONES, COLUMN_THEMES (+14 more)

### Community 36 - "mcp.ts"
Cohesion: 0.08
Nodes (36): analyticsId(), capture(), POSTHOG_HOST, Props, REFUSAL_CODES, Rule, RULES, trackApi() (+28 more)

### Community 37 - "SheetStudio.tsx"
Cohesion: 0.10
Nodes (35): SheetStudio, escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode() (+27 more)

### Community 38 - "betterAuth.ts"
Cohesion: 0.08
Nodes (33): workspaceRole(), applyPolarPlanUpdate(), BetterAuthInstance, iso(), MCP_SCOPES, PersonalSubscription, planOfProduct(), syncUserPokkiRetention() (+25 more)

### Community 39 - "worker.test.ts"
Cohesion: 0.12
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

### Community 43 - "react"
Cohesion: 0.10
Nodes (39): AskPanel(), CommentsDrawer(), formatAnchorLabel(), hasAnchor(), Badge(), badgeVariants, ScrollArea(), ScrollBar() (+31 more)

### Community 44 - "commands/types.rs"
Cohesion: 0.23
Nodes (34): arg(), basename(), board(), call(), canvas(), design(), doc(), ds() (+26 more)

### Community 45 - "live.rs"
Cohesion: 0.07
Nodes (37): answer(), channel(), INSTRUCTIONS, iso(), iso_matches_to_iso_string(), keep_alive(), listen(), next_text() (+29 more)

### Community 46 - "lib/auth.ts"
Cohesion: 0.08
Nodes (13): AuthContext, GUEST_EMAIL_SUFFIX, GUEST_ERROR, internalCallers, loadUserProfile(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL (+5 more)

### Community 47 - "schema.ts"
Cohesion: 0.12
Nodes (15): drizzle-orm@^0.45.4, account, authSchema, jwks, oauthAccessToken, oauthClient, oauthClientAssertion, oauthClientResource (+7 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "history.ts"
Cohesion: 0.19
Nodes (19): Change, Collections, diffStep(), Entity, esc(), isObj(), keyedList(), keyOf() (+11 more)

### Community 50 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 51 - "sourceLoc.ts"
Cohesion: 0.23
Nodes (9): parse5@^8.1.1, attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations() (+1 more)

### Community 52 - "shared/types.rs"
Cohesion: 0.08
Nodes (51): trim(), check_drift(), contrast_checks(), contrast_ratio(), ContrastCheck, css_block(), css_var_name(), dark_media() (+43 more)

### Community 53 - "src/http.rs"
Cohesion: 0.16
Nodes (18): Config, account_get(), api_text(), ApiRes, bearer(), CliError, confirm_destructive(), forget_gone_pokki() (+10 more)

### Community 54 - "lib/keyBridge.ts"
Cohesion: 0.20
Nodes (7): KeyMessage, pickingFrames, recent, sandboxKey(), underRate(), useSandboxKeyBridge(), forwardableKey()

### Community 55 - "lib/api.ts"
Cohesion: 0.09
Nodes (48): DotMeter(), PokkiLogo(), daysLeft(), timeAgo(), DropdownMenuLabel(), DropdownMenuSeparator(), AuthMeResponse, ConnectedApp (+40 more)

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 60 - "fixtures.rs"
Cohesion: 0.28
Nodes (9): load(), n(), result(), s(), shared_call(), shared_fixtures(), str_or_none(), ui_call() (+1 more)

### Community 61 - "FormStudio.tsx"
Cohesion: 0.12
Nodes (54): AccessSection(), ContextMenu(), SelectionActionBar(), SelectionActionButton(), ShareModal(), ShareModalProps, AlertTitle(), Card() (+46 more)

### Community 63 - "main.rs"
Cohesion: 0.21
Nodes (4): default_sigpipe(), ID_COMMANDS, main(), run()

### Community 64 - "shared.test.ts"
Cohesion: 0.11
Nodes (14): POKKI_CLIP_TYPE, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, BoardCardSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema (+6 more)

### Community 65 - "ported.rs"
Cohesion: 0.09
Nodes (17): Flag, On, Val, device_poll_step(), PollStep, Approved, Fail, Retry (+9 more)

### Community 66 - "plans.ts"
Cohesion: 0.08
Nodes (25): AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS, aiAccountFor(), aiCreditsUsed(), aiPeriod(), chargeAiCredit(), refundAiCredit() (+17 more)

### Community 67 - "ArtifactType"
Cohesion: 0.17
Nodes (10): DotIconKind, P, PATTERNS, TopBarProps, WorkspacePokki, KIND_MAP, KindInfo, KINDS (+2 more)

### Community 68 - "CommandCenter.tsx"
Cohesion: 0.15
Nodes (24): bindingOf(), CheatSheetList(), CommandCenter(), groupOf(), Item, nameOf(), Palette(), ShortcutRow() (+16 more)

### Community 69 - "m"
Cohesion: 0.35
Nodes (14): ask_screen(), b(), chip(), created_screen(), home_screen(), listening_line(), login_screen(), m() (+6 more)

### Community 70 - "worker/index.ts"
Cohesion: 0.12
Nodes (19): app, NO_UPGRADE_HEADER, agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS (+11 more)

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
Cohesion: 0.10
Nodes (37): KeyHint(), authHeaders(), createCanvasSubArtifact(), getCanvasSubSecrets(), uploadAsset(), ClipKind, freshCopies(), Item (+29 more)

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

### Community 80 - "CommentAnchor"
Cohesion: 0.24
Nodes (13): CommentsDrawerProps, AppStudioProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, DesignSystemStudioProps, FormStudioProps (+5 more)

### Community 82 - "field.tsx"
Cohesion: 0.18
Nodes (3): FieldSeparator(), fieldVariants, Label()

### Community 84 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 85 - "ArtifactNode.tsx"
Cohesion: 0.11
Nodes (24): VersionDrawerProps, getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS (+16 more)

### Community 86 - "save_config"
Cohesion: 0.39
Nodes (8): cache_user(), DEFAULT_URL, env(), get_config_path(), home(), load_config(), save_config(), config_round_trip_keeps_the_env_token_out_of_the_file()

### Community 88 - "len16"
Cohesion: 0.29
Nodes (10): len16(), slice16(), apply_budget(), fence_count(), cut(), error_screen(), matches_times(), quoted() (+2 more)

### Community 89 - "address.rs"
Cohesion: 0.31
Nodes (7): Anchor, cell_ref(), digits(), id_segment(), Lines, parse_address(), PokkiAddress

### Community 90 - "authClient.ts"
Cohesion: 0.18
Nodes (10): better-auth@1.7.30, @better-auth/oauth-provider@1.7.30, @polar-sh/better-auth@^3.0.0, authClient, oauthAuthClient, oauthPost(), OAuthResult, better-auth (+2 more)

### Community 91 - "cli-dist.test.ts"
Cohesion: 0.33
Nodes (3): CLI_BUCKET, gets, objects

### Community 94 - "pokki CLI snapshot suite"
Cohesion: 0.40
Nodes (4): Files, Not covered, pokki CLI snapshot suite, What is compared

### Community 95 - "tailwind"
Cohesion: 0.33
Nodes (6): tailwind, baseColor, config, css, cssVariables, prefix

### Community 96 - "install.sh script"
Cohesion: 0.83
Nodes (3): die(), fetch(), install.sh script

### Community 97 - "address.ts"
Cohesion: 0.47
Nodes (4): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix()

### Community 100 - "src/index.ts"
Cohesion: 0.16
Nodes (16): createSuggestion(), decideSuggestion(), DocStudio, DocStudioProps, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns() (+8 more)

### Community 101 - "resolve_prefix"
Cohesion: 0.50
Nodes (5): is_uuid(), resolve_prefix(), Resolved, Error, Id

### Community 102 - "fg"
Cohesion: 0.60
Nodes (5): bg(), fg(), rgb(), truecolor(), wchip()

### Community 108 - "ConfirmMode"
Cohesion: 0.50
Nodes (4): ConfirmMode, Ask, Go, Refuse

## Knowledge Gaps
- **15 isolated node(s):** `Go`, `Ask`, `Refuse`, `RFC-6901`, `pokki` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 847 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`, `Pokki`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **What connects `Go`, `Ask`, `Refuse` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `design.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09059233449477352 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `dependencies`, `CanvasStudio.tsx`, `DocStudio.tsx`, `web/package.json`, `ArtifactPage.tsx`, `HomePage.tsx`, `pageRuntime.tsx`, `context-menu.tsx`, `CliAuthPage.tsx`, `BoardStudio.tsx`, `SheetStudio.tsx`, `history.ts`, `progress.tsx`, `lib/keyBridge.ts`, `lib/api.ts`, `FormStudio.tsx`, `CommandCenter.tsx`, `CanvasStudio.tsx`, `field.tsx`, `ArtifactNode.tsx`, `src/index.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.023529411764705882 - nodes in this community are weakly interconnected._
- **Why does `Architecture` connect `Pokki` to `ArtifactDO`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._