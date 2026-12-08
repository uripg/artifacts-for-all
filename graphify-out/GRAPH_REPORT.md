# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 140 files · ~113,922 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1340 nodes · 3578 edges · 67 communities (49 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d97044ca`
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
- routes/auth.ts
- ref_vitest
- devDependencies
- Button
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
- @tiptap/pm
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- schema.ts
- agentView.ts
- react
- pokki
- exportDocx.ts
- worker.test.ts
- src/index.ts
- AppStudio.tsx
- diff.ts
- Badge
- worker/index.ts
- web/package.json
- FormStudio.tsx
- BoardStudio.tsx
- routes/api.ts
- App.tsx
- exportPptx.ts
- ShareModal.tsx
- field.tsx
- @polar-sh/better-auth
- access.ts
- progress.tsx
- DiagramStudioProps
- docx
- @fontsource/space-mono@^5.3.1
- react-dom
- react-markdown
- ArtifactView
- remark-gfm
- DiagramNode
- shadcn@^4.24.1
- @tiptap/extension-image
- @tiptap/extension-task-item
- @tiptap/starter-kit
- @univerjs/preset-sheets-core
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
9. `DashboardStudio()` - 37 edges
10. `ArtifactDO` - 34 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `DiagramStudioProps` --references--> `PeerPresence`  [EXTRACTED]
  apps/web/src/studios/diagram/DiagramStudio.tsx → packages/shared/src/types.ts
