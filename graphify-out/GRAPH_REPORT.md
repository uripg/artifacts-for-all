# Graph Report - artifacts-for-all  (2026-12-09)

## Corpus Check
- 769 files · ~380,618 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .jsonc 2, .css 2)

## Summary
- 2942 nodes · 7964 edges · 145 communities (127 shown, 18 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 515 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ac56d7fd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- design.ts
- src/types.ts
- web/package.json
- agent-view-cache.test.ts
- compilerOptions
- ArtifactDO
- content.rs
- agentView.ts
- ui.rs
- bench-tokens.mjs
- devDependencies
- ref_vitest
- ArtifactType
- SlidesStudio.tsx
- scenes.ts
- account.rs
- CodeEditorImpl.tsx
- languages.ts
- bench-scale.mjs
- package.json
- design.rs
- ArtifactPage.tsx
- react
- pageRuntime.tsx
- src/config.rs
- allowBuilds
- CliAuthPage.tsx
- scripts
- ArtifactDO.ts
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
- routes/api.ts
- len16
- docs/index.md
- search-api.test.ts
- lib/api.ts
- commands/types.rs
- live.rs
- HomePage.tsx
- schema.ts
- outline.test.ts
- ported.rs
- shared/package.json
- lib/keyBridge.ts
- Pokki
- src/http.rs
- pageDb.ts
- liveData.ts
- edit-in-place.test.ts
- changes.test.ts
- lowlight.ts
- agentView.test.ts
- shared.test.ts
- FormStudio.tsx
- deriveSummary
- components.json
- sourceLoc.ts
- fixtures.rs
- picker.ts
- src/utils.ts
- main.tsx
- docs/package.json
- worker/index.ts
- cli-ci.yml
- Pokki plugin for Claude Code
- run.mjs
- BoardStudio.tsx
- App.tsx
- mock.mjs
- Button
- CLI reference
- scenarios.mjs
- context-menu.tsx
- HTTP API
- Concepts
- address.rs
- CommandCenter.tsx
- DesignSystemStudio.tsx
- Agent quickstart
- Pokki vs Claude artifacts
- exportDocx.ts
- Getting started
- Keyboard shortcuts
- Privacy and security
- build-llms.mjs
- Canvas
- pokki CLI snapshot suite
- AskMessage
- install.sh script
- Page runtime (`pokki.use`)
- js.rs
- release-local.sh
- Account and plans
- src/index.ts
- Design systems
- pokki
- Doc
- Webhooks
- AGENTS.md
- Review loop
- guests.test.ts
- Token efficiency
- App
- Dashboard
- Sheet
- MCP connector
- Self-hosting
- Sharing and access
- Tracking plan
- The web app
- Pokki documentation
- Board
- Form
- Review
- Slides
- Workspaces
- langExtensions
- VersionDrawer.tsx
- Kinds
- flatLine
- cli-dist.test.ts
- do-lifecycle.test.ts
- asks-api.test.ts
- caps.test.ts
- lib/auth.ts
- ConfirmMode
- do-suggestions.test.ts
- do-asks.test.ts
- plans.ts

## God Nodes (most connected - your core abstractions)
1. `Button()` - 86 edges
2. `react` - 78 edges
3. `cn` - 55 edges
4. `DashboardPage()` - 53 edges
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
  apps/docs/kinds/design-system.md → apps/web/worker/lib/preview.ts
- `DesignSystemStudioProps` --references--> `DesignSystemData`  [EXTRACTED]
  apps/web/src/studios/design/DesignSystemStudio.tsx → packages/shared/src/types.ts
- `WsAttachment` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/worker/do/ArtifactDO.ts → packages/shared/src/types.ts
- `FormStudioProps` --references--> `FormResponse`  [EXTRACTED]
  apps/web/src/studios/form/FormStudio.tsx → packages/shared/src/types.ts

## Import Cycles
- 1-file cycle: `packages/cli/tests/ported.rs -> packages/cli/tests/ported.rs`
- 2-file cycle: `packages/cli/src/flags.rs -> packages/cli/src/http.rs -> packages/cli/src/flags.rs`
- 2-file cycle: `packages/cli/src/config.rs -> packages/cli/src/http.rs -> packages/cli/src/config.rs`
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`
- 4-file cycle: `apps/web/worker/lib/access.ts -> apps/web/worker/lib/auth.ts -> apps/web/worker/lib/betterAuth.ts -> apps/web/worker/lib/analytics.ts -> apps/web/worker/lib/access.ts`

## Communities (145 total, 18 thin omitted)

### Community 0 - "design.ts"
Cohesion: 0.13
Nodes (28): renderDesignSystem(), checkDrift(), ContrastCheck, contrastChecks(), contrastRatio(), cssBlock(), cssVarName(), DriftReport (+20 more)

### Community 1 - "src/types.ts"
Cohesion: 0.03
Nodes (76): RFC-6901, AppFile, AppFileSchema, AppPreset, AppPresetSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema, ArtifactSummarySchema (+68 more)

### Community 2 - "web/package.json"
Cohesion: 0.03
Nodes (94): dependencies, @afa/shared@workspace:*, better-auth@1.7.30, @better-auth/mcp@1.7.30, @better-auth/oauth-provider@1.7.30, class-variance-authority@^0.7.1, cn@^0.5.2, @codemirror/lang-css@^6.3.1 (+86 more)

### Community 4 - "compilerOptions"
Cohesion: 0.05
Nodes (36): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+28 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.18
Nodes (4): ArtifactDO, sha256Hex(), ArtifactData, Suggestion

### Community 6 - "content.rs"
Cohesion: 0.13
Nodes (40): author(), base36(), create(), db(), enc(), encodes_like_js(), link_design(), now_ms() (+32 more)

### Community 7 - "agentView.ts"
Cohesion: 0.10
Nodes (33): agentViewHeader(), AgentViewInput, anchorLabel(), commentLines(), csv(), DocHeading, DocPart, EDIT_HINTS (+25 more)

### Community 8 - "ui.rs"
Cohesion: 0.12
Nodes (37): argv(), ask_screen(), b(), bg(), chip(), CLAIM_HINT, Created, created_screen() (+29 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.07
Nodes (27): @sentry/cloudflare@11.24.0, devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0 (+19 more)

### Community 11 - "ref_vitest"
Cohesion: 0.04
Nodes (13): owner, Conflict, editor, Row, board, Board, ALL_MIGRATIONS, fakeSql() (+5 more)

### Community 12 - "ArtifactType"
Cohesion: 0.25
Nodes (8): TopBarProps, WorkspacePokki, KindInfo, KINDS, RecentArtifactItem, ArtifactNodeData, ArtifactTypeMeta, ArtifactType

### Community 13 - "SlidesStudio.tsx"
Cohesion: 0.10
Nodes (31): ContextMenu(), ContextMenuEntry, ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps, TopBar(), Avatar() (+23 more)

### Community 14 - "scenes.ts"
Cohesion: 0.07
Nodes (29): MotionStage(), reduced(), SCENE_LABELS, clamp(), ease(), mountScene(), num(), SceneHandle (+21 more)

### Community 15 - "account.rs"
Cohesion: 0.13
Nodes (44): access(), body(), checksum_for(), checksum_lines(), config(), device_label(), encode(), encodes_like_encode_uri_component() (+36 more)

### Community 16 - "CodeEditorImpl.tsx"
Cohesion: 0.08
Nodes (26): @codemirror/autocomplete@^6.20.4, @codemirror/commands@^6.11.2, @codemirror/lint@^6.9.8, @codemirror/search@^6.7.3, @codemirror/state@^6.7.6, @codemirror/view@^6.44.2, @lezer/highlight@^1.2.5, prettier@^3.10.2 (+18 more)

### Community 17 - "languages.ts"
Cohesion: 0.11
Nodes (13): @codemirror/language@^6.13.1, highlightSegments(), Seg, ALIAS, FENCED, Loadable, loaded, LOADERS (+5 more)

### Community 18 - "bench-scale.mjs"
Cohesion: 0.07
Nodes (28): all, ask(), before, canvas, canvasFile, cleanup(), cli, d1() (+20 more)

### Community 19 - "package.json"
Cohesion: 0.11
Nodes (19): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+11 more)

### Community 20 - "design.rs"
Cohesion: 0.08
Nodes (52): is_space(), check_drift(), contrast_checks(), contrast_ratio(), ContrastCheck, css_block(), css_var_name(), dark_media() (+44 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.09
Nodes (37): formatAnchorLabel(), ExportOption, applyArtifactOps(), listFormResponses(), updateArtifact(), setRenderToken(), clearEditSecretForArtifact(), getEditSecretForArtifact() (+29 more)

### Community 22 - "react"
Cohesion: 0.08
Nodes (23): CommentsDrawer(), CommentsDrawerProps, hasAnchor(), FieldSeparator(), fieldVariants, Label(), Progress(), ProgressIndicator() (+15 more)

### Community 23 - "pageRuntime.tsx"
Cohesion: 0.21
Nodes (14): askAi(), kvRequest(), listComments(), postComment(), dbFetch(), download(), listen(), PageRuntimeContext (+6 more)

### Community 24 - "src/config.rs"
Cohesion: 0.12
Nodes (18): choice(), DEFAULT_URL, env(), find_project_file(), get_config_path(), home(), load_config(), PROJECT_FILE (+10 more)

### Community 25 - "allowBuilds"
Cohesion: 0.22
Nodes (8): allowBuilds, core-js, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "CliAuthPage.tsx"
Cohesion: 0.11
Nodes (26): DotIconKind, P, PATTERNS, PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, initials() (+18 more)

### Community 27 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, deploy, dev, sourcemaps, test, typecheck

### Community 28 - "ArtifactDO.ts"
Cohesion: 0.05
Nodes (40): editableText(), headerBase(), PEER_COLORS, pickColor(), KV_MAX_KEY_LENGTH, KV_MAX_KEYS, KV_MAX_VALUE_BYTES, ROOM_MAX_PAYLOAD_BYTES (+32 more)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "SheetStudio.tsx"
Cohesion: 0.11
Nodes (32): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+24 more)

### Community 32 - "worker.test.ts"
Cohesion: 0.09
Nodes (31): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+23 more)

### Community 33 - "steps"
Cohesion: 0.05
Nodes (41): defaults, env, runs-on, steps, strategy, concurrency, run, CC_aarch64_unknown_linux_musl (+33 more)

### Community 35 - "DashboardPage.tsx"
Cohesion: 0.15
Nodes (26): DotMeter(), PokkiLogo(), CodeChip(), daysLeft(), InstallChip(), timeAgo(), PokkiCard(), DropdownMenuLabel() (+18 more)

### Community 36 - "mcp.ts"
Cohesion: 0.12
Nodes (24): internalCallers, createBetterAuth(), mcpResource(), Api, apiError(), Ask, askLine(), auth() (+16 more)

### Community 37 - "preview.ts"
Cohesion: 0.14
Nodes (42): Addresses, Create, Data shape, Design system, Export, Any, app(), arr() (+34 more)

### Community 38 - "betterAuth.ts"
Cohesion: 0.11
Nodes (27): GUEST_ERROR, applyPolarPlanUpdate(), BetterAuthInstance, iso(), MCP_SCOPES, PersonalSubscription, planOfProduct(), syncUserPokkiRetention() (+19 more)

### Community 39 - "routes/api.ts"
Cohesion: 0.07
Nodes (51): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS (+43 more)

### Community 40 - "len16"
Cohesion: 0.29
Nodes (9): len16(), slice16(), apply_budget(), fence_count(), cut(), meter(), strip_ansi(), width() (+1 more)

### Community 41 - "docs/index.md"
Cohesion: 0.22
Nodes (3): AGENTS.md snippet, FAQ, Troubleshooting

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 43 - "lib/api.ts"
Cohesion: 0.09
Nodes (30): PokkiCardProps, VersionDrawerProps, AuthMeResponse, ConnectedApp, createArtifact(), listWorkspaceMembers(), listWorkspacePokkis(), Person (+22 more)

### Community 44 - "commands/types.rs"
Cohesion: 0.21
Nodes (35): arg(), basename(), board(), call(), canvas(), design(), doc(), ds() (+27 more)

### Community 45 - "live.rs"
Cohesion: 0.10
Nodes (30): answer(), channel(), INSTRUCTIONS, iso(), iso_matches_to_iso_string(), keep_alive(), listen(), next_text() (+22 more)

### Community 46 - "HomePage.tsx"
Cohesion: 0.13
Nodes (28): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, OsPicker(), SectionHead(), useCopy(), createBillingCheckout() (+20 more)

### Community 47 - "schema.ts"
Cohesion: 0.14
Nodes (13): account, authSchema, jwks, oauthAccessToken, oauthClient, oauthClientAssertion, oauthClientResource, oauthConsent (+5 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "ported.rs"
Cohesion: 0.08
Nodes (22): Flag, On, Val, AGAIN, device_poll_step(), interval_seconds(), PollStep, Approved (+14 more)

### Community 50 - "shared/package.json"
Cohesion: 0.12
Nodes (19): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+11 more)

### Community 51 - "lib/keyBridge.ts"
Cohesion: 0.21
Nodes (6): KeyMessage, pickingFrames, recent, sandboxKey(), underRate(), forwardableKey()

### Community 52 - "Pokki"
Cohesion: 0.09
Nodes (21): Access model, Architecture, For agents: the CLI, From Claude chat: the MCP connector, License, Local development and self-hosting, Pokki, Types (+13 more)

### Community 53 - "src/http.rs"
Cohesion: 0.08
Nodes (21): ui, cli_version(), api_text(), ApiRes, bearer(), CliError, confirm_destructive(), forget_gone_pokki() (+13 more)

### Community 54 - "pageDb.ts"
Cohesion: 0.12
Nodes (19): collections(), DB_MAX_ROW_BYTES, DB_MAX_ROWS, DbCaller, DbRow, DbRules, DEFAULT_RULE, getRow() (+11 more)

### Community 55 - "liveData.ts"
Cohesion: 0.23
Nodes (11): aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError, LiveSecret (+3 more)

### Community 56 - "edit-in-place.test.ts"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 58 - "lowlight.ts"
Cohesion: 0.33
Nodes (5): highlight.js@^11.12.0, lowlight@^3.3.0, codeLowlight, highlight.js, lowlight

### Community 59 - "agentView.test.ts"
Cohesion: 0.23
Nodes (13): agentViewSection(), anchorAddress(), blockEnd(), docHeadings(), docOutline(), docParts(), fenceEnds(), findAddress() (+5 more)

### Community 60 - "shared.test.ts"
Cohesion: 0.18
Nodes (10): BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CommentAnchorSchema, DashboardWidgetSchema (+2 more)

### Community 61 - "FormStudio.tsx"
Cohesion: 0.14
Nodes (48): SelectionActionBar(), SelectionActionButton(), Card(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Checkbox() (+40 more)

### Community 62 - "deriveSummary"
Cohesion: 0.43
Nodes (5): deriveSummary(), renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 63 - "components.json"
Cohesion: 0.10
Nodes (20): aliases, components, hooks, lib, utils, iconLibrary, menuAccent, menuColor (+12 more)

### Community 64 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 65 - "fixtures.rs"
Cohesion: 0.30
Nodes (9): load(), n(), result(), s(), shared_call(), shared_fixtures(), str_or_none(), ui_call() (+1 more)

### Community 66 - "picker.ts"
Cohesion: 0.09
Nodes (41): KeyHint(), authHeaders(), createCanvasSubArtifact(), getArtifact(), getCanvasSubSecrets(), ClipKind, freshCopies(), Item (+33 more)

### Community 67 - "src/utils.ts"
Cohesion: 0.10
Nodes (35): Change, Collections, diffStep(), Entity, esc(), isObj(), keyedList(), keyOf() (+27 more)

### Community 68 - "main.tsx"
Cohesion: 0.22
Nodes (10): posthog-js@1.457.14, @sentry/react@11.24.0, analyticsUrl(), initObservability(), pending, scrub(), scrubUrls(), track() (+2 more)

### Community 69 - "docs/package.json"
Cohesion: 0.12
Nodes (15): devDependencies, vitepress@^1.6.4, wrangler@^4, wrangler, name, private, scripts, build (+7 more)

### Community 70 - "worker/index.ts"
Cohesion: 0.08
Nodes (31): hono@^4.7.4, app, analyticsId(), capture(), POSTHOG_HOST, Props, REFUSAL_CODES, Rule (+23 more)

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
Cohesion: 0.07
Nodes (37): editable(), SelectionCommands, textSelected(), useSelectionCommands(), AppStudioProps, AssigneeAvatar(), AVATAR_TONES, BoardStudioProps (+29 more)

### Community 75 - "App.tsx"
Cohesion: 0.25
Nodes (11): App(), ArtifactPage, CliAuthPage, DashboardPage, OAuthConsentPage, PrivacyPage, Routes(), SignInPage (+3 more)

### Community 76 - "mock.mjs"
Cohesion: 0.10
Nodes (22): APP_DATA, CHANGED, COMMENTS, DOC_MD, DS_DATA, fixtures(), frame(), FREE (+14 more)

### Community 77 - "Button"
Cohesion: 0.10
Nodes (37): AccessSection(), DotIcon(), ShareModal(), ShareModalProps, Alert(), AlertDescription(), AlertTitle(), alertVariants (+29 more)

### Community 78 - "CLI reference"
Cohesion: 0.14
Nodes (14): Account, Canvas, CLI reference, Create and list, Design systems, Edit, Environment variables, Exit behavior (+6 more)

### Community 79 - "scenarios.mjs"
Cohesion: 0.11
Nodes (17): IDS, OWNER_ASK, USER, ALL, ANON, BARE, DOWN, FILES (+9 more)

### Community 80 - "context-menu.tsx"
Cohesion: 0.07
Nodes (5): ContextMenuContent(), OverlayScope(), PopoverContent(), SheetContent(), SheetOverlay()

### Community 81 - "HTTP API"
Cohesion: 0.15
Nodes (13): Access and sharing, Auth endpoints (`/api/v1/auth`), Authentication, Billing (`/api/v1/billing`), Comments, asks, suggestions, Create and read, Design systems, Forms (+5 more)

### Community 82 - "Concepts"
Cohesion: 0.17
Nodes (12): Addresses, Canvases and trees, Comments, asks and suggestions, Concepts, Design systems, Kinds, Links and who can do what, Pokki (+4 more)

### Community 83 - "address.rs"
Cohesion: 0.21
Nodes (12): Anchor, cell_ref(), digits(), id_segment(), is_uuid(), Lines, parse_address(), PokkiAddress (+4 more)

### Community 84 - "CommandCenter.tsx"
Cohesion: 0.12
Nodes (29): bindingOf(), CheatSheetList(), CommandCenter(), groupOf(), Item, nameOf(), Palette(), ShortcutRow() (+21 more)

### Community 85 - "DesignSystemStudio.tsx"
Cohesion: 0.10
Nodes (34): AskPanel(), CodeEditor(), Impl, CodeText(), Badge(), badgeVariants, Textarea(), getDesignConsumers() (+26 more)

### Community 86 - "Agent quickstart"
Cohesion: 0.20
Nodes (10): Agent quickstart, Cost discipline, Design systems, Picking a kind, Safety rules, Setup (once), The loop, When to use Pokki (+2 more)

### Community 87 - "Pokki vs Claude artifacts"
Cohesion: 0.20
Nodes (9): Feature comparison, Method, One-time cost, Pokki vs Claude artifacts, Results: a 40-step document, Results: a page of 1,000 sections, Wall clock (median, milliseconds), What was not measured (+1 more)

### Community 88 - "exportDocx.ts"
Cohesion: 0.16
Nodes (12): docx@^9.16.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), SuggestionsExtension (+4 more)

### Community 89 - "Getting started"
Cohesion: 0.22
Nodes (9): 1. Install the CLI, 2. Make a pokki (no account needed), 3. Sign in and claim, 4. Edit from the terminal, 5. Review with other people, 6. Try the other kinds, Getting started, Using Claude chat instead of a terminal (+1 more)

### Community 90 - "Keyboard shortcuts"
Cohesion: 0.22
Nodes (8): Comments, Editing and selection (canvas, slides, boards), General, Keyboard shortcuts, Picker (apps and HTML), Pokki, Slides, View (canvas)

### Community 91 - "Privacy and security"
Cohesion: 0.22
Nodes (9): Analytics and error tracking, Content from other people, Open source and audit, Page sandbox, Privacy and security, Privacy by default, Rate limits, Webhooks (+1 more)

### Community 92 - "build-llms.mjs"
Cohesion: 0.18
Nodes (9): dist, files, index, linked, order, parts, skill, skip (+1 more)

### Community 93 - "Canvas"
Cohesion: 0.25
Nodes (8): Assets, Canvas, Create, Data shape, Nested pokkis, Node kinds, Pages, Reading and editing

### Community 94 - "pokki CLI snapshot suite"
Cohesion: 0.40
Nodes (4): Files, Not covered, pokki CLI snapshot suite, What is compared

### Community 96 - "install.sh script"
Cohesion: 0.83
Nodes (3): die(), fetch(), install.sh script

### Community 97 - "Page runtime (`pokki.use`)"
Cohesion: 0.25
Nodes (8): assets, downloads, comments, db: rows with per-person rules, kv: shared storage, Page runtime (`pokki.use`), room: live messages, Rules of thumb, Speech and AI, user

### Community 98 - "js.rs"
Cohesion: 0.21
Nodes (18): f(), index_key(), num(), string(), to_fixed(), trim_end(), truthy(), write_json() (+10 more)

### Community 100 - "Account and plans"
Cohesion: 0.29
Nodes (7): Account and plans, Deleting things, Plans, Self-hosting, Sign in, Unclaimed (guest) pokkis, Upgrading and billing

### Community 101 - "src/index.ts"
Cohesion: 0.15
Nodes (14): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix(), Case, cases(), css, designSystems (+6 more)

### Community 102 - "Design systems"
Cohesion: 0.29
Nodes (7): Check for drift, Design systems, Make one, Read and change tokens, The agent routine, Wear it, Web app

### Community 107 - "Doc"
Cohesion: 0.29
Nodes (6): Create and edit, Data shape, Doc, Export, Reading, Suggestions

### Community 108 - "Webhooks"
Cohesion: 0.29
Nodes (7): Answering an ask from a webhook, Delivery, Events, Payload, Set up, Verify the signature, Webhooks

### Community 109 - "AGENTS.md"
Cohesion: 0.40
Nodes (4): Commands, Conventions, Docs map, What this is

### Community 110 - "Review loop"
Cohesion: 0.33
Nodes (6): Asks (the owner talks to the agent), Comments, Conflicts, Review loop, Suggestions, Trust model

### Community 111 - "guests.test.ts"
Cohesion: 0.38
Nodes (5): call(), GUEST_META, newGuest(), setup(), defaultArtifactData()

### Community 112 - "Token efficiency"
Cohesion: 0.33
Nodes (6): A canvas 1,000 pages deep, Habits that save the most, Measured, The read ladder, The write ladder, Token efficiency

### Community 113 - "App"
Cohesion: 0.33
Nodes (6): App, Create and edit, Data shape, Element picker and asks, Sandbox, Wearing a design system

### Community 114 - "Dashboard"
Cohesion: 0.33
Nodes (5): Create and edit, Dashboard, Data shape, Live data, Reading

### Community 115 - "Sheet"
Cohesion: 0.33
Nodes (5): Create and edit, Data shape, Import and export, Reading, Sheet

### Community 116 - "MCP connector"
Cohesion: 0.33
Nodes (6): Auth, Connect (Claude), MCP connector, Tools, Trust, Without MCP

### Community 117 - "Self-hosting"
Cohesion: 0.33
Nodes (6): After deploy, Configuration, Deploy to your account, Develop locally, Self-hosting, Upgrading

### Community 118 - "Sharing and access"
Cohesion: 0.33
Nodes (6): Lifetime, Other owner settings, Sharing and access, Sign-in-only pokkis, The three kinds of link, What leaves Pokki

### Community 119 - "Tracking plan"
Cohesion: 0.33
Nodes (6): Browser events (PostHog), Errors and performance (Sentry), Legal basis and rules, Possible later (needs a consent banner first), Server events (PostHog), Tracking plan

### Community 120 - "The web app"
Cohesion: 0.33
Nodes (6): Creating, Dashboard (`/me/pokkis`), Inside a pokki, Live collaboration, Settings and billing, The web app

### Community 121 - "Pokki documentation"
Cohesion: 0.40
Nodes (5): Conventions used in these docs, If you are a person, If you are an agent, Pokki documentation, Reference

### Community 122 - "Board"
Cohesion: 0.40
Nodes (4): Board, Create and edit, Data shape, Reading

### Community 123 - "Form"
Cohesion: 0.40
Nodes (4): Create and read responses, Data shape, Form, Responses

### Community 124 - "Review"
Cohesion: 0.40
Nodes (4): Create and edit, Data shape, Reading, Review

### Community 125 - "Slides"
Cohesion: 0.40
Nodes (4): Create and edit, Data shape, Export, Slides

### Community 126 - "Workspaces"
Cohesion: 0.40
Nodes (5): From the terminal, HTTP, Roles, Which workspace applies, Workspaces

### Community 127 - "langExtensions"
Cohesion: 0.40
Nodes (5): @codemirror/lang-json@^6.0.2, @emmetio/codemirror6-plugin@^0.4.2, langExtensions(), @codemirror/lang-json, @emmetio/codemirror6-plugin

### Community 128 - "VersionDrawer.tsx"
Cohesion: 0.83
Nodes (3): VersionDrawer(), listVersions(), restoreVersion()

### Community 129 - "Kinds"
Cohesion: 0.50
Nodes (4): How content is given, Kinds, Putting kinds on a canvas, Reading any kind

### Community 130 - "flatLine"
Cohesion: 0.50
Nodes (3): cardLine(), cardSummary(), flatLine()

### Community 131 - "cli-dist.test.ts"
Cohesion: 0.33
Nodes (3): CLI_BUCKET, gets, objects

### Community 134 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 135 - "lib/auth.ts"
Cohesion: 0.11
Nodes (13): createCliToken(), getWorkspaceUsage(), GUEST_EMAIL_SUFFIX, loadUserProfile(), mapUserRow(), resolveAuthUser(), TOP_LEVEL_SQL, UserRow (+5 more)

### Community 137 - "ConfirmMode"
Cohesion: 0.50
Nodes (4): ConfirmMode, Ask, Go, Refuse

### Community 166 - "plans.ts"
Cohesion: 0.12
Nodes (24): aiAccountFor(), CatalogUnavailableError, fetchCatalog(), getCatalog(), inflight, memo, refreshCatalog(), refreshCatalogQuietly() (+16 more)

## Knowledge Gaps
- **19 isolated node(s):** `pokki`, `RFC-6901`, `One`, `Themes`, `Env` (+14 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1038 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Design system` connect `preview.ts` to `docs/index.md`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **What connects `pokki`, `RFC-6901`, `One` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `design.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12903225806451613 - nodes in this community are weakly interconnected._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.025974025974025976 - nodes in this community are weakly interconnected._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.029787234042553193 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._
- **Should `content.rs` be split into smaller, more focused modules?**
  _Cohesion score 0.125544267053701 - nodes in this community are weakly interconnected._