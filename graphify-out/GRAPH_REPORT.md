# Graph Report - artifacts-for-all  (2026-12-09)

## Corpus Check
- 729 files · ~354,835 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .css 2, .jsonc 1)

## Summary
- 2736 nodes · 7466 edges · 114 communities (89 shown, 25 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 511 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a99e3d99`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- design.ts
- src/types.ts
- web/package.json
- worker.test.ts
- compilerOptions
- ArtifactDO
- content.rs
- agentView.ts
- ui.rs
- bench-tokens.mjs
- devDependencies
- doHarness.ts
- SheetStudio.tsx
- SlidesStudio.tsx
- scenes.ts
- account.rs
- CodeEditorImpl.tsx
- languages.ts
- bench-scale.mjs
- package.json
- src/utils.ts
- ArtifactPage.tsx
- CanvasStudio.tsx
- pageRuntime.tsx
- Button
- allowBuilds
- CliAuthPage.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- SheetStudio.tsx
- ArtifactDO.ts
- steps
- pokki
- DashboardPage.tsx
- mcp.ts
- preview.ts
- betterAuth.ts
- routes/api.ts
- context-menu.tsx
- pageDb.ts
- search-api.test.ts
- lib/api.ts
- commands/types.rs
- live.rs
- HomePage.tsx
- schema.ts
- outline.test.ts
- ported.rs
- src/index.ts
- sourceLoc.ts
- shared/types.rs
- src/http.rs
- App.tsx
- design.rs
- applyInPlaceEdit
- changes.test.ts
- lowlight.ts
- field.tsx
- shared/package.json
- FormStudio.tsx
- src/index.ts
- components.json
- workspaces.test.ts
- address.rs
- main.rs
- history.ts
- main.tsx
- fixtures.rs
- worker/index.ts
- cli-ci.yml
- Pokki plugin for Claude Code
- run.mjs
- BoardStudio.tsx
- lib/keyBridge.ts
- mock.mjs
- react
- Tracking plan
- scenarios.mjs
- poll.rs
- ref_vitest
- dots.tsx
- progress.tsx
- hotkeys.ts
- ArtifactNode.tsx
- guests.test.ts
- tailwind
- SuggestionsExtension.ts
- @tanstack/react-hotkeys
- asks-api.test.ts
- team-billing.test.ts
- pokki CLI snapshot suite
- sheet.tsx
- install.sh script
- agent-view-cache.test.ts
- cli-dist.test.ts
- release-local.sh
- do-lifecycle.test.ts
- do-ops.test.ts
- do-ask-webhook.test.ts
- pokki
- caps.test.ts
- do-db.test.ts
- do-suggestions.test.ts
- do-asks.test.ts
- worker/__tests__/patch-range.test.ts

## God Nodes (most connected - your core abstractions)
1. `Button()` - 86 edges
2. `react` - 77 edges
3. `cn` - 55 edges
4. `DashboardPage()` - 52 edges
5. `ArtifactDO` - 48 edges
6. `ArtifactPage()` - 47 edges
7. `FormStudio()` - 42 edges
8. `lucide-react` - 42 edges
9. `Config` - 41 edges
10. `DashboardStudio()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `DesignSystemStudioProps` --references--> `CommentAnchor`  [EXTRACTED]
  apps/web/src/studios/design/DesignSystemStudio.tsx → packages/shared/src/types.ts
- `AppStudioProps` --references--> `AppData`  [EXTRACTED]
  apps/web/src/studios/app/AppStudio.tsx → packages/shared/src/types.ts
- `BoardStudioProps` --references--> `BoardData`  [EXTRACTED]
  apps/web/src/studios/board/BoardStudio.tsx → packages/shared/src/types.ts
- `CanvasStudioProps` --references--> `CanvasData`  [EXTRACTED]
  apps/web/src/studios/canvas/CanvasStudio.tsx → packages/shared/src/types.ts

## Import Cycles
- 1-file cycle: `packages/cli/tests/ported.rs -> packages/cli/tests/ported.rs`
- 2-file cycle: `packages/cli/src/config.rs -> packages/cli/src/http.rs -> packages/cli/src/config.rs`
- 2-file cycle: `packages/cli/src/flags.rs -> packages/cli/src/http.rs -> packages/cli/src/flags.rs`
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`
- 4-file cycle: `apps/web/worker/lib/access.ts -> apps/web/worker/lib/auth.ts -> apps/web/worker/lib/betterAuth.ts -> apps/web/worker/lib/analytics.ts -> apps/web/worker/lib/access.ts`

## Communities (114 total, 25 thin omitted)

### Community 0 - "design.ts"
Cohesion: 0.08
Nodes (46): getDesignConsumers(), ComponentPreview(), DesignSystemStudio(), DesignSystemStudioProps, fill(), Section, renderDesignSystem(), checkDrift() (+38 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (109): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+101 more)

### Community 2 - "web/package.json"
Cohesion: 0.03
Nodes (97): dependencies, @afa/shared@workspace:*, @better-auth/mcp@1.7.30, @better-auth/oauth-provider@1.7.30, class-variance-authority@^0.7.1, cn@^0.5.2, @codemirror/lang-css@^6.3.1, @codemirror/lang-html@^6.4.12 (+89 more)

### Community 3 - "worker.test.ts"
Cohesion: 0.12
Nodes (22): AccessRole, authCache, GrantRole, normalizeEmail(), PokkiAccess, RANK, renderSig(), signRenderToken() (+14 more)

### Community 4 - "compilerOptions"
Cohesion: 0.05
Nodes (36): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+28 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.08
Nodes (26): ArtifactDO, aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError (+18 more)

### Community 6 - "content.rs"
Cohesion: 0.13
Nodes (42): ui, author(), base36(), create(), db(), enc(), encodes_like_js(), link_design() (+34 more)

### Community 7 - "agentView.ts"
Cohesion: 0.08
Nodes (41): agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines() (+33 more)

### Community 8 - "ui.rs"
Cohesion: 0.07
Nodes (64): len16(), num(), slice16(), to_fixed(), trim_end(), apply_budget(), fence_count(), argv() (+56 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.07
Nodes (27): @sentry/cloudflare@11.24.0, devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0 (+19 more)

### Community 11 - "doHarness.ts"
Cohesion: 0.08
Nodes (6): ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN, [P1, P2, P3]

### Community 12 - "SheetStudio.tsx"
Cohesion: 0.13
Nodes (25): CommentsDrawerProps, AppStudioProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, DocStudioProps, FormStudioProps (+17 more)

### Community 13 - "SlidesStudio.tsx"
Cohesion: 0.10
Nodes (28): ContextMenu(), ContextMenuEntry, ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps, ExportOption, TopBar() (+20 more)

### Community 14 - "scenes.ts"
Cohesion: 0.07
Nodes (28): MotionStage(), reduced(), SCENE_LABELS, clamp(), ease(), mountScene(), num(), SceneHandle (+20 more)

### Community 15 - "account.rs"
Cohesion: 0.07
Nodes (61): access(), body(), checksum_for(), checksum_lines(), config(), device_label(), encode(), encodes_like_encode_uri_component() (+53 more)

### Community 16 - "CodeEditorImpl.tsx"
Cohesion: 0.07
Nodes (31): @codemirror/autocomplete@^6.20.4, @codemirror/commands@^6.11.2, @codemirror/lang-json@^6.0.2, @codemirror/lint@^6.9.8, @codemirror/search@^6.7.3, @codemirror/state@^6.7.6, @codemirror/view@^6.44.2, @emmetio/codemirror6-plugin@^0.4.2 (+23 more)

### Community 17 - "languages.ts"
Cohesion: 0.12
Nodes (14): @codemirror/language@^6.13.1, CodeText(), highlightSegments(), Seg, ALIAS, FENCED, Loadable, loaded (+6 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.12
Nodes (16): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+8 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.17
Nodes (18): PatchRequestSchema, applyOne(), applyTextPatch(), arrayIndex(), canonical(), COLLECTION_ADDRESS, Container, duplicateId() (+10 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.08
Nodes (41): AskPanelProps, formatAnchorLabel(), applyArtifactOps(), listFormResponses(), updateArtifact(), setRenderToken(), clearEditSecretForArtifact(), getEditSecretForArtifact() (+33 more)

### Community 22 - "CanvasStudio.tsx"
Cohesion: 0.07
Nodes (53): KeyHint(), authHeaders(), createCanvasSubArtifact(), getCanvasSubSecrets(), uploadAsset(), ClipKind, freshCopies(), Item (+45 more)

### Community 23 - "pageRuntime.tsx"
Cohesion: 0.19
Nodes (15): askAi(), kvRequest(), listComments(), postComment(), dbFetch(), download(), isScoped(), listen() (+7 more)

### Community 24 - "Button"
Cohesion: 0.14
Nodes (19): CheatSheetList(), CommandCenter(), groupOf(), Item, nameOf(), Palette(), usableNow(), Button() (+11 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.13
Nodes (28): DotIcon(), Provider, ProviderButtons(), PROVIDERS, initials(), ThemeToggle(), Alert(), AlertDescription() (+20 more)

### Community 27 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, deploy, dev, sourcemaps, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.17
Nodes (11): Design System (`design-system` kind), Listening for asks, Page Runtime (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Reading big trees (the ladder) (+3 more)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "SheetStudio.tsx"
Cohesion: 0.14
Nodes (21): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), colLetterToIndex(), fromUniverStyle() (+13 more)

### Community 32 - "ArtifactDO.ts"
Cohesion: 0.03
Nodes (17): editableText(), headerBase(), PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser() (+9 more)

### Community 33 - "steps"
Cohesion: 0.05
Nodes (41): defaults, env, runs-on, steps, strategy, concurrency, run, CC_aarch64_unknown_linux_musl (+33 more)

### Community 35 - "DashboardPage.tsx"
Cohesion: 0.13
Nodes (28): DotMeter(), PokkiLogo(), CodeChip(), daysLeft(), timeAgo(), PokkiCard(), PokkiCardProps, DropdownMenuLabel() (+20 more)

### Community 36 - "mcp.ts"
Cohesion: 0.12
Nodes (23): internalCallers, Api, apiError(), Ask, askLine(), auth(), Comment, commentLine() (+15 more)

### Community 37 - "preview.ts"
Cohesion: 0.17
Nodes (37): Any, app(), arr(), board(), box(), canvas(), chart(), clamp() (+29 more)

### Community 38 - "betterAuth.ts"
Cohesion: 0.08
Nodes (48): aiAccountFor(), AuthContext, createCliToken(), getUserUsage(), GUEST_EMAIL_SUFFIX, GUEST_ERROR, loadUserProfile(), mapUserRow() (+40 more)

### Community 39 - "routes/api.ts"
Cohesion: 0.05
Nodes (41): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), workspaceRole(), AI_DEFAULT_MODEL (+33 more)

### Community 41 - "pageDb.ts"
Cohesion: 0.12
Nodes (16): collections(), DB_MAX_ROW_BYTES, DB_MAX_ROWS, DbCaller, DbRow, DbRules, DEFAULT_RULE, getRow() (+8 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 43 - "lib/api.ts"
Cohesion: 0.09
Nodes (24): better-auth@1.7.30, ConnectedApp, createArtifact(), listWorkspaceMembers(), listWorkspacePokkis(), Person, PokkiAccessSettings, removeWorkspaceMember() (+16 more)

### Community 44 - "commands/types.rs"
Cohesion: 0.21
Nodes (35): arg(), basename(), board(), call(), canvas(), design(), doc(), ds() (+27 more)

### Community 45 - "live.rs"
Cohesion: 0.09
Nodes (28): answer(), channel(), INSTRUCTIONS, iso(), iso_matches_to_iso_string(), keep_alive(), listen(), next_text() (+20 more)

### Community 46 - "HomePage.tsx"
Cohesion: 0.17
Nodes (20): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+12 more)

### Community 47 - "schema.ts"
Cohesion: 0.14
Nodes (13): account, authSchema, jwks, oauthAccessToken, oauthClient, oauthClientAssertion, oauthClientResource, oauthConsent (+5 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "ported.rs"
Cohesion: 0.11
Nodes (10): Flag, On, Val, interval_seconds(), argv(), destructive_commands_need_yes_without_a_terminal(), expiry_is_whole_days_rounded_up_then_expired(), flags() (+2 more)

### Community 50 - "src/index.ts"
Cohesion: 0.10
Nodes (20): CatalogUnavailableError, fetchCatalog(), inflight, memo, refreshCatalog(), refreshCatalogQuietly(), user, fakeD1() (+12 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "shared/types.rs"
Cohesion: 0.16
Nodes (18): ARTIFACT_TYPES, Check, Max, Min, Regex, DesignSystemData, DesignToken, Field (+10 more)

### Community 53 - "src/http.rs"
Cohesion: 0.12
Nodes (22): watch_tree(), account_get(), api_json(), api_text(), ApiRes, bearer(), CliError, confirm_destructive() (+14 more)

### Community 54 - "App.tsx"
Cohesion: 0.17
Nodes (15): App(), ArtifactPage, CliAuthPage, DashboardPage, OAuthConsentPage, PrivacyPage, Routes(), SignInPage (+7 more)

### Community 55 - "design.rs"
Cohesion: 0.15
Nodes (32): trim(), check_drift(), contrast_checks(), contrast_ratio(), ContrastCheck, css_block(), css_var_name(), dark_media() (+24 more)

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 58 - "lowlight.ts"
Cohesion: 0.33
Nodes (5): highlight.js@^11.12.0, lowlight@^3.3.0, codeLowlight, highlight.js, lowlight

### Community 59 - "field.tsx"
Cohesion: 0.18
Nodes (3): FieldSeparator(), fieldVariants, Label()

### Community 60 - "shared/package.json"
Cohesion: 0.10
Nodes (21): named_theme(), dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript (+13 more)

### Community 61 - "FormStudio.tsx"
Cohesion: 0.12
Nodes (56): AccessSection(), SelectionActionBar(), SelectionActionButton(), ShareModal(), ShareModalProps, AlertTitle(), Card(), CardContent() (+48 more)

### Community 62 - "src/index.ts"
Cohesion: 0.09
Nodes (22): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix(), renderAgentBody(), describeChanges(), lineDiff(), BUILTIN_TEMPLATES (+14 more)

### Community 63 - "components.json"
Cohesion: 0.13
Nodes (14): aliases, components, hooks, lib, utils, iconLibrary, menuAccent, menuColor (+6 more)

### Community 65 - "address.rs"
Cohesion: 0.21
Nodes (12): Anchor, cell_ref(), digits(), id_segment(), is_uuid(), Lines, parse_address(), PokkiAddress (+4 more)

### Community 66 - "main.rs"
Cohesion: 0.21
Nodes (4): default_sigpipe(), ID_COMMANDS, main(), run()

### Community 67 - "history.ts"
Cohesion: 0.18
Nodes (20): Change, Collections, diffStep(), Entity, esc(), isObj(), keyedList(), keyOf() (+12 more)

### Community 68 - "main.tsx"
Cohesion: 0.27
Nodes (8): posthog-js@1.457.14, analyticsUrl(), initObservability(), pending, scrub(), scrubUrls(), track(), posthog-js

### Community 69 - "fixtures.rs"
Cohesion: 0.34
Nodes (9): load(), n(), result(), s(), shared_call(), shared_fixtures(), str_or_none(), ui_call() (+1 more)

### Community 70 - "worker/index.ts"
Cohesion: 0.07
Nodes (34): hono@^4.7.4, app, NO_UPGRADE_HEADER, analyticsId(), capture(), POSTHOG_HOST, Props, REFUSAL_CODES (+26 more)

### Community 71 - "cli-ci.yml"
Cohesion: 0.09
Nodes (24): run, jobs, rust, shared, name, on, pull_request, push (+16 more)

### Community 72 - "Pokki plugin for Claude Code"
Cohesion: 0.50
Nodes (3): Channel (two-way, research preview), Monitor (listening), Pokki plugin for Claude Code

### Community 73 - "run.mjs"
Cohesion: 0.12
Nodes (23): argv, block(), flush(), HERE, jobs, normalize(), picked, q() (+15 more)

### Community 74 - "BoardStudio.tsx"
Cohesion: 0.13
Nodes (17): AssigneeAvatar(), AVATAR_TONES, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE, formatShortDate() (+9 more)

### Community 75 - "lib/keyBridge.ts"
Cohesion: 0.21
Nodes (6): KeyMessage, pickingFrames, recent, sandboxKey(), underRate(), forwardableKey()

### Community 76 - "mock.mjs"
Cohesion: 0.10
Nodes (22): APP_DATA, CHANGED, COMMENTS, DOC_MD, DS_DATA, fixtures(), frame(), FREE (+14 more)

### Community 77 - "react"
Cohesion: 0.11
Nodes (34): AskPanel(), CodeEditor(), Impl, CommentsDrawer(), hasAnchor(), Badge(), badgeVariants, ScrollArea() (+26 more)

### Community 78 - "Tracking plan"
Cohesion: 0.29
Nodes (6): Browser events (PostHog), Errors and performance (Sentry), Legal basis and rules, Possible later (needs a consent banner first), Server events (PostHog), Tracking plan

### Community 79 - "scenarios.mjs"
Cohesion: 0.11
Nodes (17): IDS, OWNER_ASK, USER, ALL, ANON, BARE, DOWN, FILES (+9 more)

### Community 80 - "poll.rs"
Cohesion: 0.21
Nodes (10): AGAIN, backoff_ms(), device_poll_step(), PollStep, Approved, Fail, Retry, Wait (+2 more)

### Community 82 - "dots.tsx"
Cohesion: 0.24
Nodes (7): DotIconKind, P, PATTERNS, PokkiWordmark(), PrivacyPage(), PrivacyPageProps, SECTIONS

### Community 83 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 84 - "hotkeys.ts"
Cohesion: 0.13
Nodes (19): react-dom@^19.1.0, bindingOf(), ShortcutRow(), Probe(), AppHotkeyId, appHotkeys, ariaKeys(), chordEvent() (+11 more)

### Community 85 - "ArtifactNode.tsx"
Cohesion: 0.11
Nodes (25): TopBarProps, VersionDrawerProps, getArtifact(), KindInfo, ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData (+17 more)

### Community 86 - "guests.test.ts"
Cohesion: 0.38
Nodes (5): call(), GUEST_META, newGuest(), setup(), defaultArtifactData()

### Community 87 - "tailwind"
Cohesion: 0.33
Nodes (6): tailwind, baseColor, config, css, cssVariables, prefix

### Community 88 - "SuggestionsExtension.ts"
Cohesion: 0.22
Nodes (7): @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, SuggestionsExtension, suggestionsKey, Suggestion, @tiptap/pm, @tiptap/react

### Community 90 - "@tanstack/react-hotkeys"
Cohesion: 0.22
Nodes (4): OverlayScope(), PopoverContent(), DialogKeys(), Page()

### Community 94 - "pokki CLI snapshot suite"
Cohesion: 0.40
Nodes (4): Files, Not covered, pokki CLI snapshot suite, What is compared

### Community 96 - "install.sh script"
Cohesion: 0.83
Nodes (3): die(), fetch(), install.sh script

### Community 98 - "cli-dist.test.ts"
Cohesion: 0.33
Nodes (3): CLI_BUCKET, gets, objects

### Community 107 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

## Knowledge Gaps
- **19 isolated node(s):** `RFC-6901`, `pokki`, `Env`, `Flag`, `Global` (+14 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 935 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `design.ts`, `web/package.json`, `SheetStudio.tsx`, `SlidesStudio.tsx`, `scenes.ts`, `CodeEditorImpl.tsx`, `languages.ts`, `ArtifactPage.tsx`, `CanvasStudio.tsx`, `pageRuntime.tsx`, `Button`, `CliAuthPage.tsx`, `DashboardPage.tsx`, `context-menu.tsx`, `lib/api.ts`, `HomePage.tsx`, `App.tsx`, `field.tsx`, `FormStudio.tsx`, `history.ts`, `BoardStudio.tsx`, `lib/keyBridge.ts`, `progress.tsx`, `hotkeys.ts`, `ArtifactNode.tsx`, `@tanstack/react-hotkeys`, `sheet.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **What connects `RFC-6901`, `pokki`, `Env` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `design.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08144796380090498 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `web/package.json` to `main.tsx`, `worker/index.ts`, `devDependencies`, `lib/api.ts`, `CodeEditorImpl.tsx`, `languages.ts`, `hotkeys.ts`, `SuggestionsExtension.ts`, `lowlight.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.01818181818181818 - nodes in this community are weakly interconnected._
- **Why does `hono` connect `worker/index.ts` to `web/package.json`, `mcp.ts`, `betterAuth.ts`, `routes/api.ts`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.02924468756574795 - nodes in this community are weakly interconnected._