# Graph Report - artifacts-for-all  (2026-12-09)

## Corpus Check
- 802 files · ~418,637 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .css 2, .jsonc 1)

## Summary
- 3261 nodes · 8228 edges · 164 communities (152 shown, 12 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 514 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5c7f6dd4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- design.ts
- src/types.ts
- web/package.json
- ArtifactDO.ts
- compilerOptions
- ArtifactDO
- content.rs
- agentView.ts
- ui.rs
- bench-tokens.mjs
- devDependencies
- ref_vitest
- catalog.ts
- SlidesStudio.tsx
- scenes.ts
- account.rs
- CodeEditorImpl.tsx
- languages.ts
- bench-scale.mjs
- package.json
- shared/package.json
- ArtifactPage.tsx
- Button
- pageRuntime.tsx
- src/config.rs
- allowBuilds
- CliAuthPage.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- SheetStudio.tsx
- worker.test.ts
- steps
- pokki
- DashboardPage.tsx
- mcp.ts
- preview.ts
- betterAuth.ts
- resolveAccess
- m
- docs/README.md
- search-api.test.ts
- lib/api.ts
- commands/types.rs
- live.rs
- HomePage.tsx
- schema.ts
- outline.test.ts
- ported.rs
- public/docs/README.md
- sourceLoc.ts
- design.rs
- src/http.rs
- main.rs
- liveData.ts
- applyInPlaceEdit
- changes.test.ts
- lowlight.ts
- field.tsx
- pageDb.ts
- FormStudio.tsx
- src/index.ts
- components.json
- CommentAnchor
- fixtures.rs
- picker.ts
- history.ts
- main.tsx
- Dashboard
- worker/index.ts
- cli-ci.yml
- Pokki plugin for Claude Code
- run.mjs
- BoardStudio.tsx
- src/index.ts
- mock.mjs
- guests.test.ts
- Tracking plan
- scenarios.mjs
- cliFixtures.test.ts
- cli-dist.test.ts
- CLI reference
- address.rs
- CommandCenter.tsx
- ArtifactNode.tsx
- CLI reference
- HTTP API
- exportDocx.ts
- HTTP API
- Concepts
- Concepts
- build-docs.mjs
- Agent quickstart
- pokki CLI snapshot suite
- context-menu.tsx
- install.sh script
- Agent quickstart
- num
- release-local.sh
- progress.tsx
- shared.test.ts
- useIdleChrome.test.tsx
- pokki
- agent-view-cache.test.ts
- Getting started
- AGENTS.md
- Kinds
- ConfirmMode
- Privacy and security
- do-asks.test.ts
- Getting started
- Privacy and security
- Keyboard shortcuts
- Canvas
- Page runtime (`pokki.use`)
- do-lifecycle.test.ts
- Keyboard shortcuts
- Canvas
- Page runtime (`pokki.use`)
- Account and plans
- Design systems
- Doc
- Webhooks
- Account and plans
- Design systems
- Doc
- Webhooks
- Review loop
- Token efficiency
- App
- MCP connector
- Self-hosting
- Sharing and access
- Tracking plan
- Pokki vs Claude artifacts
- The web app
- Review loop
- Token efficiency
- App
- Dashboard
- Sheet
- MCP connector
- Self-hosting
- Sharing and access
- The web app
- Board
- Sheet
- Pokki documentation
- Workspaces
- Board
- Form
- Review
- Slides
- Pokki documentation
- Pokki vs Claude artifacts
- Workspaces
- Slides
- Kinds
- caps.test.ts
- device-auth.test.ts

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
- `Data shape` --references--> `color()`  [INFERRED]
  docs/kinds/design-system.md → apps/web/worker/lib/preview.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `Data shape` --references--> `color()`  [INFERRED]
  apps/web/public/docs/kinds/design-system.md → apps/web/worker/lib/preview.ts
- `pokkiServer()` --calls--> `applyBudget()`  [EXTRACTED]
  apps/web/worker/routes/mcp.ts → packages/shared/src/utils.ts

## Import Cycles
- 1-file cycle: `packages/cli/tests/ported.rs -> packages/cli/tests/ported.rs`
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`
- 2-file cycle: `packages/cli/src/config.rs -> packages/cli/src/http.rs -> packages/cli/src/config.rs`
- 2-file cycle: `packages/cli/src/flags.rs -> packages/cli/src/http.rs -> packages/cli/src/flags.rs`
- 4-file cycle: `apps/web/worker/lib/access.ts -> apps/web/worker/lib/auth.ts -> apps/web/worker/lib/betterAuth.ts -> apps/web/worker/lib/analytics.ts -> apps/web/worker/lib/access.ts`

## Communities (164 total, 12 thin omitted)

### Community 0 - "design.ts"
Cohesion: 0.12
Nodes (35): getDesignConsumers(), ComponentPreview(), DesignSystemStudio(), DesignSystemStudioProps, fill(), Section, renderDesignSystem(), checkDrift() (+27 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (104): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema (+96 more)

### Community 2 - "web/package.json"
Cohesion: 0.03
Nodes (96): dependencies, @afa/shared@workspace:*, better-auth@1.7.30, @better-auth/mcp@1.7.30, @better-auth/oauth-provider@1.7.30, class-variance-authority@^0.7.1, cn@^0.5.2, @codemirror/lang-css@^6.3.1 (+88 more)

### Community 3 - "ArtifactDO.ts"
Cohesion: 0.02
Nodes (19): editableText(), headerBase(), PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser() (+11 more)

### Community 4 - "compilerOptions"
Cohesion: 0.05
Nodes (36): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+28 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.10
Nodes (15): ArtifactDO, Access model, Architecture, For agents: the CLI, From Claude chat: the MCP connector, License, Local development and self-hosting, Pokki (+7 more)

### Community 6 - "content.rs"
Cohesion: 0.12
Nodes (42): author(), base36(), create(), db(), enc(), encodes_like_js(), link_design(), now_ms() (+34 more)

### Community 7 - "agentView.ts"
Cohesion: 0.08
Nodes (47): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary(), commentLines(), csv() (+39 more)

### Community 8 - "ui.rs"
Cohesion: 0.11
Nodes (25): len16(), slice16(), apply_budget(), fence_count(), argv(), bg(), CLAIM_HINT, Created (+17 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.08
Nodes (25): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0 (+17 more)

### Community 11 - "ref_vitest"
Cohesion: 0.03
Nodes (15): GRANTS, USERS, owner, Conflict, editor, Row, board, Board (+7 more)

### Community 12 - "catalog.ts"
Cohesion: 0.10
Nodes (20): CatalogUnavailableError, fetchCatalog(), inflight, memo, refreshCatalog(), refreshCatalogQuietly(), user, fakeD1() (+12 more)

### Community 13 - "SlidesStudio.tsx"
Cohesion: 0.07
Nodes (46): KeyHint(), ContextMenu(), ContextMenuEntry, ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps, ExportOption (+38 more)

### Community 14 - "scenes.ts"
Cohesion: 0.07
Nodes (29): MotionStage(), reduced(), SCENE_LABELS, clamp(), ease(), mountScene(), num(), SceneHandle (+21 more)

### Community 15 - "account.rs"
Cohesion: 0.11
Nodes (49): access(), body(), checksum_for(), checksum_lines(), config(), device_label(), encode(), encodes_like_encode_uri_component() (+41 more)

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
Nodes (17): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+9 more)

### Community 20 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.10
Nodes (36): formatAnchorLabel(), applyArtifactOps(), listFormResponses(), updateArtifact(), setRenderToken(), clearEditSecretForArtifact(), getEditSecretForArtifact(), setEditSecretForArtifact() (+28 more)

### Community 22 - "Button"
Cohesion: 0.11
Nodes (41): AskPanel(), CodeEditor(), Impl, CommentsDrawer(), hasAnchor(), Badge(), badgeVariants, Button() (+33 more)

### Community 23 - "pageRuntime.tsx"
Cohesion: 0.19
Nodes (16): askAi(), kvRequest(), listComments(), postComment(), dbFetch(), download(), isScoped(), listen() (+8 more)

### Community 24 - "src/config.rs"
Cohesion: 0.13
Nodes (14): choice(), DEFAULT_URL, find_project_file(), PROJECT_FILE, resolve_workspace(), WorkspaceChoice, WorkspaceSource, Env (+6 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.12
Nodes (29): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, initials(), ThemeToggle(), AlertDescription(), approveDeviceCode() (+21 more)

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
Cohesion: 0.10
Nodes (34): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+26 more)

### Community 32 - "worker.test.ts"
Cohesion: 0.07
Nodes (35): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+27 more)

### Community 33 - "steps"
Cohesion: 0.05
Nodes (41): defaults, env, runs-on, steps, strategy, concurrency, run, CC_aarch64_unknown_linux_musl (+33 more)

### Community 35 - "DashboardPage.tsx"
Cohesion: 0.11
Nodes (34): DotIcon(), DotIconKind, DotMeter(), P, PATTERNS, PokkiLogo(), CodeChip(), daysLeft() (+26 more)

### Community 36 - "mcp.ts"
Cohesion: 0.12
Nodes (22): internalCallers, Api, apiError(), Ask, askLine(), auth(), Comment, commentLine() (+14 more)

### Community 37 - "preview.ts"
Cohesion: 0.12
Nodes (47): Addresses, Create, Data shape, Design system, Export, Any, app(), arr() (+39 more)

### Community 38 - "betterAuth.ts"
Cohesion: 0.07
Nodes (53): AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS, aiAccountFor(), aiCreditsUsed(), aiPeriod(), chargeAiCredit(), refundAiCredit() (+45 more)

### Community 39 - "resolveAccess"
Cohesion: 0.14
Nodes (24): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), accessGate(), cardLine(), childCounts() (+16 more)

### Community 40 - "m"
Cohesion: 0.19
Nodes (24): trim_end(), ask_screen(), b(), chip(), created_screen(), home_screen(), list_screen(), listening_line() (+16 more)

### Community 41 - "docs/README.md"
Cohesion: 0.22
Nodes (3): AGENTS.md snippet, FAQ, Troubleshooting

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 43 - "lib/api.ts"
Cohesion: 0.07
Nodes (37): AskPanelProps, CommentsDrawerProps, authHeaders(), clearFormResponses(), ConnectedApp, createArtifact(), createCanvasSubArtifact(), getCanvasSubSecrets() (+29 more)

### Community 44 - "commands/types.rs"
Cohesion: 0.21
Nodes (35): arg(), basename(), board(), call(), canvas(), design(), doc(), ds() (+27 more)

### Community 45 - "live.rs"
Cohesion: 0.08
Nodes (31): answer(), channel(), INSTRUCTIONS, iso(), iso_matches_to_iso_string(), keep_alive(), listen(), next_text() (+23 more)

### Community 46 - "HomePage.tsx"
Cohesion: 0.14
Nodes (22): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), createBillingCheckout(), createBillingPortal() (+14 more)

### Community 47 - "schema.ts"
Cohesion: 0.14
Nodes (13): account, authSchema, jwks, oauthAccessToken, oauthClient, oauthClientAssertion, oauthClientResource, oauthConsent (+5 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "ported.rs"
Cohesion: 0.07
Nodes (22): Flag, On, Val, AGAIN, device_poll_step(), interval_seconds(), PollStep, Approved (+14 more)

### Community 50 - "public/docs/README.md"
Cohesion: 0.22
Nodes (3): AGENTS.md snippet, FAQ, Troubleshooting

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "design.rs"
Cohesion: 0.08
Nodes (50): check_drift(), contrast_checks(), contrast_ratio(), ContrastCheck, css_block(), css_var_name(), dark_media(), declaration() (+42 more)

### Community 53 - "src/http.rs"
Cohesion: 0.12
Nodes (19): account_get(), api_json(), api_text(), ApiRes, bearer(), CliError, confirm_destructive(), forget_gone_pokki() (+11 more)

### Community 54 - "main.rs"
Cohesion: 0.21
Nodes (6): ui, cli_version(), default_sigpipe(), ID_COMMANDS, main(), run()

### Community 55 - "liveData.ts"
Cohesion: 0.23
Nodes (11): aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError, LiveSecret (+3 more)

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
Nodes (4): Field(), FieldSeparator(), fieldVariants, Label()

### Community 60 - "pageDb.ts"
Cohesion: 0.12
Nodes (16): collections(), DB_MAX_ROW_BYTES, DB_MAX_ROWS, DbCaller, DbRow, DbRules, DEFAULT_RULE, getRow() (+8 more)

### Community 61 - "FormStudio.tsx"
Cohesion: 0.12
Nodes (38): ShareModal(), ShareModalProps, Alert(), AlertTitle(), alertVariants, Card(), CardContent(), CardDescription() (+30 more)

### Community 63 - "components.json"
Cohesion: 0.10
Nodes (20): aliases, components, hooks, lib, utils, iconLibrary, menuAccent, menuColor (+12 more)

### Community 64 - "CommentAnchor"
Cohesion: 0.27
Nodes (12): AppStudioProps, BoardStudioProps, CanvasStudioProps, JumpAnchorTarget, DashboardStudioProps, FormStudioProps, ReviewStudioProps, SheetStudioProps (+4 more)

### Community 65 - "fixtures.rs"
Cohesion: 0.30
Nodes (9): load(), n(), result(), s(), shared_call(), shared_fixtures(), str_or_none(), ui_call() (+1 more)

### Community 66 - "picker.ts"
Cohesion: 0.14
Nodes (29): SelectionActionBar(), SelectionActionButton(), FieldLabel(), resolveClientSandboxOrigin(), editSource(), InPlaceMessage, PickDir, Picked (+21 more)

### Community 67 - "history.ts"
Cohesion: 0.09
Nodes (37): Change, Collections, diffStep(), Entity, esc(), isObj(), keyedList(), keyOf() (+29 more)

### Community 68 - "main.tsx"
Cohesion: 0.31
Nodes (7): posthog-js@1.457.14, analyticsUrl(), initObservability(), pending, scrub(), scrubUrls(), posthog-js

### Community 69 - "Dashboard"
Cohesion: 0.33
Nodes (5): Create and edit, Dashboard, Data shape, Live data, Reading

### Community 70 - "worker/index.ts"
Cohesion: 0.07
Nodes (37): hono@^4.7.4, @sentry/cloudflare@11.24.0, app, analyticsId(), capture(), POSTHOG_HOST, Props, REFUSAL_CODES (+29 more)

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
Cohesion: 0.09
Nodes (41): AccessSection(), SelectContent(), SelectGroup(), SelectItem(), SelectTrigger(), SelectValue(), Switch(), ToggleGroup() (+33 more)

### Community 75 - "src/index.ts"
Cohesion: 0.11
Nodes (18): App(), ArtifactPage, CliAuthPage, DashboardPage, OAuthConsentPage, PrivacyPage, Routes(), SignInPage (+10 more)

### Community 76 - "mock.mjs"
Cohesion: 0.10
Nodes (22): APP_DATA, CHANGED, COMMENTS, DOC_MD, DS_DATA, fixtures(), frame(), FREE (+14 more)

### Community 77 - "guests.test.ts"
Cohesion: 0.38
Nodes (5): call(), GUEST_META, newGuest(), setup(), defaultArtifactData()

### Community 78 - "Tracking plan"
Cohesion: 0.33
Nodes (6): Browser events (PostHog), Errors and performance (Sentry), Legal basis and rules, Possible later (needs a consent banner first), Server events (PostHog), Tracking plan

### Community 79 - "scenarios.mjs"
Cohesion: 0.11
Nodes (17): IDS, OWNER_ASK, USER, ALL, ANON, BARE, DOWN, FILES (+9 more)

### Community 80 - "cliFixtures.test.ts"
Cohesion: 0.14
Nodes (15): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix(), Case, cases(), css, designSystems (+7 more)

### Community 81 - "cli-dist.test.ts"
Cohesion: 0.33
Nodes (3): CLI_BUCKET, gets, objects

### Community 82 - "CLI reference"
Cohesion: 0.14
Nodes (14): Account, Canvas, CLI reference, Create and list, Design systems, Edit, Environment variables, Exit behavior (+6 more)

### Community 83 - "address.rs"
Cohesion: 0.23
Nodes (12): Anchor, cell_ref(), digits(), id_segment(), is_uuid(), Lines, parse_address(), PokkiAddress (+4 more)

### Community 84 - "CommandCenter.tsx"
Cohesion: 0.14
Nodes (24): bindingOf(), CheatSheetList(), CommandCenter(), groupOf(), Item, nameOf(), Palette(), ShortcutRow() (+16 more)

### Community 85 - "ArtifactNode.tsx"
Cohesion: 0.13
Nodes (23): TopBarProps, VersionDrawerProps, getArtifact(), WorkspacePokki, RecentArtifactItem, ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode() (+15 more)

### Community 86 - "CLI reference"
Cohesion: 0.14
Nodes (14): Account, Canvas, CLI reference, Create and list, Design systems, Edit, Environment variables, Exit behavior (+6 more)

### Community 87 - "HTTP API"
Cohesion: 0.15
Nodes (13): Access and sharing, Auth endpoints (`/api/v1/auth`), Authentication, Billing (`/api/v1/billing`), Comments, asks, suggestions, Create and read, Design systems, Forms (+5 more)

### Community 88 - "exportDocx.ts"
Cohesion: 0.16
Nodes (12): docx@^9.16.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), SuggestionsExtension (+4 more)

### Community 89 - "HTTP API"
Cohesion: 0.15
Nodes (13): Access and sharing, Auth endpoints (`/api/v1/auth`), Authentication, Billing (`/api/v1/billing`), Comments, asks, suggestions, Create and read, Design systems, Forms (+5 more)

### Community 90 - "Concepts"
Cohesion: 0.17
Nodes (12): Addresses, Canvases and trees, Comments, asks and suggestions, Concepts, Design systems, Kinds, Links and who can do what, Pokki (+4 more)

### Community 91 - "Concepts"
Cohesion: 0.17
Nodes (12): Addresses, Canvases and trees, Comments, asks and suggestions, Concepts, Design systems, Kinds, Links and who can do what, Pokki (+4 more)

### Community 92 - "build-docs.mjs"
Cohesion: 0.18
Nodes (9): docs, files, linked, order, parts, pub, readme, skill (+1 more)

### Community 93 - "Agent quickstart"
Cohesion: 0.20
Nodes (10): Agent quickstart, Cost discipline, Design systems, Picking a kind, Safety rules, Setup (once), The loop, When to use Pokki (+2 more)

### Community 94 - "pokki CLI snapshot suite"
Cohesion: 0.40
Nodes (4): Files, Not covered, pokki CLI snapshot suite, What is compared

### Community 95 - "context-menu.tsx"
Cohesion: 0.06
Nodes (9): ContextMenuContent(), OverlayScope(), PopoverContent(), SheetContent(), SheetOverlay(), RESERVED_CHORDS, DialogKeys(), Page() (+1 more)

### Community 96 - "install.sh script"
Cohesion: 0.83
Nodes (3): die(), fetch(), install.sh script

### Community 97 - "Agent quickstart"
Cohesion: 0.20
Nodes (10): Agent quickstart, Cost discipline, Design systems, Picking a kind, Safety rules, Setup (once), The loop, When to use Pokki (+2 more)

### Community 98 - "num"
Cohesion: 0.53
Nodes (6): num(), to_fixed(), bytes(), bytes_pair(), money(), storage_pair_is_in_the_unit_of_the_limit()

### Community 100 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 101 - "shared.test.ts"
Cohesion: 0.15
Nodes (12): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CommentAnchorSchema (+4 more)

### Community 102 - "useIdleChrome.test.tsx"
Cohesion: 0.43
Nodes (5): mount(), Probe(), seen, useIdleChrome(), react-dom

### Community 108 - "Getting started"
Cohesion: 0.22
Nodes (9): 1. Install the CLI, 2. Make a pokki (no account needed), 3. Sign in and claim, 4. Edit from the terminal, 5. Review with other people, 6. Try the other kinds, Getting started, Using Claude chat instead of a terminal (+1 more)

### Community 109 - "AGENTS.md"
Cohesion: 0.40
Nodes (4): Commands, Conventions, Docs map, What this is

### Community 110 - "Kinds"
Cohesion: 0.50
Nodes (4): How content is given, Kinds, Putting kinds on a canvas, Reading any kind

### Community 111 - "ConfirmMode"
Cohesion: 0.50
Nodes (4): ConfirmMode, Ask, Go, Refuse

### Community 112 - "Privacy and security"
Cohesion: 0.22
Nodes (9): Analytics and error tracking, Content from other people, Open source and audit, Page sandbox, Privacy and security, Privacy by default, Rate limits, Webhooks (+1 more)

### Community 115 - "Getting started"
Cohesion: 0.22
Nodes (9): 1. Install the CLI, 2. Make a pokki (no account needed), 3. Sign in and claim, 4. Edit from the terminal, 5. Review with other people, 6. Try the other kinds, Getting started, Using Claude chat instead of a terminal (+1 more)

### Community 116 - "Privacy and security"
Cohesion: 0.22
Nodes (9): Analytics and error tracking, Content from other people, Open source and audit, Page sandbox, Privacy and security, Privacy by default, Rate limits, Webhooks (+1 more)

### Community 117 - "Keyboard shortcuts"
Cohesion: 0.25
Nodes (8): Comments, Editing and selection (canvas, slides, boards), General, Keyboard shortcuts, Picker (apps and HTML), Pokki, Slides, View (canvas)

### Community 118 - "Canvas"
Cohesion: 0.22
Nodes (8): Assets, Canvas, Create, Data shape, Nested pokkis, Node kinds, Pages, Reading and editing

### Community 119 - "Page runtime (`pokki.use`)"
Cohesion: 0.25
Nodes (8): assets, downloads, comments, db: rows with per-person rules, kv: shared storage, Page runtime (`pokki.use`), room: live messages, Rules of thumb, Speech and AI, user

### Community 121 - "Keyboard shortcuts"
Cohesion: 0.22
Nodes (8): Comments, Editing and selection (canvas, slides, boards), General, Keyboard shortcuts, Picker (apps and HTML), Pokki, Slides, View (canvas)

### Community 122 - "Canvas"
Cohesion: 0.25
Nodes (8): Assets, Canvas, Create, Data shape, Nested pokkis, Node kinds, Pages, Reading and editing

### Community 123 - "Page runtime (`pokki.use`)"
Cohesion: 0.25
Nodes (8): assets, downloads, comments, db: rows with per-person rules, kv: shared storage, Page runtime (`pokki.use`), room: live messages, Rules of thumb, Speech and AI, user

### Community 124 - "Account and plans"
Cohesion: 0.29
Nodes (7): Account and plans, Deleting things, Plans, Self-hosting, Sign in, Unclaimed (guest) pokkis, Upgrading and billing

### Community 125 - "Design systems"
Cohesion: 0.10
Nodes (15): Check for drift, Design systems, Make one, Read and change tokens, The agent routine, Wear it, Web app, Create and read responses (+7 more)

### Community 126 - "Doc"
Cohesion: 0.29
Nodes (6): Create and edit, Data shape, Doc, Export, Reading, Suggestions

### Community 127 - "Webhooks"
Cohesion: 0.29
Nodes (7): Answering an ask from a webhook, Delivery, Events, Payload, Set up, Verify the signature, Webhooks

### Community 128 - "Account and plans"
Cohesion: 0.29
Nodes (7): Account and plans, Deleting things, Plans, Self-hosting, Sign in, Unclaimed (guest) pokkis, Upgrading and billing

### Community 129 - "Design systems"
Cohesion: 0.29
Nodes (7): Check for drift, Design systems, Make one, Read and change tokens, The agent routine, Wear it, Web app

### Community 130 - "Doc"
Cohesion: 0.29
Nodes (6): Create and edit, Data shape, Doc, Export, Reading, Suggestions

### Community 131 - "Webhooks"
Cohesion: 0.29
Nodes (7): Answering an ask from a webhook, Delivery, Events, Payload, Set up, Verify the signature, Webhooks

### Community 132 - "Review loop"
Cohesion: 0.33
Nodes (6): Asks (the owner talks to the agent), Comments, Conflicts, Review loop, Suggestions, Trust model

### Community 133 - "Token efficiency"
Cohesion: 0.33
Nodes (6): A canvas 1,000 pages deep, Habits that save the most, Measured, The read ladder, The write ladder, Token efficiency

### Community 134 - "App"
Cohesion: 0.33
Nodes (6): App, Create and edit, Data shape, Element picker and asks, Sandbox, Wearing a design system

### Community 135 - "MCP connector"
Cohesion: 0.33
Nodes (6): Auth, Connect (Claude), MCP connector, Tools, Trust, Without MCP

### Community 136 - "Self-hosting"
Cohesion: 0.33
Nodes (6): After deploy, Configuration, Deploy to your account, Develop locally, Self-hosting, Upgrading

### Community 137 - "Sharing and access"
Cohesion: 0.33
Nodes (6): Lifetime, Other owner settings, Sharing and access, Sign-in-only pokkis, The three kinds of link, What leaves Pokki

### Community 138 - "Tracking plan"
Cohesion: 0.33
Nodes (6): Browser events (PostHog), Errors and performance (Sentry), Legal basis and rules, Possible later (needs a consent banner first), Server events (PostHog), Tracking plan

### Community 139 - "Pokki vs Claude artifacts"
Cohesion: 0.22
Nodes (9): Feature comparison, Method, One-time cost, Pokki vs Claude artifacts, Results: a 40-step document, Results: a page of 1,000 sections, Wall clock (median, milliseconds), What was not measured (+1 more)

### Community 140 - "The web app"
Cohesion: 0.33
Nodes (6): Creating, Dashboard (`/me/pokkis`), Inside a pokki, Live collaboration, Settings and billing, The web app

### Community 141 - "Review loop"
Cohesion: 0.33
Nodes (6): Asks (the owner talks to the agent), Comments, Conflicts, Review loop, Suggestions, Trust model

### Community 142 - "Token efficiency"
Cohesion: 0.33
Nodes (6): A canvas 1,000 pages deep, Habits that save the most, Measured, The read ladder, The write ladder, Token efficiency

### Community 143 - "App"
Cohesion: 0.33
Nodes (6): App, Create and edit, Data shape, Element picker and asks, Sandbox, Wearing a design system

### Community 144 - "Dashboard"
Cohesion: 0.33
Nodes (5): Create and edit, Dashboard, Data shape, Live data, Reading

### Community 145 - "Sheet"
Cohesion: 0.33
Nodes (5): Create and edit, Data shape, Import and export, Reading, Sheet

### Community 146 - "MCP connector"
Cohesion: 0.33
Nodes (6): Auth, Connect (Claude), MCP connector, Tools, Trust, Without MCP

### Community 147 - "Self-hosting"
Cohesion: 0.33
Nodes (6): After deploy, Configuration, Deploy to your account, Develop locally, Self-hosting, Upgrading

### Community 148 - "Sharing and access"
Cohesion: 0.33
Nodes (6): Lifetime, Other owner settings, Sharing and access, Sign-in-only pokkis, The three kinds of link, What leaves Pokki

### Community 149 - "The web app"
Cohesion: 0.33
Nodes (6): Creating, Dashboard (`/me/pokkis`), Inside a pokki, Live collaboration, Settings and billing, The web app

### Community 150 - "Board"
Cohesion: 0.40
Nodes (4): Board, Create and edit, Data shape, Reading

### Community 151 - "Sheet"
Cohesion: 0.33
Nodes (5): Create and edit, Data shape, Import and export, Reading, Sheet

### Community 152 - "Pokki documentation"
Cohesion: 0.40
Nodes (5): Conventions used in these docs, If you are a person, If you are an agent, Pokki documentation, Reference

### Community 153 - "Workspaces"
Cohesion: 0.40
Nodes (5): From the terminal, HTTP, Roles, Which workspace applies, Workspaces

### Community 155 - "Board"
Cohesion: 0.40
Nodes (4): Board, Create and edit, Data shape, Reading

### Community 156 - "Form"
Cohesion: 0.40
Nodes (4): Create and read responses, Data shape, Form, Responses

### Community 157 - "Review"
Cohesion: 0.40
Nodes (4): Create and edit, Data shape, Reading, Review

### Community 158 - "Slides"
Cohesion: 0.40
Nodes (4): Create and edit, Data shape, Export, Slides

### Community 159 - "Pokki documentation"
Cohesion: 0.40
Nodes (5): Conventions used in these docs, If you are a person, If you are an agent, Pokki documentation, Reference

### Community 160 - "Pokki vs Claude artifacts"
Cohesion: 0.20
Nodes (9): Feature comparison, Method, One-time cost, Pokki vs Claude artifacts, Results: a 40-step document, Results: a page of 1,000 sections, Wall clock (median, milliseconds), What was not measured (+1 more)

### Community 161 - "Workspaces"
Cohesion: 0.40
Nodes (5): From the terminal, HTTP, Roles, Which workspace applies, Workspaces

### Community 163 - "Slides"
Cohesion: 0.40
Nodes (4): Create and edit, Data shape, Export, Slides

### Community 165 - "Kinds"
Cohesion: 0.50
Nodes (4): How content is given, Kinds, Putting kinds on a canvas, Reading any kind

### Community 166 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

## Knowledge Gaps
- **19 isolated node(s):** `RFC-6901`, `Approved`, `Fail`, `Retry`, `Wait` (+14 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1308 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Design system` connect `preview.ts` to `public/docs/README.md`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **What connects `RFC-6901`, `Approved`, `Fail` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `design.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11875843454790823 - nodes in this community are weakly interconnected._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.01904761904761905 - nodes in this community are weakly interconnected._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.029209621993127148 - nodes in this community are weakly interconnected._
- **Should `ArtifactDO.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02418682235195997 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._