- `AuthContext` --references--> `UserProfile`  [EXTRACTED]
  apps/web/worker/lib/auth.ts → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (67 total, 18 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.16
Nodes (15): AuthContext, getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance, createBetterAuth() (+7 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (114): RFC-6901, AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNode (+106 more)

### Community 2 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, better-auth@^1.7.29, class-variance-authority@^0.7.1, cn@^0.5.2, exceljs@^4.4.0, @fontsource-variable/doto@^5.3.1, @fontsource-variable/space-grotesk@^5.3.1, lucide-react@^0.487.0 (+17 more)

### Community 3 - "lib/api.ts"
Cohesion: 0.11
Nodes (16): AccessSection(), Switch(), accessFetch(), addGrant(), authHeaders(), clearFormResponses(), createCanvasSubArtifact(), getAccess() (+8 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.12
Nodes (14): ArtifactDO, sha256Hex(), Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki (+6 more)

### Community 6 - "cli.ts"
Cohesion: 0.07
Nodes (43): apiJson(), apiText(), authWriteHeaders(), baseVersion(), Comment, commentLine(), emit(), formatBytes() (+35 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.12
Nodes (17): @tiptap/react@^3.35.2, TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent() (+9 more)

### Community 8 - "routes/auth.ts"
Cohesion: 0.11
Nodes (15): hono@^4.7.4, createCliToken(), decodeBase64Bytes(), randomHumanCode(), randomToken(), verifyStandardWebhookSignature(), Ctx, RATE_LIMIT_PERIOD_SEC (+7 more)

### Community 9 - "ref_vitest"
Cohesion: 0.05
Nodes (13): render, store, GRANTS, USERS, Msg, Conflict, board, Board (+5 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "Button"
Cohesion: 0.12
Nodes (22): ContextMenu(), ContextMenuEntry, ContextMenuProps, SelectionActionBarProps, SelectionActionButtonProps, FieldSeparator(), Separator(), uploadAsset() (+14 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "Button"
Cohesion: 0.11
Nodes (18): Button(), buttonVariants, SheetContent(), SheetOverlay(), CodeNodeData, hashString(), HtmlNode(), HtmlNodeData (+10 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "ArtifactDO.ts"
Cohesion: 0.05
Nodes (3): PEER_COLORS, pickColor(), WsAttachment

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.13
Nodes (24): formatAnchorLabel(), formatTimecodeShort(), ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), tokens, setEditSecretForArtifact() (+16 more)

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
Cohesion: 0.10
Nodes (20): KindInfo, RecentArtifactItem, AgentViewInput, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE, ArtifactComment (+12 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.11
Nodes (37): DotIcon(), DotMeter(), PokkiLogo(), daysLeft(), formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED (+29 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.14
Nodes (21): DotIconKind, P, PATTERNS, PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip() (+13 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.22
Nodes (8): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup, Small edits (cheapest)

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 32 - "agentView.ts"
Cohesion: 0.08
Nodes (38): agentViewHeader(), agentViewSection(), anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS (+30 more)

### Community 33 - "react"
Cohesion: 0.14
Nodes (8): DialogOverlay(), ToggleGroupContext, Toggle(), toggleVariants, class-variance-authority, cn, react, @ui-sdk/react

### Community 35 - "exportDocx.ts"
Cohesion: 0.70
Nodes (4): convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns()

### Community 36 - "worker.test.ts"
Cohesion: 0.15
Nodes (15): ASKER_ROLE_HEADER, decodeVerifiedUser(), encodeVerifiedUser(), resolveCommentIdentity(), VERIFIED_USER_HEADER, VerifiedUser, hmacSha256Base64(), KV_MAX_KEY_LENGTH (+7 more)

### Community 37 - "src/index.ts"
Cohesion: 0.09
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 38 - "AppStudio.tsx"
Cohesion: 0.16
Nodes (35): SelectionActionBar(), SelectionActionButton(), Dialog(), DialogContent(), DialogFooter(), DialogHeader(), DialogTitle(), FieldLabel() (+27 more)

### Community 39 - "diff.ts"
Cohesion: 0.60
Nodes (4): renderAgentBody(), describeChanges(), lineDiff(), parseArtifactData()

### Community 40 - "Badge"
Cohesion: 0.13
Nodes (24): AskPanel(), AskPanelProps, CommentsDrawer(), CommentsDrawerProps, hasAnchor(), Badge(), badgeVariants, Card() (+16 more)

### Community 41 - "worker/index.ts"
Cohesion: 0.13
Nodes (18): app, agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS, isLocalHost() (+10 more)

### Community 42 - "web/package.json"
Cohesion: 0.11
Nodes (17): @afa/shared@workspace:*, pptxgenjs@^4.0.1, @tiptap/extension-table@^3.35.2, @tiptap/extension-task-list@^3.35.2, @ui-sdk/core@0.1.0-beta.24, @univerjs/presets@^1.6.3, @afa/shared, license (+9 more)

### Community 43 - "FormStudio.tsx"
Cohesion: 0.17
Nodes (20): CardDescription(), CardHeader(), CardTitle(), Checkbox(), Table(), TableBody(), TableCell(), TableHead() (+12 more)

### Community 44 - "BoardStudio.tsx"
Cohesion: 0.12
Nodes (16): AssigneeAvatar(), AVATAR_TONES, BoardStudioProps, COLUMN_THEMES, ColumnKind, ColumnStatusGlyph(), ColumnTheme, DOT_PALETTE (+8 more)

### Community 45 - "routes/api.ts"
Cohesion: 0.07
Nodes (24): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), isPokkiOwner(), accessGate() (+16 more)

### Community 46 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 47 - "exportPptx.ts"
Cohesion: 0.60
Nodes (4): exportSlidesToPptxBlob(), fetchAssetAsDataUri(), themeColors(), SlidesData

### Community 48 - "ShareModal.tsx"
Cohesion: 0.29
Nodes (10): ShareModal(), ShareModalProps, Alert(), AlertDescription(), AlertTitle(), alertVariants, DialogDescription(), createArtifact() (+2 more)

### Community 49 - "field.tsx"
Cohesion: 0.20
Nodes (3): Field(), fieldVariants, Label()

### Community 51 - "access.ts"
Cohesion: 0.21
Nodes (11): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+3 more)

### Community 52 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 53 - "DiagramStudioProps"
Cohesion: 0.67
Nodes (3): DiagramStudioProps, CommentAnchor, DiagramData

## Knowledge Gaps
- **1 isolated node(s):** `RFC-6901`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 516 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `dependencies`, `lib/api.ts`, `SlidesStudio.tsx`, `Button`, `Button`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `src/index.ts`, `AppStudio.tsx`, `Badge`, `web/package.json`, `FormStudio.tsx`, `BoardStudio.tsx`, `App.tsx`, `ShareModal.tsx`, `field.tsx`, `progress.tsx`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **What connects `RFC-6901` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.017241379310344827 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `ArtifactDO.ts`, `routes/auth.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Button` to `react`, `dependencies`, `lib/api.ts`, `src/index.ts`, `AppStudio.tsx`, `SlidesStudio.tsx`, `Badge`, `web/package.json`, `Button`, `BoardStudio.tsx`, `FormStudio.tsx`, `ShareModal.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `lib/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10967741935483871 - nodes in this community are weakly interconnected._