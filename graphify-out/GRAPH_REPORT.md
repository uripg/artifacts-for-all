# Graph Report - artifacts-for-all  (2026-12-09)

## Corpus Check
- 698 files · ~337,002 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .css 1, .jsonc 1)

## Summary
- 2547 nodes · 7278 edges · 105 communities (84 shown, 21 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 483 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `557e42e2`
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
- components.json
- DocStudio.tsx
- design.rs
- account.rs
- CodeEditorImpl.tsx
- languages.ts
- bench-scale.mjs
- package.json
- src/utils.ts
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
- SheetStudio.tsx
- Button
- steps
- pokki
- BoardStudio.tsx
- mcp.ts
- Pokki
- lib/auth.ts
- context-menu.tsx
- main.tsx
- search-api.test.ts
- lib/api.ts
- commands/types.rs
- live.rs
- routes/api.ts
- schema.ts
- outline.test.ts
- ported.rs
- save_config
- sourceLoc.ts
- shared/types.rs
- src/http.rs
- lib/keyBridge.ts
- src/flags.rs
- applyInPlaceEdit
- changes.test.ts
- lowlight.ts
- AppStudio.tsx
- App.tsx
- FormStudio.tsx
- CommandCenter.tsx
- DesignSystemStudio.tsx
- field.tsx
- liveData.ts
- fixtures.rs
- DashboardPage.tsx
- hotkeys.ts
- main.tsx
- worker/index.ts
- cli-ci.yml
- Pokki plugin for Claude Code
- run.mjs
- CanvasStudio.tsx
- guests.test.ts
- mock.mjs
- analytics.test.ts
- Tracking plan
- scenarios.mjs
- react
- ArtifactNode.tsx
- exportDocx.ts
- cli-dist.test.ts
- do-lifecycle.test.ts
- langExtensions
- pokki CLI snapshot suite
- caps.test.ts
- install.sh script
- catalog.test.ts
- release-local.sh
- do-db.test.ts
- do-suggestions.test.ts
- agent-view-cache.test.ts
- pokki
- do-asks.test.ts
- do-ops.test.ts
- do-ask-webhook.test.ts

## God Nodes (most connected - your core abstractions)
1. `Button()` - 84 edges
2. `react` - 75 edges
3. `cn` - 54 edges
4. `DashboardPage()` - 51 edges
5. `ArtifactDO` - 48 edges
6. `ArtifactPage()` - 47 edges
7. `FormStudio()` - 42 edges
8. `lucide-react` - 41 edges
9. `Config` - 40 edges
10. `DashboardStudio()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `WsAttachment` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/worker/do/ArtifactDO.ts → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `ArtifactNodeData` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts
- `ArtifactTypeMeta` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/studios/canvas/nodes/ArtifactNode.tsx → packages/shared/src/types.ts

## Import Cycles
- 1-file cycle: `packages/cli/tests/ported.rs -> packages/cli/tests/ported.rs`
- 2-file cycle: `apps/web/worker/lib/catalog.ts -> apps/web/worker/lib/teamBilling.ts -> apps/web/worker/lib/catalog.ts`
- 2-file cycle: `packages/cli/src/config.rs -> packages/cli/src/http.rs -> packages/cli/src/config.rs`
- 2-file cycle: `packages/cli/src/flags.rs -> packages/cli/src/http.rs -> packages/cli/src/flags.rs`
- 4-file cycle: `apps/web/worker/lib/access.ts -> apps/web/worker/lib/auth.ts -> apps/web/worker/lib/betterAuth.ts -> apps/web/worker/lib/analytics.ts -> apps/web/worker/lib/access.ts`

## Communities (105 total, 21 thin omitted)

### Community 0 - "design.ts"
Cohesion: 0.08
Nodes (40): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix(), renderDesignSystem(), checkDrift(), ContrastCheck, contrastChecks() (+32 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (118): PEER_COLORS, WsAttachment, RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema (+110 more)

### Community 2 - "web/package.json"
Cohesion: 0.03
Nodes (92): dependencies, @afa/shared@workspace:*, better-auth@1.7.30, @better-auth/mcp@1.7.30, @better-auth/oauth-provider@1.7.30, class-variance-authority@^0.7.1, cn@^0.5.2, @codemirror/lang-css@^6.3.1 (+84 more)

### Community 3 - "worker.test.ts"
Cohesion: 0.05
Nodes (37): AccessRole, authCache, GrantRole, isGrantRole(), NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK (+29 more)

### Community 4 - "compilerOptions"
Cohesion: 0.05
Nodes (36): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+28 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.09
Nodes (27): AskPanelProps, ArtifactDO, editableText(), headerBase(), pickColor(), collections(), DB_MAX_ROW_BYTES, DB_MAX_ROWS (+19 more)

### Community 6 - "content.rs"
Cohesion: 0.17
Nodes (52): access(), body(), config(), encode(), json_auth(), list(), live_secret(), login() (+44 more)

### Community 7 - "agentView.ts"
Cohesion: 0.07
Nodes (51): renderAgentView(), agentViewHeader(), AgentViewInput, agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), cardSummary() (+43 more)

### Community 8 - "ui.rs"
Cohesion: 0.08
Nodes (58): len16(), num(), slice16(), to_fixed(), trim_end(), apply_budget(), fence_count(), ask_screen() (+50 more)

### Community 9 - "bench-tokens.mjs"
Cohesion: 0.13
Nodes (15): cli, create(), editRoundTrip, markdown, mdPath, median(), pokki(), results (+7 more)

### Community 10 - "devDependencies"
Cohesion: 0.07
Nodes (27): @sentry/cloudflare@11.24.0, devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, happy-dom@^21.0.4, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0 (+19 more)

### Community 11 - "doHarness.ts"
Cohesion: 0.08
Nodes (9): GRANTS, USERS, Conflict, ALL_MIGRATIONS, fakeSql(), makeDO(), TEST_PRODUCTS, WRITE_TOKEN (+1 more)

### Community 12 - "components.json"
Cohesion: 0.10
Nodes (20): aliases, components, hooks, lib, utils, iconLibrary, menuAccent, menuColor (+12 more)

### Community 13 - "DocStudio.tsx"
Cohesion: 0.10
Nodes (27): TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+19 more)

### Community 14 - "design.rs"
Cohesion: 0.07
Nodes (53): check_drift(), contrast_checks(), contrast_ratio(), ContrastCheck, css_block(), css_var_name(), dark_media(), declaration() (+45 more)

### Community 15 - "account.rs"
Cohesion: 0.13
Nodes (16): checksum_for(), checksum_lines(), device_label(), encodes_like_encode_uri_component(), env_set(), hostname(), newer(), num_or() (+8 more)

### Community 16 - "CodeEditorImpl.tsx"
Cohesion: 0.08
Nodes (26): @codemirror/autocomplete@^6.20.4, @codemirror/commands@^6.11.2, @codemirror/lint@^6.9.8, @codemirror/search@^6.7.3, @codemirror/state@^6.7.6, @codemirror/view@^6.44.2, @lezer/highlight@^1.2.5, prettier@^3.10.2 (+18 more)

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
Cohesion: 0.09
Nodes (36): Change, Collections, diffStep(), Entity, esc(), isObj(), keyedList(), keyOf() (+28 more)

### Community 21 - "ArtifactPage.tsx"
Cohesion: 0.09
Nodes (37): formatAnchorLabel(), ExportOption, applyArtifactOps(), listFormResponses(), updateArtifact(), setRenderToken(), tokens, clearEditSecretForArtifact() (+29 more)

### Community 22 - "HomePage.tsx"
Cohesion: 0.18
Nodes (17): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), useCopy(), track(), getSignedInHint() (+9 more)

### Community 23 - "pageRuntime.tsx"
Cohesion: 0.19
Nodes (16): askAi(), kvRequest(), listComments(), postComment(), dbFetch(), download(), isScoped(), listen() (+8 more)

### Community 24 - "sheet.tsx"
Cohesion: 0.13
Nodes (4): OverlayScope(), PopoverContent(), SheetContent(), SheetOverlay()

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

### Community 31 - "SheetStudio.tsx"
Cohesion: 0.10
Nodes (33): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+25 more)

### Community 32 - "Button"
Cohesion: 0.27
Nodes (8): Button(), buttonVariants, ImageNode(), ImageNodeData, PageFrameData, PageFrameNode(), VideoNode(), VideoNodeData

### Community 33 - "steps"
Cohesion: 0.05
Nodes (41): defaults, env, runs-on, steps, strategy, concurrency, run, CC_aarch64_unknown_linux_musl (+33 more)

### Community 35 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (24): ContextMenu(), ContextMenuEntry, ContextMenuProps, MenuKeys(), SelectionActionBarProps, SelectionActionButtonProps, AssigneeAvatar(), AVATAR_TONES (+16 more)

### Community 36 - "mcp.ts"
Cohesion: 0.12
Nodes (23): AuthContext, internalCallers, Api, apiError(), Ask, askLine(), Comment, commentLine() (+15 more)

### Community 37 - "Pokki"
Cohesion: 0.12
Nodes (14): Access model, Architecture, For agents: the CLI, From Claude chat: the MCP connector, License, Local development and self-hosting, Pokki, Types (+6 more)

### Community 38 - "lib/auth.ts"
Cohesion: 0.06
Nodes (70): aiAccountFor(), createCliToken(), getUserUsage(), getWorkspaceUsage(), GUEST_EMAIL_SUFFIX, GUEST_ERROR, loadUserProfile(), mapUserRow() (+62 more)

### Community 41 - "main.tsx"
Cohesion: 0.31
Nodes (7): posthog-js@1.457.14, analyticsUrl(), initObservability(), pending, scrub(), scrubUrls(), posthog-js

### Community 42 - "search-api.test.ts"
Cohesion: 0.12
Nodes (11): BEHIND, DELETED, EXPIRED, FOREIGN, GATED, GATED_CANVAS, GRANDCHILD, GRANTED (+3 more)

### Community 43 - "lib/api.ts"
Cohesion: 0.06
Nodes (28): authHeaders(), clearFormResponses(), ConnectedApp, createArtifact(), createCanvasSubArtifact(), getCanvasSubSecrets(), listWorkspaceMembers(), listWorkspacePokkis() (+20 more)

### Community 44 - "commands/types.rs"
Cohesion: 0.21
Nodes (35): arg(), basename(), board(), call(), canvas(), design(), doc(), ds() (+27 more)

### Community 45 - "live.rs"
Cohesion: 0.10
Nodes (26): answer(), channel(), INSTRUCTIONS, iso(), iso_matches_to_iso_string(), keep_alive(), listen(), next_text() (+18 more)

### Community 46 - "routes/api.ts"
Cohesion: 0.07
Nodes (50): handleWs(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS (+42 more)

### Community 47 - "schema.ts"
Cohesion: 0.12
Nodes (15): drizzle-orm@^0.45.4, account, authSchema, jwks, oauthAccessToken, oauthClient, oauthClientAssertion, oauthClientResource (+7 more)

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "ported.rs"
Cohesion: 0.08
Nodes (20): ui, Flag, On, Val, AGAIN, device_poll_step(), interval_seconds(), PollStep (+12 more)

### Community 50 - "save_config"
Cohesion: 0.23
Nodes (12): cache_user(), DEFAULT_URL, env(), get_config_path(), home(), load_config(), save_config(), argv() (+4 more)

### Community 51 - "sourceLoc.ts"
Cohesion: 0.29
Nodes (7): attr(), cache, Loc, Node, SKIP, stampCached(), stampSourceLocations()

### Community 52 - "shared/types.rs"
Cohesion: 0.17
Nodes (17): ARTIFACT_TYPES, Check, Max, Min, Regex, DesignSystemData, DesignToken, Field (+9 more)

### Community 53 - "src/http.rs"
Cohesion: 0.09
Nodes (17): is_on(), node_fs_error(), api_text(), ApiRes, bearer(), CliError, confirm_destructive(), forget_gone_pokki() (+9 more)

### Community 54 - "lib/keyBridge.ts"
Cohesion: 0.21
Nodes (6): KeyMessage, pickingFrames, recent, sandboxKey(), underRate(), forwardableKey()

### Community 55 - "src/flags.rs"
Cohesion: 0.12
Nodes (18): collapse_lines(), comment_line(), guess_mime_type(), parse_duration(), parse_ops(), Parsed, positional_id(), version_of() (+10 more)

### Community 56 - "applyInPlaceEdit"
Cohesion: 0.21
Nodes (6): retitle(), applyInPlaceEdit(), escapeText(), InPlaceEdit, base, src

### Community 57 - "changes.test.ts"
Cohesion: 0.25
Nodes (5): board(), CHILD, GATED, ROOT, tree()

### Community 58 - "lowlight.ts"
Cohesion: 0.33
Nodes (5): highlight.js@^11.12.0, lowlight@^3.3.0, codeLowlight, highlight.js, lowlight

### Community 59 - "AppStudio.tsx"
Cohesion: 0.15
Nodes (30): AccessSection(), SelectionActionBar(), SelectionActionButton(), FieldLabel(), Input(), SelectContent(), SelectGroup(), SelectItem() (+22 more)

### Community 60 - "App.tsx"
Cohesion: 0.18
Nodes (14): App(), ArtifactPage, CliAuthPage, DashboardPage, OAuthConsentPage, PrivacyPage, Routes(), SignInPage (+6 more)

### Community 61 - "FormStudio.tsx"
Cohesion: 0.12
Nodes (36): ShareModal(), ShareModalProps, AlertTitle(), CardDescription(), CardHeader(), CardTitle(), Checkbox(), Dialog() (+28 more)

### Community 62 - "CommandCenter.tsx"
Cohesion: 0.27
Nodes (14): bindingOf(), CheatSheetList(), CommandCenter(), groupOf(), Item, nameOf(), Palette(), ShortcutRow() (+6 more)

### Community 63 - "DesignSystemStudio.tsx"
Cohesion: 0.15
Nodes (20): CodeEditor(), Impl, Badge(), badgeVariants, ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), Toggle() (+12 more)

### Community 64 - "field.tsx"
Cohesion: 0.18
Nodes (4): Field(), FieldSeparator(), fieldVariants, Label()

### Community 65 - "liveData.ts"
Cohesion: 0.22
Nodes (12): aesKey(), b64(), Cell, cell(), fetchLiveRows(), LIVE_HEADER_RE, LiveDataError, LiveSecret (+4 more)

### Community 66 - "fixtures.rs"
Cohesion: 0.09
Nodes (27): cli_version(), resolve_pokki_id(), default_sigpipe(), ID_COMMANDS, main(), run(), Anchor, cell_ref() (+19 more)

### Community 67 - "DashboardPage.tsx"
Cohesion: 0.11
Nodes (31): DotMeter(), PokkiLogo(), CodeChip(), daysLeft(), timeAgo(), DropdownMenuLabel(), createBillingCheckout(), createBillingPortal() (+23 more)

### Community 68 - "hotkeys.ts"
Cohesion: 0.20
Nodes (10): AppHotkeyId, appHotkeys, ariaKeys(), CODE_CHARS, Custom, definitions, RESERVED_CHORDS, useHotkeyLabel() (+2 more)

### Community 69 - "main.tsx"
Cohesion: 0.22
Nodes (7): react-dom@^19.1.0, @sentry/react@11.24.0, loadCustomHotkeys(), saveCustomHotkeys(), savedHotkeys, react-dom, @sentry/react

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
Cohesion: 0.08
Nodes (43): KeyHint(), uploadAsset(), ClipKind, freshCopies(), Item, POKKI_CLIP_TYPE, readClip(), shiftOrder() (+35 more)

### Community 75 - "guests.test.ts"
Cohesion: 0.38
Nodes (5): call(), GUEST_META, newGuest(), setup(), defaultArtifactData()

### Community 76 - "mock.mjs"
Cohesion: 0.10
Nodes (22): APP_DATA, CHANGED, COMMENTS, DOC_MD, DS_DATA, fixtures(), frame(), FREE (+14 more)

### Community 77 - "analytics.test.ts"
Cohesion: 0.67
Nodes (3): app(), call(), sent

### Community 78 - "Tracking plan"
Cohesion: 0.29
Nodes (6): Browser events (PostHog), Errors and performance (Sentry), Legal basis and rules, Possible later (needs a consent banner first), Server events (PostHog), Tracking plan

### Community 79 - "scenarios.mjs"
Cohesion: 0.11
Nodes (17): IDS, OWNER_ASK, USER, ALL, ANON, BARE, DOWN, FILES (+9 more)

### Community 82 - "react"
Cohesion: 0.15
Nodes (23): AskPanel(), CommentsDrawer(), CommentsDrawerProps, hasAnchor(), Card(), CardContent(), ScrollArea(), ScrollBar() (+15 more)

### Community 85 - "ArtifactNode.tsx"
Cohesion: 0.16
Nodes (18): VersionDrawerProps, getArtifact(), ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS (+10 more)

### Community 88 - "exportDocx.ts"
Cohesion: 0.14
Nodes (14): docx@^9.16.2, @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), RemotePresenceExtension (+6 more)

### Community 89 - "cli-dist.test.ts"
Cohesion: 0.33
Nodes (3): CLI_BUCKET, gets, objects

### Community 92 - "langExtensions"
Cohesion: 0.40
Nodes (5): @codemirror/lang-json@^6.0.2, @emmetio/codemirror6-plugin@^0.4.2, langExtensions(), @codemirror/lang-json, @emmetio/codemirror6-plugin

### Community 94 - "pokki CLI snapshot suite"
Cohesion: 0.40
Nodes (4): Files, Not covered, pokki CLI snapshot suite, What is compared

### Community 95 - "caps.test.ts"
Cohesion: 0.50
Nodes (3): ROOT, seed(), uid()

### Community 96 - "install.sh script"
Cohesion: 0.83
Nodes (3): die(), fetch(), install.sh script

## Knowledge Gaps
- **15 isolated node(s):** `RFC-6901`, `pokki`, `Ask`, `Go`, `Refuse` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 811 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `src/types.ts`, `Pokki`, `worker/index.ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **What connects `RFC-6901`, `pokki`, `Ask` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `design.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07585568917668825 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `web/package.json`, `DocStudio.tsx`, `CodeEditorImpl.tsx`, `languages.ts`, `src/utils.ts`, `ArtifactPage.tsx`, `HomePage.tsx`, `pageRuntime.tsx`, `sheet.tsx`, `CliAuthPage.tsx`, `SheetStudio.tsx`, `Button`, `BoardStudio.tsx`, `context-menu.tsx`, `lib/keyBridge.ts`, `AppStudio.tsx`, `App.tsx`, `FormStudio.tsx`, `CommandCenter.tsx`, `DesignSystemStudio.tsx`, `field.tsx`, `DashboardPage.tsx`, `hotkeys.ts`, `main.tsx`, `CanvasStudio.tsx`, `ArtifactNode.tsx`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.021724643475942957 - nodes in this community are weakly interconnected._
- **Why does `Architecture` connect `Pokki` to `ArtifactDO`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.030388031790556335 - nodes in this community are weakly interconnected._