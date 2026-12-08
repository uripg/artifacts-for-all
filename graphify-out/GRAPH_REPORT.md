# Graph Report - artifacts-for-all  (2026-12-08)

## Corpus Check
- 127 files · ~100,972 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .jsonc 1)

## Summary
- 1216 nodes · 3321 edges · 58 communities (44 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9052a121`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ShareModal.tsx
- src/types.ts
- dependencies
- src/index.ts
- compilerOptions
- ArtifactDO
- cli.ts
- SlidesStudio.tsx
- web/package.json
- betterAuth.ts
- devDependencies
- SlidesStudio.tsx
- components.json
- FormStudio.tsx
- shared/package.json
- cli/package.json
- routes/api.ts
- context-menu.tsx
- ArtifactPage.tsx
- package.json
- worker/index.ts
- ArtifactNode.tsx
- shared.test.ts
- DashboardPage.tsx
- CliAuthPage.tsx
- allowBuilds
- AppStudio.tsx
- scripts
- Pokki CLI (`pokki`) — Agent & Terminal Guide
- web/tsconfig.json
- artifacts.md
- CanvasStudio.tsx
- agentView.ts
- og.ts
- pokki
- BoardStudio.tsx
- worker.test.ts
- progress.tsx
- ReviewStudio.tsx
- ArtifactType
- worker/index.ts
- HomePage.tsx
- App.tsx
- @fontsource/space-mono@^5.3.1
- @fontsource-variable/space-grotesk@^5.3.1
- @polar-sh/better-auth
- ref_vitest
- exportDocx.ts
- schema.ts
- @polar-sh/sdk
- dots.tsx
- react-dom
- shadcn@^4.24.1
- @tiptap/extension-image
- @tiptap/extension-table
- tw-animate-css@^1.4.0
- @univerjs/presets
- DiagramNode

## God Nodes (most connected - your core abstractions)
1. `Button()` - 72 edges
2. `react` - 56 edges
3. `cn` - 51 edges
4. `DashboardPage()` - 46 edges
5. `FormStudio()` - 42 edges
6. `ArtifactPage()` - 38 edges
7. `Badge()` - 38 edges
8. `DashboardStudio()` - 37 edges
9. `lucide-react` - 37 edges
10. `BoardStudio()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Architecture` --references--> `ArtifactDO`  [INFERRED]
  README.md → apps/web/worker/do/ArtifactDO.ts
- `TopBarProps` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/components/TopBar.tsx → packages/shared/src/types.ts
- `KindInfo` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/kinds.ts → packages/shared/src/types.ts
- `RecentArtifactItem` --references--> `ArtifactType`  [EXTRACTED]
  apps/web/src/lib/storage.ts → packages/shared/src/types.ts
- `VersionDrawerProps` --references--> `ArtifactView`  [EXTRACTED]
  apps/web/src/components/VersionDrawer.tsx → packages/shared/src/types.ts

## Import Cycles
- None detected.

## Communities (58 total, 14 thin omitted)

### Community 0 - "ShareModal.tsx"
Cohesion: 0.30
Nodes (11): ShareModal(), ShareModalProps, AlertTitle(), Dialog(), DialogContent(), DialogDescription(), DialogHeader(), DialogOverlay() (+3 more)

### Community 1 - "src/types.ts"
Cohesion: 0.02
Nodes (97): AppDataSchema, AppFile, AppFileSchema, AppPreset, AppPresetSchema, AppUpsertFileRequestSchema, ArtifactCanvasNodeSchema, ArtifactDataSchema (+89 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, @afa/shared@workspace:*, better-auth@^1.7.29, class-variance-authority@^0.7.1, cn@^0.5.2, hono@^4.7.4, lucide-react@^0.487.0, pptxgenjs@^4.0.1 (+20 more)

### Community 3 - "src/index.ts"
Cohesion: 0.09
Nodes (35): escapeCsvField(), exportSheetToCsvString(), exportSheetToXlsxBlob(), importSpreadsheetFile(), normalizeHexArgb(), parseCsvRows(), applyWorkbookMode(), computeRangeViewportRect() (+27 more)

### Community 4 - "compilerOptions"
Cohesion: 0.04
Nodes (42): compilerOptions, baseUrl, composite, jsx, lib, noEmit, paths, tsBuildInfoFile (+34 more)

### Community 5 - "ArtifactDO"
Cohesion: 0.13
Nodes (13): ArtifactDO, sha256Hex(), Access model, Architecture, For agents: the CLI, License, Local development and self-hosting, Pokki (+5 more)

### Community 6 - "cli.ts"
Cohesion: 0.14
Nodes (19): apiJson(), apiText(), authWriteHeaders(), formatBytes(), getConfigPath(), guessMimeType(), loadConfig(), main() (+11 more)

### Community 7 - "SlidesStudio.tsx"
Cohesion: 0.13
Nodes (21): TopBar(), TopBarProps, Avatar(), AvatarFallback(), AvatarGroup(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup() (+13 more)

### Community 8 - "web/package.json"
Cohesion: 0.10
Nodes (19): exceljs@^4.4.0, @fontsource-variable/doto@^5.3.1, remark-gfm@^4.0.1, @tiptap/extension-task-item@^3.35.2, @tiptap/extension-task-list@^3.35.2, @tiptap/pm@^3.35.2, @tiptap/starter-kit@^3.35.2, license (+11 more)

### Community 9 - "betterAuth.ts"
Cohesion: 0.19
Nodes (17): AuthContext, createCliToken(), getUserUsage(), mapUserRow(), resolveAuthUser(), UserRow, applyPolarPlanUpdate(), BetterAuthInstance (+9 more)

### Community 10 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @cloudflare/vite-plugin@^1.0.5, @cloudflare/workers-types@^4.20250410.0, tailwindcss@^4.1.3, @tailwindcss/vite@^4.1.3, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.2 (+15 more)

### Community 11 - "SlidesStudio.tsx"
Cohesion: 0.13
Nodes (18): ContextMenuEntry, ContextMenuProps, SelectionActionBar(), SelectionActionBarProps, SelectionActionButton(), SelectionActionButtonProps, Badge(), badgeVariants (+10 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "FormStudio.tsx"
Cohesion: 0.16
Nodes (22): ContextMenu(), CardDescription(), CardHeader(), CardTitle(), DialogFooter(), Table(), TableBody(), TableCell() (+14 more)

### Community 14 - "shared/package.json"
Cohesion: 0.11
Nodes (20): dependencies, zod@^3.24.2, devDependencies, typescript@^5.8.2, vitest@^3.1.1, exports, typescript, vitest (+12 more)

### Community 15 - "cli/package.json"
Cohesion: 0.09
Nodes (24): bin, pokki, description, devDependencies, @afa/shared@workspace:*, esbuild@0.25.12, @types/node@^22.13.10, typescript@^5.8.2 (+16 more)

### Community 16 - "routes/api.ts"
Cohesion: 0.04
Nodes (14): PEER_COLORS, pickColor(), WsAttachment, decodeVerifiedUser(), encodeVerifiedUser(), isPokkiOwner(), resolveCommentIdentity(), VERIFIED_USER_HEADER (+6 more)

### Community 18 - "ArtifactPage.tsx"
Cohesion: 0.11
Nodes (29): ExportOption, listFormResponses(), updateArtifact(), setRenderToken(), setEditSecretForArtifact(), AppStudio, ArtifactPage(), ArtifactPageProps (+21 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, typescript@^5.8.2, typescript, license, name, private, scripts, build (+6 more)

### Community 20 - "worker/index.ts"
Cohesion: 0.17
Nodes (17): app, isLocalHost(), resolveAppOrigin(), resolveSandboxOrigin(), Ctx, RATE_LIMIT_PERIOD_SEC, rateLimit(), tooManyRequests() (+9 more)

### Community 21 - "ArtifactNode.tsx"
Cohesion: 0.05
Nodes (38): VersionDrawer(), VersionDrawerProps, authHeaders(), AuthMeResponse, createArtifact(), createCanvasSubArtifact(), getArtifact(), getCanvasSubSecrets() (+30 more)

### Community 22 - "shared.test.ts"
Cohesion: 0.13
Nodes (14): ArtifactTypeSchema, CanvasCreateSubArtifactRequestSchema, CanvasDataSchema, CanvasNodeSchema, CommentAnchorSchema, DashboardWidgetSchema, defaultArtifactData(), PlanTierSchema (+6 more)

### Community 23 - "DashboardPage.tsx"
Cohesion: 0.14
Nodes (21): DotMeter(), PokkiLogo(), daysLeft(), timeAgo(), useCopy(), DropdownMenuLabel(), createBillingCheckout(), createBillingPortal() (+13 more)

### Community 24 - "CliAuthPage.tsx"
Cohesion: 0.16
Nodes (20): PokkiWordmark(), Provider, ProviderButtons(), PROVIDERS, CodeChip(), initials(), ThemeToggle(), Alert() (+12 more)

### Community 25 - "allowBuilds"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, protobufjs, @tailwindcss/oxide, workerd, minimumReleaseAgeExclude, packages

### Community 26 - "AppStudio.tsx"
Cohesion: 0.16
Nodes (24): AccessSection(), Input(), SelectContent(), SelectGroup(), SelectItem(), SelectTrigger(), SelectValue(), Switch() (+16 more)

### Community 27 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, dev, test, typecheck

### Community 28 - "Pokki CLI (`pokki`) — Agent & Terminal Guide"
Cohesion: 0.25
Nodes (7): Design System (built-in type), Page Runtime for `app` Pokkis (`pokki.use`), Plan Rules, Pokki CLI (`pokki`) — Agent & Terminal Guide, Quick Reference, Reading a pokki, Setup

### Community 29 - "web/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 31 - "CanvasStudio.tsx"
Cohesion: 0.12
Nodes (28): Button(), buttonVariants, Textarea(), resolveClientSandboxOrigin(), tokens, withRenderToken(), CanvasInner(), CanvasStudio() (+20 more)

### Community 32 - "agentView.ts"
Cohesion: 0.07
Nodes (40): agentViewHeader(), AgentViewInput, anchorAddress(), anchorLabel(), blockEnd(), commentLines(), csv(), EDIT_HINTS (+32 more)

### Community 33 - "og.ts"
Cohesion: 0.28
Nodes (6): agentViewLinks(), buildOgTags(), escapeAttr(), OgMeta, pokkiOgMeta(), TYPE_LABELS

### Community 35 - "BoardStudio.tsx"
Cohesion: 0.09
Nodes (23): Checkbox(), Field(), FieldLabel(), FieldSeparator(), fieldVariants, Label(), AssigneeAvatar(), AVATAR_TONES (+15 more)

### Community 36 - "worker.test.ts"
Cohesion: 0.12
Nodes (23): AccessRole, authCache, GrantRole, NO_UPGRADE_HEADER, normalizeEmail(), PokkiAccess, RANK, renderSig() (+15 more)

### Community 37 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 38 - "ReviewStudio.tsx"
Cohesion: 0.12
Nodes (24): CommentsDrawer(), CommentsDrawerProps, formatAnchorLabel(), formatTimecodeShort(), hasAnchor(), Card(), CardContent(), ScrollArea() (+16 more)

### Community 39 - "ArtifactType"
Cohesion: 0.22
Nodes (9): KIND_MAP, KindInfo, KINDS, RecentArtifactItem, BUILTIN_TEMPLATES, PokkiTemplate, TEMPLATE_MAX_BYTES, TEMPLATE_NAME_RE (+1 more)

### Community 40 - "worker/index.ts"
Cohesion: 0.18
Nodes (18): handleWs(), isGrantRole(), requiredLevel(), resolveAccess(), resolveAuthUserCached(), roleAllows(), accessGate(), createCanvasSubArtifact() (+10 more)

### Community 41 - "HomePage.tsx"
Cohesion: 0.20
Nodes (12): formatBytesShort(), INK_CARD, INK_CHIP, INK_MUTED, SectionHead(), BillingToggle(), HeroBadge(), HomePage() (+4 more)

### Community 42 - "App.tsx"
Cohesion: 0.26
Nodes (5): App(), getRecentArtifacts(), getStoredTheme(), setStoredTheme(), upsertRecentArtifact()

### Community 46 - "ref_vitest"
Cohesion: 0.11
Nodes (4): render, store, fixtures, tiptap

### Community 47 - "exportDocx.ts"
Cohesion: 0.31
Nodes (8): docx@^9.16.2, @tiptap/react@^3.35.2, convertBlocks(), exportDocToDocxBlob(), headingLevelFor(), inlineRuns(), docx, @tiptap/react

### Community 48 - "schema.ts"
Cohesion: 0.25
Nodes (7): drizzle-orm@^0.45.4, account, authSchema, session, user, verification, drizzle-orm

### Community 50 - "dots.tsx"
Cohesion: 0.33
Nodes (4): DotIcon(), DotIconKind, P, PATTERNS

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `ReviewStudio.tsx` to `ShareModal.tsx`, `dependencies`, `BoardStudio.tsx`, `src/index.ts`, `progress.tsx`, `SlidesStudio.tsx`, `web/package.json`, `HomePage.tsx`, `App.tsx`, `SlidesStudio.tsx`, `FormStudio.tsx`, `context-menu.tsx`, `ArtifactPage.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `AppStudio.tsx`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `src/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.020202020202020204 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `ReviewStudio.tsx` to `ShareModal.tsx`, `dependencies`, `BoardStudio.tsx`, `progress.tsx`, `SlidesStudio.tsx`, `web/package.json`, `HomePage.tsx`, `SlidesStudio.tsx`, `FormStudio.tsx`, `context-menu.tsx`, `dots.tsx`, `ArtifactNode.tsx`, `DashboardPage.tsx`, `CliAuthPage.tsx`, `AppStudio.tsx`, `CanvasStudio.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `ArtifactDO` connect `ArtifactDO` to `routes/api.ts`, `worker/index.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08780487804878048 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._