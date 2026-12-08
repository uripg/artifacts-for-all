# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 149 files · ~119,805 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1392 nodes · 3681 edges · 73 communities (50 shown, 23 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `632ab4c2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/index.ts
- src/types.ts
- dependencies
- lib/api.ts
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- web/package.json
- agent-view-cache.test.ts
- devDependencies
- @polar-sh/better-auth
- components.json
- Button
- shared/package.json
- cli/package.json
- ArtifactDO.ts
- ArtifactPage.tsx
- package.json
- src/utils.ts
- ArtifactNode.tsx
- shared.test.ts
- DashboardPage.tsx
- CliAuthPage.tsx
- allowBuilds
- address.ts
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- ref_vitest
- agentView.ts
- pokki
- exportDocx.ts
- worker.test.ts
- src/index.ts
- ReviewStudio.tsx
- renderAgentBody
- VersionDrawer.tsx
- worker/index.ts
- search-api.test.ts
- FormStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- AppStudio.tsx
- exportPptx.ts
- outline.test.ts
- DiagramStudio.tsx
- Pokki
- og.ts
- progress.tsx
- drizzle-orm
- HomePage.tsx
- App.tsx
- RemotePresenceExtension.ts
- do-ops.test.ts
- doHarness.ts
- DiagramNode
- shadcn@^4.24.1
- asks-api.test.ts
- agentView.test.ts
- do-base-version.test.ts
- @univerjs/preset-sheets-core
- @fontsource-variable/doto@^5.3.1
- @polar-sh/sdk
- @tiptap/extension-image
- @tiptap/extension-task-item
- @tiptap/extension-task-list
- zod@^3.25.0

## God Nodes (most connected - your core abstractions)
1. `Button()` - 74 edges
2. `react` - 57 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 46 edges
5. `FormStudio()` - 42 edges
6. `ArtifactPage()` - 40 edges
7. `Badge()` - 40 edges
8. `lucide-react` - 38 edges
9. `ArtifactDO` - 37 edges
10. `DashboardStudio()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `DiagramStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/diagram/DiagramStudio.tsx → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `AuthContext` --references--> `UserProfile`  [EXTRACTED]
  apps/web/worker/lib/auth.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (73 total, 23 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.11
Nodes (23): account, authSchema, session, user, verification, AuthContext, createCliToken(), mapUserRow() (+15 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (114): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+106 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, better-auth@^1.7.29, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, hono@^4.7.4, lucide-react@^0.487.0, pptxgenjs@^4.0.1 (+20 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.09
Nodes (15): accessFetch(), addGrant(), authHeaders(), clearFormResponses(), createArtifact(), createCanvasSubArtifact(), getAccess(), getArtifact() (+7 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.20
Nodes (3): ArtifactDO, sha256Hex(), timingSafeEqualHex()

### Community 6 - "cli.ts"
Cohesion: 0.07
Nodes (46): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+38 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.13
Nodes (14): TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+6 more)

### Community 8 - "web/package.json"
Cohesion: 0.10
Nodes (19): @afa/shared@workspace:*, @fontsource/space-mono@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, react-dom@^19.1.0, remark-gfm@^4.0.1, @tiptap/extension-table@^3.35.2, yjs@^13.6.24, @afa/shared (+11 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "Button"
Cohesion: 0.09
Nodes (33): Button(), buttonVariants, SheetContent(), SheetOverlay(), Textarea(), tokens, withRenderToken(), CanvasInner() (+25 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.04
Nodes (9): PEER_COLORS, pickColor(), WsAttachment, ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+1 more)

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.16
Nodes (21): ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage(), ArtifactPageProps (+13 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "src/utils.ts"
Cohesion: 0.17
Nodes (18): EditOp, applyEditOps(), applyOne(), applyTextPatch(), arrayIndex(), buildArtifactUrls(), COLLECTION_ADDRESS, Container (+10 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.10
Nodes (17): ARTIFACT_TYPE_CATALOG, ARTIFACT_TYPE_MAP, ArtifactNode(), ArtifactNodeData, ArtifactTypeMeta, COLS, renderAppPreview(), renderBoardPreview() (+9 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.12
Nodes (17): KindInfo, RecentArtifactItem, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactType, ArtifactTypeSchema (+9 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.14
Nodes (24): DotMeter(), PokkiLogo(), daysLeft(), timeAgo(), useCopy(), DropdownMenuLabel(), DropdownMenuSeparator(), createBillingCheckout() (+16 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (20): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), ThemeToggle(), Alert(), AlertDescription() (+12 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "address.ts"
Cohesion: 0.47
Nodes (4): formatAddress(), parseAddress(), PokkiAddress, resolvePrefix()

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 32 - "agentView.ts"
Cohesion: 0.07
Nodes (39): DiagramStudioProps, AgentViewInput, agentViewSection(), anchorAddress(), blockEnd(), csv(), EDIT_HINTS, fence() (+31 more)

### Community 35 - "exportDocx.ts"
Cohesion: 0.43
Nodes (6): docx@^9.16.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx

### Community 36 - "worker.test.ts"
Cohesion: 0.13
Nodes (21): AccessRole, authCache, GrantRole, normalizeEmail(), PokkiAccess, RANK, renderSig(), signRenderToken() (+13 more)

### Community 37 - "src/index.ts"
Cohesion: 0.09
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "ReviewStudio.tsx"
Cohesion: 0.18
Nodes (19): AccessSection(), Input(), SelectContent(), SelectGroup(), SelectItem(), SelectTrigger(), SelectValue(), Switch() (+11 more)

### Community 39 - "renderAgentBody"
Cohesion: 0.20
Nodes (12): agentViewHeader(), anchorLabel(), cardSummary(), commentLines(), deriveSummary(), flat(), oneLine(), renderAgentBody() (+4 more)

### Community 40 - "VersionDrawer.tsx"
Cohesion: 0.43
Nodes (6): VersionDrawer(), VersionDrawerProps, listVersions(), restoreVersion(), ArtifactView, VersionSummary

### Community 41 - "worker/index.ts"
Cohesion: 0.13
Nodes (21): app, NO_UPGRADE_HEADER, getUserUsage(), isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC (+13 more)

### Community 42 - "search-api.test.ts"
Cohesion: 0.14
Nodes (8): DELETED, FOREIGN, GATED, GRANDCHILD, GRANTED, OPEN, ROOT, USERS

### Community 43 - "FormStudio.tsx"
Cohesion: 0.10
Nodes (35): AskPanel(), AskPanelProps, CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Card() (+27 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.09
Nodes (22): Field(), FieldLabel(), FieldSeparator(), fieldVariants, Label(), AssigneeAvatar(), AVATAR_TONES, BoardStudio() (+14 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.07
Nodes (29): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate() (+21 more)

### Community 46 - "AppStudio.tsx"
Cohesion: 0.14
Nodes (19): ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, Separator() (+11 more)

### Community 47 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 48 - "outline.test.ts"
Cohesion: 0.38
Nodes (4): ROOT, seedOwner(), tree(), uid()

### Community 49 - "DiagramStudio.tsx"
Cohesion: 0.18
Nodes (23): ShareModal(), ShareModalProps, AlertTitle(), Badge(), badgeVariants, Dialog(), DialogContent(), DialogDescription() (+15 more)

### Community 50 - "Pokki"
Cohesion: 0.14
Nodes (12): Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki, Types, Listening for asks (+4 more)

### Community 51 - "og.ts"
Cohesion: 0.38
Nodes (6): agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 54 - "HomePage.tsx"
Cohesion: 0.14
Nodes (17): DotIcon(), DotIconKind, P, PATTERNS, formatBytesShort(), initials(), INK_CARD, INK_CHIP (+9 more)

### Community 55 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 56 - "RemotePresenceExtension.ts"
Cohesion: 0.25
Nodes (7): @tiptap/pm@^3.35.2, @tiptap/react@^3.35.2, RemotePresenceExtension, remotePresenceKey, PeerPresence, @tiptap/pm, @tiptap/react

### Community 59 - "doHarness.ts"
Cohesion: 0.17
Nodes (4): ALL_MIGRATIONS, fakeSql(), makeDO(), WRITE_TOKEN

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 541 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `worker/index.ts`, `Pokki`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `dependencies`, `SlidesStudio.tsx`, `web/package.json`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `popover.tsx`, `src/index.ts`, `ReviewStudio.tsx`, `VersionDrawer.tsx`, `FormStudio.tsx`, `BoardStudio.tsx`, `AppStudio.tsx`, `DiagramStudio.tsx`, `progress.tsx`, `HomePage.tsx`, `App.tsx`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017241379310344827 - nodes in this community are weakly interconnected._
- **Why does `hono` connect `worker/index.ts` to `web/package.json`, `dependencies`, `routes/api.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._