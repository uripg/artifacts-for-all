import { z } from 'zod';
import type { PlanLimits } from './plans.js';

export const ArtifactTypeSchema = z.enum([
  'canvas',
  'doc',
  'sheet',
  'slides',
  'app',
  'dashboard',
  'review',
  'board',
  'form',
  'design-system',
]);
export type ArtifactType = z.infer<typeof ArtifactTypeSchema>;

export const CanvasPageSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  background: z.string().optional(),
});
export type CanvasPage = z.infer<typeof CanvasPageSchema>;

const BaseNodeFields = {
  id: z.string().min(1),
  title: z.string().optional(),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  pageId: z.string().optional(),
};

export const HtmlViewportSchema = z.enum(['desktop', 'tablet', 'mobile', 'custom']);
export type HtmlViewport = z.infer<typeof HtmlViewportSchema>;

export const HtmlCanvasNodeSchema = z.object({
  ...BaseNodeFields,
  kind: z.literal('html'),
  title: z.string().min(1),
  html: z.string(),
  viewport: HtmlViewportSchema.optional(),
});

export const ImageCanvasNodeSchema = z.object({
  ...BaseNodeFields,
  kind: z.literal('image'),
  assetId: z.string().regex(/^[a-zA-Z0-9_-]+$/),
  alt: z.string().optional(),
  caption: z.string().optional(),
});

export const VideoCanvasNodeSchema = z.object({
  ...BaseNodeFields,
  kind: z.literal('video'),
  // Audio files play in the video node too.
  assetId: z.string().regex(/^[a-zA-Z0-9_-]+$/),
  posterAssetId: z.string().regex(/^[a-zA-Z0-9_-]+$/).optional(),
  autoplay: z.boolean().optional(),
  loop: z.boolean().optional(),
  muted: z.boolean().optional(),
});

export const MarkdownCanvasNodeSchema = z.object({
  ...BaseNodeFields,
  kind: z.literal('markdown'),
  content: z.string(),
  color: z.string().optional(),
});

export const CodeCanvasNodeSchema = z.object({
  ...BaseNodeFields,
  kind: z.literal('code'),
  language: z.string().default('text'),
  code: z.string(),
});

// A diagram box: services, databases, queues and so on, joined by edges.
export const ShapeKindSchema = z.enum(['service', 'database', 'queue', 'client', 'worker', 'group', 'note', 'decision']);
export type ShapeKind = z.infer<typeof ShapeKindSchema>;
export const ShapeCanvasNodeSchema = z.object({
  ...BaseNodeFields,
  kind: z.literal('shape'),
  label: z.string().min(1),
  subtitle: z.string().optional(),
  shape: ShapeKindSchema.default('service'),
  color: z.string().optional(),
  badge: z.string().optional(),
  fields: z.array(z.string()).optional(),
});

export const ArtifactCanvasNodeSchema = z.object({
  ...BaseNodeFields,
  kind: z.literal('artifact'),
  artifactId: z.string().uuid(),
  artifactType: ArtifactTypeSchema,
  title: z.string().min(1),
  subtitle: z.string().optional(),
});

export const CanvasNodeSchema = z.discriminatedUnion('kind', [
  HtmlCanvasNodeSchema,
  ImageCanvasNodeSchema,
  VideoCanvasNodeSchema,
  MarkdownCanvasNodeSchema,
  CodeCanvasNodeSchema,
  ShapeCanvasNodeSchema,
  ArtifactCanvasNodeSchema,
]);
export type CanvasNode = z.infer<typeof CanvasNodeSchema>;
export type HtmlCanvasNode = z.infer<typeof HtmlCanvasNodeSchema>;
export type ImageCanvasNode = z.infer<typeof ImageCanvasNodeSchema>;
export type VideoCanvasNode = z.infer<typeof VideoCanvasNodeSchema>;
export type MarkdownCanvasNode = z.infer<typeof MarkdownCanvasNodeSchema>;
export type CodeCanvasNode = z.infer<typeof CodeCanvasNodeSchema>;
export type ShapeCanvasNode = z.infer<typeof ShapeCanvasNodeSchema>;
export type ArtifactCanvasNode = z.infer<typeof ArtifactCanvasNodeSchema>;

export const CanvasEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  label: z.string().optional(),
  animated: z.boolean().optional(),
  dashed: z.boolean().optional(),
});
export type CanvasEdge = z.infer<typeof CanvasEdgeSchema>;

export const CanvasDataSchema = z.object({
  pages: z.array(CanvasPageSchema).default([]),
  nodes: z.array(CanvasNodeSchema).default([]),
  edges: z.array(CanvasEdgeSchema).default([]),
  viewport: z
    .object({
      x: z.number(),
      y: z.number(),
      zoom: z.number().positive(),
    })
    .optional(),
});
export type CanvasData = z.infer<typeof CanvasDataSchema>;

export const DocDataSchema = z.object({
  markdown: z.string().default(''),
  json: z.record(z.unknown()).optional(),
});
export type DocData = z.infer<typeof DocDataSchema>;

export const SheetCellStyleSchema = z
  .object({
    bold: z.boolean().optional(),
    italic: z.boolean().optional(),
    bg: z.string().optional(),
    color: z.string().optional(),
    numFmt: z.string().optional(),
    align: z.enum(['left', 'center', 'right']).optional(),
  })
  .passthrough();
export type SheetCellStyle = z.infer<typeof SheetCellStyleSchema>;

export const SheetCellSchema = z.object({
  v: z.union([z.string(), z.number(), z.boolean()]).optional(),
  f: z.string().optional(),
  s: SheetCellStyleSchema.optional(),
});
export type SheetCell = z.infer<typeof SheetCellSchema>;

export const SheetTabSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  cells: z.record(SheetCellSchema).default({}),
  columnWidths: z.record(z.number().positive()).optional(),
});
export type SheetTab = z.infer<typeof SheetTabSchema>;

export const SheetDataSchema = z.object({
  sheets: z.array(SheetTabSchema).default([]),
});
export type SheetData = z.infer<typeof SheetDataSchema>;

export const SlidesThemeSchema = z.enum(['dark', 'light', 'indigo', 'emerald', 'warm']);
export type SlidesTheme = z.infer<typeof SlidesThemeSchema>;

const BaseSlideElementFields = {
  id: z.string().min(1),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  w: z.number().positive().max(100),
  h: z.number().positive().max(100),
};

export const SlideElementSchema = z.discriminatedUnion('kind', [
  z.object({
    ...BaseSlideElementFields,
    kind: z.literal('text'),
    text: z.string(),
    fontSize: z.number().positive().optional(),
    bold: z.boolean().optional(),
    color: z.string().optional(),
    align: z.enum(['left', 'center', 'right']).optional(),
  }),
  z.object({
    ...BaseSlideElementFields,
    kind: z.literal('bullets'),
    items: z.array(z.string()),
    fontSize: z.number().positive().optional(),
    color: z.string().optional(),
  }),
  z.object({
    ...BaseSlideElementFields,
    kind: z.literal('image'),
    assetId: z.string().regex(/^[a-zA-Z0-9_-]+$/),
    alt: z.string().optional(),
  }),
  z.object({
    ...BaseSlideElementFields,
    kind: z.literal('video'),
    assetId: z.string().regex(/^[a-zA-Z0-9_-]+$/),
    autoplay: z.boolean().optional(),
    loop: z.boolean().optional(),
    muted: z.boolean().optional(),
  }),
  z.object({
    ...BaseSlideElementFields,
    kind: z.literal('code'),
    language: z.string().default('typescript'),
    code: z.string(),
  }),
  z.object({
    ...BaseSlideElementFields,
    kind: z.literal('table'),
    headers: z.array(z.string()),
    rows: z.array(z.array(z.string())),
  }),
  z.object({
    ...BaseSlideElementFields,
    kind: z.literal('shape'),
    shape: z.enum(['rect', 'rounded', 'pill']).default('rounded'),
    fill: z.string().optional(),
    stroke: z.string().optional(),
    text: z.string().optional(),
  }),
]);
export type SlideElement = z.infer<typeof SlideElementSchema>;

export const SlideItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  layout: z.string().optional(),
  background: z.string().optional(),
  notes: z.string().optional(),
  elements: z.array(SlideElementSchema).default([]),
  html: z.string().optional(),
});
export type SlideItem = z.infer<typeof SlideItemSchema>;

export const SlidesDataSchema = z.object({
  theme: z.union([SlidesThemeSchema, z.string()]).optional(),
  slides: z.array(SlideItemSchema).default([]),
});
export type SlidesData = z.infer<typeof SlidesDataSchema>;

// --- Tier 1: Interactive Prototype / Mini-App Studio (`app`) ---

export const AppFileSchema = z.object({
  path: z.string().min(1),
  language: z.enum(['html', 'css', 'js', 'json', 'md']).default('html'),
  content: z.string(),
});
export type AppFile = z.infer<typeof AppFileSchema>;

export const AppPresetSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  state: z.record(z.unknown()).default({}),
});
export type AppPreset = z.infer<typeof AppPresetSchema>;

export const AppDataSchema = z.object({
  files: z.array(AppFileSchema).default([]),
  entryFile: z.string().default('index.html'),
  presets: z.array(AppPresetSchema).default([]),
  activePresetId: z.string().optional(),
  defaultViewport: z.enum(['desktop', 'tablet', 'mobile']).default('desktop'),
});
export type AppData = z.infer<typeof AppDataSchema>;

// --- Tier 1: Data & BI Dashboard (`dashboard`) ---

export const DashboardFilterSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  column: z.string().min(1),
  options: z.array(z.string()).default([]),
  selected: z.string().optional(),
});
export type DashboardFilter = z.infer<typeof DashboardFilterSchema>;

export const DashboardRowValueSchema = z.union([z.string(), z.number(), z.boolean(), z.null()]);
export const DashboardDatasetSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  columns: z.array(z.string()).default([]),
  rows: z.array(z.record(DashboardRowValueSchema)).default([]),
  // Live source (T-043): rows are fetched server-side from this https URL when the dashboard opens.
  // Its secret, if any, stays in the pokki's server storage and never reaches the browser.
  live: z.object({ url: z.string().url().max(2048) }).optional(),
});
export type DashboardDataset = z.infer<typeof DashboardDatasetSchema>;

// Where a widget's numbers come from (query, system, as-of date); shown on hover.
const WidgetSourceSchema = z.string().max(500).optional();

export const DashboardWidgetSchema = z.discriminatedUnion('kind', [
  z.object({
    id: z.string().min(1),
    kind: z.literal('kpi'),
    title: z.string().min(1),
    value: z.union([z.string(), z.number()]),
    delta: z.string().optional(),
    trend: z.enum(['up', 'down', 'flat']).optional(),
    subtitle: z.string().optional(),
    span: z.number().int().min(1).max(4).optional(),
    source: WidgetSourceSchema,
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('chart'),
    title: z.string().min(1),
    chartType: z.enum(['line', 'bar', 'area', 'pie', 'scatter']),
    datasetId: z.string().min(1),
    xKey: z.string().min(1),
    yKeys: z.array(z.string().min(1)).min(1),
    colors: z.array(z.string()).optional(),
    subtitle: z.string().optional(),
    span: z.number().int().min(1).max(4).optional(),
    source: WidgetSourceSchema,
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('table'),
    title: z.string().min(1),
    datasetId: z.string().min(1),
    columns: z.array(z.string()).optional(),
    subtitle: z.string().optional(),
    span: z.number().int().min(1).max(4).optional(),
    source: WidgetSourceSchema,
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('markdown'),
    title: z.string().optional(),
    content: z.string(),
    span: z.number().int().min(1).max(4).optional(),
    source: WidgetSourceSchema,
  }),
]);
export type DashboardWidget = z.infer<typeof DashboardWidgetSchema>;

export const DashboardDataSchema = z.object({
  subtitle: z.string().optional(),
  filters: z.array(DashboardFilterSchema).default([]),
  datasets: z.array(DashboardDatasetSchema).default([]),
  widgets: z.array(DashboardWidgetSchema).default([]),
});
export type DashboardData = z.infer<typeof DashboardDataSchema>;

// --- Tier 1: Guided Code Tour / Diff Review (`review`) ---

export const ReviewFileSchema = z.object({
  path: z.string().min(1),
  language: z.string().optional(),
  status: z.enum(['added', 'modified', 'deleted', 'renamed']).default('modified'),
  oldContent: z.string().default(''),
  newContent: z.string().default(''),
  summary: z.string().optional(),
});
export type ReviewFile = z.infer<typeof ReviewFileSchema>;

export const ReviewStepSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  body: z.string(),
  filePath: z.string().optional(),
  lineStart: z.number().int().positive().optional(),
  lineEnd: z.number().int().positive().optional(),
});
export type ReviewStep = z.infer<typeof ReviewStepSchema>;

export const ReviewDataSchema = z.object({
  summary: z.string().default(''),
  baseRef: z.string().optional(),
  headRef: z.string().optional(),
  status: z.enum(['draft', 'in_review', 'approved', 'changes_requested']).default('in_review'),
  files: z.array(ReviewFileSchema).default([]),
  steps: z.array(ReviewStepSchema).default([]),
});
export type ReviewData = z.infer<typeof ReviewDataSchema>;

// --- Tier 2: Live Kanban / Roadmap / Agent Task Board (`board`) ---

export const BoardColumnSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  color: z.string().optional(),
  limit: z.number().int().positive().optional(),
});
export type BoardColumn = z.infer<typeof BoardColumnSchema>;

export const BoardChecklistItemSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  done: z.boolean().default(false),
});
export type BoardChecklistItem = z.infer<typeof BoardChecklistItemSchema>;

export const BoardCardSchema = z.object({
  id: z.string().min(1),
  columnId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  assignee: z.string().optional(),
  labels: z.array(z.string()).default([]),
  checklist: z.array(BoardChecklistItemSchema).default([]),
  startDate: z.string().optional(),
  dueDate: z.string().optional(),
  linkedArtifactUrl: z.string().optional(),
  order: z.number().default(0),
});
export type BoardCard = z.infer<typeof BoardCardSchema>;

export const BoardDataSchema = z.object({
  columns: z.array(BoardColumnSchema).default([]),
  cards: z.array(BoardCardSchema).default([]),
  defaultView: z.enum(['kanban', 'table', 'timeline']).default('kanban'),
});
export type BoardData = z.infer<typeof BoardDataSchema>;

// --- Tier 2: Live Form / Decision Poll / Sign-off (`form`) ---

export const FormFieldSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(['single_choice', 'multi_choice', 'text', 'textarea', 'rating', 'boolean']),
  label: z.string().min(1),
  description: z.string().optional(),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(),
});
export type FormField = z.infer<typeof FormFieldSchema>;

export const FormDataSchema = z.object({
  description: z.string().default(''),
  mode: z.enum(['form', 'poll', 'signoff']).default('poll'),
  submitLabel: z.string().default('Submit Response'),
  allowMultiple: z.boolean().default(true),
  closed: z.boolean().default(false),
  fields: z.array(FormFieldSchema).default([]),
});
export type FormData = z.infer<typeof FormDataSchema>;

export const FormAnswerValueSchema = z.union([
  z.string(),
  z.array(z.string()),
  z.number(),
  z.boolean(),
]);
export type FormAnswerValue = z.infer<typeof FormAnswerValueSchema>;

export const FormResponseSchema = z.object({
  id: z.string().min(1),
  respondent: z.string().min(1).max(80),
  answers: z.record(FormAnswerValueSchema).default({}),
  createdAt: z.number().int(),
});
export type FormResponse = z.infer<typeof FormResponseSchema>;

// --- Design system (`design-system`): tokens, components, guidelines and assets other pokkis wear ---

export const DesignTokenTypeSchema = z.enum(['color', 'dimension', 'fontFamily', 'fontWeight', 'duration', 'cubicBezier', 'number', 'shadow']);
export type DesignTokenType = z.infer<typeof DesignTokenTypeSchema>;
const TokenIdSchema = z.string().regex(/^[a-z][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)+$/, 'token ids look like color.cta or space.4');
const TokenValueSchema = z.union([z.string().min(1).max(500), z.record(z.string().min(1).max(500))]);
// Hex, or a CSS color function or keyword; a typo like #e4f2zz is refused.
export const CSS_COLOR_RE =
  /^(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|transparent|currentColor)$/i;

export const DesignTokenSchema = z
  .object({
    id: TokenIdSchema,
    type: DesignTokenTypeSchema.optional(),
    // One value, or one per theme: { light: '#fff', dark: '#000' }.
    value: TokenValueSchema.optional(),
    // Another token's id: this one follows it.
    alias: TokenIdSchema.optional(),
    description: z.string().max(500).optional(),
    assetId: z.string().regex(/^[a-zA-Z0-9_-]+$/).optional(),
  })
  .superRefine((t, ctx) => {
    if ((t.value === undefined) === (t.alias === undefined)) {
      ctx.addIssue({ code: 'custom', message: `${t.id}: give a value or an alias, not both` });
    }
    if (t.type === 'color' && t.value !== undefined) {
      const values = typeof t.value === 'string' ? [t.value] : Object.values(t.value);
      for (const v of values) {
        if (!CSS_COLOR_RE.test(v.trim())) ctx.addIssue({ code: 'custom', message: `${t.id}: "${v}" is not a CSS color` });
      }
    }
  });
export type DesignToken = z.infer<typeof DesignTokenSchema>;

export const DesignComponentSchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
  title: z.string().min(1).max(120),
  // {variant} and {state} in the HTML are filled in for each preview.
  html: z.string().max(20_000),
  css: z.string().max(20_000).optional(),
  variants: z.array(z.string().min(1).max(40)).max(20).default([]),
  states: z.array(z.string().min(1).max(40)).max(20).default([]),
  guidance: z.string().max(20_000).optional(),
});
export type DesignComponent = z.infer<typeof DesignComponentSchema>;

export const DesignAssetSchema = z.object({
  assetId: z.string().regex(/^[a-zA-Z0-9_-]+$/),
  role: z.enum(['logo', 'font', 'icon', 'image', 'other']).default('other'),
  name: z.string().max(120).optional(),
});
export type DesignAsset = z.infer<typeof DesignAssetSchema>;

export const DesignSystemDataSchema = z.object({
  themes: z.array(z.string().regex(/^[a-z][a-z0-9-]*$/)).min(1).max(8).default(['light', 'dark']),
  tokens: z.array(DesignTokenSchema).default([]),
  components: z.array(DesignComponentSchema).default([]),
  guidelines: z.string().max(200_000).default(''),
  assets: z.array(DesignAssetSchema).default([]),
});
export type DesignSystemData = z.infer<typeof DesignSystemDataSchema>;

// A pokki wearing a design system: follow the latest version, or pin one.
export const DesignLinkSchema = z.object({
  dsId: z.string().uuid(),
  pin: z.number().int().positive().optional(),
});
export type DesignLink = z.infer<typeof DesignLinkSchema>;

export const ArtifactDataSchema = z.union([
  CanvasDataSchema,
  DocDataSchema,
  SheetDataSchema,
  SlidesDataSchema,
  AppDataSchema,
  DashboardDataSchema,
  ReviewDataSchema,
  BoardDataSchema,
  FormDataSchema,
  DesignSystemDataSchema,
]);
export type ArtifactData = z.infer<typeof ArtifactDataSchema>;

export function parseArtifactData(type: ArtifactType, data: unknown): ArtifactData {
  switch (type) {
    case 'canvas':
      return CanvasDataSchema.parse(data);
    case 'doc':
      return DocDataSchema.parse(data);
    case 'sheet':
      return SheetDataSchema.parse(data);
    case 'slides':
      return SlidesDataSchema.parse(data);
    case 'app':
      return AppDataSchema.parse(data);
    case 'dashboard':
      return DashboardDataSchema.parse(data);
    case 'review':
      return ReviewDataSchema.parse(data);
    case 'board':
      return BoardDataSchema.parse(data);
    case 'form':
      return FormDataSchema.parse(data);
    case 'design-system':
      return DesignSystemDataSchema.parse(data);
  }
}

export function defaultArtifactData(type: ArtifactType): ArtifactData {
  switch (type) {
    case 'canvas':
      return { pages: [], nodes: [], edges: [] } satisfies CanvasData;
    case 'doc':
      return { markdown: '' } satisfies DocData;
    case 'sheet':
      return {
        sheets: [{ id: 'sheet-1', name: 'Sheet 1', cells: {} }],
      } satisfies SheetData;
    case 'slides':
      return {
        theme: 'dark',
        slides: [
          {
            id: 'slide-1',
            title: 'Title Slide',
            subtitle: 'Made with Pokki',
            layout: 'title',
            elements: [],
          },
        ],
      } satisfies SlidesData;
    case 'app':
      return {
        entryFile: 'index.html',
        defaultViewport: 'desktop',
        activePresetId: 'populated',
        presets: [
          {
            id: 'populated',
            name: 'Populated (Pro)',
            description: 'Standard team workspace with 12 seats',
            state: { plan: 'Pro', seats: 12, pricePerSeat: 24, status: 'ready', banner: 'Annual discount active (20% off)' },
          },
          {
            id: 'enterprise',
            name: 'Enterprise (100 seats)',
            description: 'High-volume SSO & Dedicated DO deployment',
            state: { plan: 'Enterprise', seats: 100, pricePerSeat: 19, status: 'ready', banner: 'SLA 99.99% + R2 Private Bucket included' },
          },
          {
            id: 'loading',
            name: 'Loading State',
            description: 'Skeleton state while billing estimate loads',
            state: { plan: 'Pro', seats: 0, pricePerSeat: 0, status: 'loading', banner: 'Calculating quote...' },
          },
          {
            id: 'error',
            name: 'Error State',
            description: 'Seat limit exceeded validation banner',
            state: { plan: 'Starter', seats: 50, pricePerSeat: 15, status: 'error', banner: 'Starter plan is capped at 10 seats. Upgrade to Pro.' },
          },
        ],
        files: [
          {
            path: 'index.html',
            language: 'html',
            content: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Workspace Billing Prototype</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <main class="shell">
    <header class="topbar">
      <span class="badge" data-testid="plan-badge">PRO WORKSPACE</span>
      <span class="env-chip" id="preset-name">Preset</span>
    </header>
    <h1 id="headline">Interactive Plan Configurator</h1>
    <p id="banner" class="banner"></p>
    <section class="grid" id="metrics-grid">
      <div class="card" data-testid="seats-card">
        <div class="label">Active Seats</div>
        <div class="value" id="seats-value">12</div>
        <div class="actions">
          <button type="button" id="dec-btn" class="btn secondary">-1 Seat</button>
          <button type="button" id="inc-btn" class="btn primary">+1 Seat</button>
        </div>
      </div>
      <div class="card" data-testid="total-card">
        <div class="label">Monthly Estimate</div>
        <div class="value" id="total-value">$288</div>
        <div class="sub" id="rate-label">$24 / seat / month</div>
      </div>
    </section>
    <footer class="footer">
      <button type="button" id="cta-btn" class="btn primary lg" data-testid="primary-cta">Confirm Provisioning</button>
    </footer>
  </main>
  <script src="app.js"></script>
</body>
</html>`,
          },
          {
            path: 'styles.css',
            language: 'css',
            content: `* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: 'Space Grotesk', system-ui, -apple-system, sans-serif;
  background: #08090a;
  color: #f2f3f5;
  padding: 28px;
}
.shell {
  max-width: 780px;
  margin: 0 auto;
  background: #141518;
  border: 1px solid #23252a;
  border-radius: 18px;
  padding: 24px;
}
.topbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.badge { background: #23252a; color: #e4f222; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; letter-spacing: .04em; }
.env-chip { color: #9aa0a8; font-size: 12px; }
h1 { margin: 8px 0; font-size: 24px; letter-spacing: -0.02em; }
.banner { padding: 10px 14px; border-radius: 10px; background: #1d1f23; border: 1px solid #23252a; color: #f2f3f5; font-size: 13px; }
.banner.error { border-color: #ff6a2a; background: rgba(255,106,42,.12); color: #ff7a3d; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin: 18px 0; }
.card { background: #1d1f23; border: 1px solid #23252a; border-radius: 14px; padding: 16px; }
.label { font-size: 12px; color: #9aa0a8; }
.value { font-size: 32px; font-weight: 700; margin: 8px 0; }
.sub { font-size: 12px; color: #9aa0a8; }
.actions { display: flex; gap: 8px; margin-top: 10px; }
.btn { border: 1px solid #3a3d44; border-radius: 999px; padding: 7px 14px; font-size: 12px; font-weight: 600; cursor: pointer; }
.btn.primary { background: #e4f222; color: #08090a; border-color: #e4f222; }
.btn.secondary { background: #23252a; color: #f2f3f5; }
.btn.lg { width: 100%; padding: 11px 16px; font-size: 13px; }`,
          },
          {
            path: 'app.js',
            language: 'js',
            content: `const state = Object.assign({ plan: 'Pro', seats: 12, pricePerSeat: 24, status: 'ready', banner: 'Ready' }, window.__AFA_STATE__ || {});
let seats = Number(state.seats || 12);
const rate = Number(state.pricePerSeat || 24);
const presetLabel = document.getElementById('preset-name');
const banner = document.getElementById('banner');
const seatsEl = document.getElementById('seats-value');
const totalEl = document.getElementById('total-value');
const rateEl = document.getElementById('rate-label');
const badgeEl = document.querySelector('[data-testid="plan-badge"]');

function render() {
  if (badgeEl) badgeEl.textContent = String(state.plan || 'Pro').toUpperCase() + ' WORKSPACE';
  if (presetLabel) presetLabel.textContent = window.__AFA_PRESET__ || 'default';
  if (banner) {
    banner.textContent = state.banner || '';
    banner.className = 'banner' + (state.status === 'error' ? ' error' : '');
  }
  if (state.status === 'loading') {
    seatsEl.textContent = '...';
    totalEl.textContent = 'Loading';
  } else {
    seatsEl.textContent = String(seats);
    totalEl.textContent = '$' + (seats * rate).toLocaleString();
  }
  rateEl.textContent = '$' + rate + ' / seat / month';
}

document.getElementById('inc-btn')?.addEventListener('click', () => {
  seats += 1;
  console.log('Incremented seats ->', seats);
  render();
});
document.getElementById('dec-btn')?.addEventListener('click', () => {
  seats = Math.max(1, seats - 1);
  console.log('Decremented seats ->', seats);
  render();
});
document.getElementById('cta-btn')?.addEventListener('click', () => {
  if (state.status === 'error') {
    console.error('Cannot confirm provisioning while in error state');
  } else {
    console.info('Provisioned plan:', state.plan, 'seats:', seats);
  }
});

console.log('Prototype booted with preset:', window.__AFA_PRESET__ || 'default', state);
render();`,
          },
        ],
      } satisfies AppData;
    case 'dashboard':
      return {
        subtitle: 'Live Cloudflare Workers + Durable Objects telemetry & SaaS revenue',
        filters: [
          {
            id: 'region',
            label: 'Region',
            column: 'region',
            options: ['All', 'North America', 'Europe', 'APAC'],
            selected: 'All',
          },
        ],
        datasets: [
          {
            id: 'monthly',
            name: 'Monthly Metrics',
            columns: ['month', 'region', 'mrr', 'latencyMs', 'requestsK'],
            rows: [
              { month: 'Jul', region: 'North America', mrr: 18400, latencyMs: 22, requestsK: 410 },
              { month: 'Aug', region: 'Europe', mrr: 21900, latencyMs: 19, requestsK: 495 },
              { month: 'Sep', region: 'North America', mrr: 26300, latencyMs: 17, requestsK: 580 },
              { month: 'Oct', region: 'APAC', mrr: 31200, latencyMs: 16, requestsK: 670 },
              { month: 'Nov', region: 'Europe', mrr: 37800, latencyMs: 14, requestsK: 790 },
              { month: 'Dec', region: 'North America', mrr: 44600, latencyMs: 12, requestsK: 920 },
            ],
          },
          {
            id: 'endpoints',
            name: 'API Endpoints',
            columns: ['endpoint', 'region', 'p95Ms', 'rpm', 'status'],
            rows: [
              { endpoint: 'POST /api/v1/artifacts', region: 'North America', p95Ms: 18, rpm: 420, status: 'Healthy' },
              { endpoint: 'WS /ws/a/:id', region: 'Europe', p95Ms: 9, rpm: 1840, status: 'Healthy' },
              { endpoint: 'POST /mcp', region: 'North America', p95Ms: 24, rpm: 690, status: 'Healthy' },
              { endpoint: 'GET /a/:id/assets/:asset', region: 'APAC', p95Ms: 31, rpm: 950, status: '206 Stream' },
            ],
          },
        ],
        widgets: [
          { id: 'kpi-mrr', kind: 'kpi', title: 'Monthly Recurring Revenue', value: '$44,600', delta: '+18.0% MoM', trend: 'up', span: 1 },
          { id: 'kpi-latency', kind: 'kpi', title: 'Median DO Latency', value: '12 ms', delta: '-14.3% faster', trend: 'up', span: 1 },
          { id: 'kpi-requests', kind: 'kpi', title: 'Edge Requests / mo', value: '920K', delta: '+16.5%', trend: 'up', span: 1 },
          { id: 'kpi-uptime', kind: 'kpi', title: 'Availability (30d)', value: '99.98%', delta: '0 incidents', trend: 'flat', span: 1 },
          {
            id: 'chart-mrr',
            kind: 'chart',
            title: 'MRR & Edge Volume Trend',
            subtitle: 'Monthly revenue growth vs thousands of DO requests',
            chartType: 'area',
            datasetId: 'monthly',
            xKey: 'month',
            yKeys: ['mrr', 'requestsK'],
            span: 2,
          },
          {
            id: 'chart-latency',
            kind: 'chart',
            title: 'Edge P50 Latency (ms)',
            subtitle: 'Warm SQLite Durable Object response time',
            chartType: 'bar',
            datasetId: 'monthly',
            xKey: 'month',
            yKeys: ['latencyMs'],
            span: 2,
          },
          {
            id: 'table-endpoints',
            kind: 'table',
            title: 'Production Route Breakdown',
            subtitle: 'Click column headers to sort by P95 latency or throughput',
            datasetId: 'endpoints',
            span: 4,
          },
        ],
      } satisfies DashboardData;
    case 'review':
      return {
        summary: 'Add token-bucket rate limiting and structured telemetry to /api/v1/artifacts creation route.',
        baseRef: 'main',
        headRef: 'feat/edge-rate-limit',
        status: 'in_review',
        files: [
          {
            path: 'worker/lib/rateLimit.ts',
            language: 'typescript',
            status: 'added',
            summary: 'Sliding-window edge limiter with Retry-After header support',
            oldContent: '',
            newContent: `export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

const WINDOW_MS = 60_000;

export function checkSlidingWindow(
  buckets: Map<string, number[]>,
  key: string,
  limit = 60,
  now = Date.now(),
): RateLimitResult {
  const hits = (buckets.get(key) || []).filter((ts) => now - ts < WINDOW_MS);
  if (hits.length >= limit) {
    return { allowed: false, remaining: 0, resetAt: hits[0] + WINDOW_MS };
  }
  hits.push(now);
  buckets.set(key, hits);
  return { allowed: true, remaining: limit - hits.length, resetAt: now + WINDOW_MS };
}`,
          },
          {
            path: 'worker/routes/api.ts',
            language: 'typescript',
            status: 'modified',
            summary: 'Guard POST /artifacts against unauthenticated burst floods',
            oldContent: `apiRouter.post('/artifacts', async (c) => {
  if (!(await verifyFactoryApiKey(c.req.raw, c.env))) {
    return c.json({ error: 'Invalid or missing Factory API key' }, 401);
  }
  const id = crypto.randomUUID();
  return c.json({ id }, 201);
});`,
            newContent: `apiRouter.post('/artifacts', async (c) => {
  if (!(await verifyFactoryApiKey(c.req.raw, c.env))) {
    return c.json({ error: 'Invalid or missing Factory API key' }, 401);
  }
  const clientIp = c.req.header('CF-Connecting-IP') || 'local';
  const rl = checkSlidingWindow(createBuckets, clientIp, 60);
  if (!rl.allowed) {
    return c.json({ error: 'Rate limit exceeded' }, 429);
  }
  const id = crypto.randomUUID();
  return c.json({ id, remaining: rl.remaining }, 201);
});`,
          },
        ],
        steps: [
          {
            id: 'step-1',
            title: '1. Sliding-window implementation',
            body: 'Introduces a pure in-memory sliding-window check that returns remaining quota and reset timestamp.',
            filePath: 'worker/lib/rateLimit.ts',
            lineStart: 8,
            lineEnd: 18,
          },
          {
            id: 'step-2',
            title: '2. Wire guard into POST /artifacts',
            body: 'Reads CF-Connecting-IP with a safe local fallback and rejects burst abuse with HTTP 429.',
            filePath: 'worker/routes/api.ts',
            lineStart: 5,
            lineEnd: 9,
          },
        ],
      } satisfies ReviewData;
    case 'board':
      return {
        defaultView: 'kanban',
        columns: [
          { id: 'backlog', title: 'Backlog' },
          { id: 'in_progress', title: 'In Progress', limit: 3 },
          { id: 'review', title: 'Review' },
          { id: 'done', title: 'Shipped' },
        ],
        cards: [
          {
            id: 'card-1',
            columnId: 'done',
            title: 'Provision Durable Object SQLite schema',
            description: 'Isolated state, versions, comments, and R2 asset index per artifact.',
            priority: 'high',
            assignee: 'Claude Code',
            labels: ['infra', 'do'],
            checklist: [
              { id: 'c1', text: 'Create version snapshots table', done: true },
              { id: 'c2', text: 'Add hibernatable WebSocket broadcast', done: true },
            ],
            startDate: '2026-12-01',
            dueDate: '2026-12-03',
            order: 0,
          },
          {
            id: 'card-2',
            columnId: 'in_progress',
            title: 'Streamline App Sandbox element picker',
            description: 'Highlight DOM nodes and link selector directly to comment anchor.',
            priority: 'urgent',
            assignee: 'Uri',
            labels: ['ui-sdk', 'sandbox'],
            checklist: [
              { id: 'c3', text: 'Wire postMessage bridge', done: true },
              { id: 'c4', text: 'Verify cross-origin CSP policy', done: false },
            ],
            startDate: '2026-12-04',
            dueDate: '2026-12-08',
            order: 0,
          },
          {
            id: 'card-3',
            columnId: 'review',
            title: 'Publish Tier 1 & Tier 2 MCP tools',
            description: 'Allow coding agents to drive dashboards, canvases, reviews, boards, and polls.',
            priority: 'medium',
            assignee: 'Agent',
            labels: ['mcp', 'cli'],
            checklist: [],
            startDate: '2026-12-05',
            dueDate: '2026-12-09',
            order: 0,
          },
          {
            id: 'card-4',
            columnId: 'backlog',
            title: 'Add Playwright visual regression screenshots',
            description: 'Capture light & dark PNG verification across all studios.',
            priority: 'low',
            assignee: 'QA Bot',
            labels: ['testing'],
            checklist: [],
            startDate: '2026-12-07',
            dueDate: '2026-12-12',
            order: 0,
          },
        ],
      } satisfies BoardData;
    case 'form':
      return {
        description: 'Vote on our next architectural milestone. Results persist inside this artifact Durable Object and update live.',
        mode: 'poll',
        submitLabel: 'Submit Vote',
        allowMultiple: true,
        closed: false,
        fields: [
          {
            id: 'f-priority',
            kind: 'single_choice',
            label: 'Which capability should we prioritize next?',
            description: 'Selected option informs our next sprint MCP roadmap.',
            required: true,
            options: [
              'Real-time Yjs CRDT cursors everywhere',
              'Public Shareable Snapshots & Embeds',
              'Agent Webhook Notifications on Comments',
            ],
          },
          {
            id: 'f-exports',
            kind: 'multi_choice',
            label: 'Which export formats matter most to your workflow?',
            required: false,
            options: ['PDF', 'PNG / SVG', 'JSON Snapshot', 'Markdown / Patch'],
          },
          {
            id: 'f-confidence',
            kind: 'rating',
            label: 'How confident are you shipping with Pokki?',
            required: true,
          },
          {
            id: 'f-signoff',
            kind: 'boolean',
            label: 'Ready for production team rollout?',
            required: false,
          },
          {
            id: 'f-notes',
            kind: 'textarea',
            label: 'Feedback or blockers for the coding agent',
            required: false,
          },
        ],
      } satisfies FormData;
    case 'design-system':
      return {
        themes: ['light', 'dark'],
        tokens: [
          { id: 'color.background', type: 'color', value: { light: '#ffffff', dark: '#08090a' } },
          { id: 'color.foreground', type: 'color', value: { light: '#08090a', dark: '#f2f3f5' } },
          { id: 'color.card', type: 'color', value: { light: '#f5f6f1', dark: '#141518' } },
          { id: 'color.muted', type: 'color', value: { light: '#55595f', dark: '#9aa0a8' } },
          { id: 'color.border', type: 'color', value: { light: '#e2e4dc', dark: '#23252a' } },
          { id: 'color.cta', type: 'color', value: '#e4f222' },
          { id: 'color.ink', type: 'color', value: '#08090a' },
          { id: 'color.cta-fg', type: 'color', alias: 'color.ink' },
          { id: 'color.danger', type: 'color', value: { light: '#d4380d', dark: '#ff6a2a' } },
          { id: 'font.body', type: 'fontFamily', value: "'Inter', system-ui, sans-serif" },
          { id: 'font.mono', type: 'fontFamily', value: "'JetBrains Mono', ui-monospace, monospace" },
          { id: 'text.sm', type: 'dimension', value: '13px' },
          { id: 'text.base', type: 'dimension', value: '15px' },
          { id: 'text.xl', type: 'dimension', value: '24px' },
          { id: 'space.1', type: 'dimension', value: '4px' },
          { id: 'space.2', type: 'dimension', value: '8px' },
          { id: 'space.3', type: 'dimension', value: '12px' },
          { id: 'space.4', type: 'dimension', value: '16px' },
          { id: 'space.6', type: 'dimension', value: '24px' },
          { id: 'radius.sm', type: 'dimension', value: '6px' },
          { id: 'radius.lg', type: 'dimension', value: '14px' },
          { id: 'radius.control', type: 'dimension', value: '20px' },
          { id: 'motion.fast', type: 'duration', value: '120ms' },
          { id: 'motion.ease', type: 'cubicBezier', value: 'cubic-bezier(0.2, 0, 0, 1)' },
        ],
        components: [
          {
            id: 'button',
            title: 'Button',
            html: '<button class="btn btn-{variant}" data-state="{state}">Create a Pokki</button>',
            css: '.btn{font:600 var(--text-base)/1 var(--font-body);padding:var(--space-3) var(--space-4);border-radius:var(--radius-control);border:1.5px solid var(--color-foreground);cursor:pointer;transition:background var(--motion-fast) var(--motion-ease)}.btn-primary{background:var(--color-cta);color:var(--color-cta-fg);border-color:var(--color-cta)}.btn-outline{background:transparent;color:var(--color-foreground)}.btn-ghost{background:transparent;border-color:transparent;color:var(--color-foreground)}.btn[data-state=hover]{filter:brightness(0.95)}.btn[data-state=disabled]{opacity:.45;cursor:not-allowed}',
            variants: ['primary', 'outline', 'ghost'],
            states: ['default', 'hover', 'disabled'],
            guidance: 'Use **primary** once per view, for the main action.\n\n- Do: start the label with a verb.\n- Don\'t: put two primary buttons side by side.',
          },
          {
            id: 'card',
            title: 'Card',
            html: '<div class="card card-{variant}"><strong>Card / {variant}</strong><p>Muted text sits on the card surface.</p></div>',
            css: '.card{font-family:var(--font-body);background:var(--color-card);color:var(--color-foreground);border:1px solid var(--color-border);border-radius:var(--radius-lg);padding:var(--space-4);max-width:280px}.card p{color:var(--color-muted);margin:var(--space-2) 0 0;font-size:var(--text-sm)}.card-raised{box-shadow:0 8px 24px rgb(0 0 0 / .12)}',
            variants: ['default', 'raised'],
            states: [],
          },
          {
            id: 'badge',
            title: 'Badge',
            html: '<span class="badge badge-{variant}">{variant}</span>',
            css: '.badge{font:600 var(--text-sm)/1 var(--font-mono);text-transform:uppercase;padding:var(--space-1) var(--space-2);border-radius:999px;border:1px solid var(--color-border);color:var(--color-foreground)}.badge-cta{background:var(--color-cta);color:var(--color-cta-fg);border-color:var(--color-cta)}.badge-danger{color:var(--color-danger);border-color:var(--color-danger)}',
            variants: ['neutral', 'cta', 'danger'],
            states: [],
          },
          {
            id: 'input',
            title: 'Input',
            html: '<input class="field" data-state="{state}" placeholder="Pokki title" {state} />',
            css: '.field{font:var(--text-base) var(--font-body);padding:var(--space-3);border-radius:var(--radius-sm);border:1.5px solid var(--color-border);background:var(--color-background);color:var(--color-foreground);min-width:220px}.field[data-state=focus]{outline:2px solid var(--color-cta);outline-offset:2px}',
            variants: [],
            states: ['default', 'focus', 'disabled'],
          },
        ],
        guidelines: '# Guidelines\n\nOne bright accent: **cta** marks the single most important action on a screen. Everything else stays ink and paper.\n\n## Layout\n\nSpace comes from the space scale only. Radius is round on controls, soft on surfaces.',
        assets: [],
      } satisfies DesignSystemData;
  }
}

export const AssetSchema = z.object({
  id: z.string().regex(/^[a-zA-Z0-9_-]+$/),
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().nonnegative(),
  sha256: z.string().min(1),
  createdAt: z.number().int(),
});
export type AssetMeta = z.infer<typeof AssetSchema>;

export const CommentAnchorSchema = z.object({
  nodeId: z.string().optional(),
  pageId: z.string().optional(),
  x: z.number().optional(),
  y: z.number().optional(),
  slideId: z.string().optional(),
  elementId: z.string().optional(),
  cell: z.string().optional(),
  sheetId: z.string().optional(),
  sheetName: z.string().optional(),
  from: z.number().optional(),
  to: z.number().optional(),
  quote: z.string().optional(),
  blockId: z.string().optional(),
  label: z.string().optional(),
  // Tier 1 & Tier 2 anchor fields
  selector: z.string().optional(),
  presetId: z.string().optional(),
  widgetId: z.string().optional(),
  filePath: z.string().optional(),
  lineStart: z.number().int().optional(),
  lineEnd: z.number().int().optional(),
  side: z.enum(['old', 'new']).optional(),
  stepId: z.string().optional(),
  edgeId: z.string().optional(),
  tokenId: z.string().optional(),
  componentId: z.string().optional(),
  variant: z.string().optional(),
  cardId: z.string().optional(),
  columnId: z.string().optional(),
  fieldId: z.string().optional(),
});
export type CommentAnchor = z.infer<typeof CommentAnchorSchema>;

export const CommentSchema = z.object({
  id: z.string().min(1),
  author: z.string().min(1).max(80),
  role: z.enum(['human', 'agent']),
  body: z.string().min(1).max(8000),
  anchor: CommentAnchorSchema.optional(),
  parentId: z.string().optional(),
  resolved: z.boolean(),
  createdAt: z.number().int(),
  mentions: z.array(z.object({ id: z.string(), name: z.string() })).optional(),
});
export type ArtifactComment = z.infer<typeof CommentSchema>;

export const VersionSummarySchema = z.object({
  version: z.number().int().positive(),
  message: z.string(),
  author: z.string(),
  createdAt: z.number().int(),
});
export type VersionSummary = z.infer<typeof VersionSummarySchema>;

export const ArtifactSummarySchema = z.object({
  id: z.string().uuid(),
  type: ArtifactTypeSchema,
  title: z.string(),
  version: z.number().int().positive(),
  createdAt: z.number().int(),
  updatedAt: z.number().int(),
  data: ArtifactDataSchema,
  assets: z.array(AssetSchema),
  commentCount: z.number().int().nonnegative(),
  unresolvedCommentCount: z.number().int().nonnegative(),
  canEdit: z.boolean(),
  viewRev: z.number().int().optional(),
  summary: z.string().optional(),
  expiresAt: z.number().int().nullable().optional(),
  ownerId: z.string().nullable().optional(),
  // The owner is a guest (no account yet): the pokki goes at expiresAt unless they run pokki login.
  unclaimed: z.boolean().optional(),
  requireSignIn: z.boolean().optional(),
  renderToken: z.string().optional(),
});
export type ArtifactView = z.infer<typeof ArtifactSummarySchema>;

export const CreateArtifactRequestSchema = z.object({
  type: ArtifactTypeSchema,
  title: z.string().min(1).max(200),
  data: z.unknown().optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
  // One line on what is inside, shown on cards and in the agent view header.
  summary: z.string().trim().min(1).max(200).optional(),
  // Create inside a workspace the caller can edit in; it then needs sign-in and uses the pooled limits.
  workspaceId: z.string().uuid().optional(),
});
export type CreateArtifactRequest = z.infer<typeof CreateArtifactRequestSchema>;

// Explore: where a pokki is listed (null takes it off) and the description shown on its card.
export const ListingRequestSchema = z.object({
  listed: z.enum(['public', 'workspace']).nullable().optional(),
  description: z.string().trim().max(280).nullable().optional(),
});
export type Listing = 'public' | 'workspace' | null;

// A handle (@name): lowercase, unique per person, never a name that reads as Pokki itself.
const RESERVED_HANDLES = ['admin', 'pokki', 'explore', 'support', 'help', 'official', 'staff', 'team', 'root', 'system'];
export const HANDLE_RULE = 'A handle is 3 to 20 characters: a-z, 0-9, _ or -, starting with a letter or a digit';
export const HandleSchema = z
  .string()
  .transform((h) => h.trim().replace(/^@/, '').toLowerCase())
  .refine((h) => /^[a-z0-9][a-z0-9_-]{2,19}$/.test(h) && !RESERVED_HANDLES.includes(h), HANDLE_RULE);

export const UpdateArtifactRequestSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  summary: z.string().trim().min(1).max(200).optional(),
  data: z.unknown().optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
  // Optimistic concurrency: refuse the write (409) unless the pokki is still at this version.
  baseVersion: z.number().int().positive().optional(),
});
export type UpdateArtifactRequest = z.infer<typeof UpdateArtifactRequestSchema>;

export const CreateCommentRequestSchema = z.object({
  author: z.string().min(1).max(80).default('Viewer'),
  role: z.enum(['human', 'agent']).default('human'),
  body: z.string().min(1).max(8000),
  anchor: CommentAnchorSchema.optional(),
  parentId: z.string().optional(),
  // People with access (user ids, checked by the server) or 'agent', which also asks the listening agent.
  mentions: z.array(z.object({ id: z.string().min(1).max(64), name: z.string().max(80) })).max(20).optional(),
});
export type CreateCommentRequest = z.infer<typeof CreateCommentRequestSchema>;

export const UpdateCommentRequestSchema = z.object({
  resolved: z.boolean().optional(),
  body: z.string().min(1).max(8000).optional(),
});
export type UpdateCommentRequest = z.infer<typeof UpdateCommentRequestSchema>;

export const CanvasUpsertPageRequestSchema = z.object({
  page: CanvasPageSchema,
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});

export const CanvasUpsertNodeRequestSchema = z.object({
  node: CanvasNodeSchema,
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});

export const CanvasUpsertEdgeRequestSchema = z.object({
  edge: CanvasEdgeSchema,
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});

export const CanvasCreateSubArtifactRequestSchema = z.object({
  nodeId: z.string().min(1).optional(),
  type: ArtifactTypeSchema,
  title: z.string().min(1).max(200),
  subtitle: z.string().max(240).optional(),
  data: z.unknown().optional(),
  x: z.number().optional(),
  y: z.number().optional(),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  pageId: z.string().optional(),
  author: z.string().max(80).optional(),
  message: z.string().max(240).optional(),
});
export type CanvasCreateSubArtifactRequest = z.infer<typeof CanvasCreateSubArtifactRequestSchema>;

export const DocUpdateMarkdownRequestSchema = z.object({
  markdown: z.string(),
  mode: z.enum(['replace', 'append']).default('replace'),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
  // Optimistic concurrency: refuse the write (409) unless the pokki is still at this version.
  baseVersion: z.number().int().positive().optional(),
});

export const SheetUpdateCellsRequestSchema = z.object({
  sheetId: z.string().min(1).optional(),
  sheetName: z.string().min(1).default('Sheet 1'),
  cells: z.record(SheetCellSchema),
  columnWidths: z.record(z.number().positive()).optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});

export const SlidesUpsertSlideRequestSchema = z.object({
  slide: SlideItemSchema,
  index: z.number().int().nonnegative().optional(),
  theme: z.union([SlidesThemeSchema, z.string()]).optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});

// Incremental API / MCP schemas for Tier 1 & Tier 2 artifacts
export const PatchRequestSchema = z.object({
  // Either find (exact text) or range ("index.html:L12-L30", a picked element's source lines).
  find: z.string().min(1).optional(),
  range: z.string().regex(/^.+:L\d+-L\d+$/, 'range looks like index.html:L12-L30').optional(),
  replace: z.string(),
  all: z.boolean().default(false),
  // App pokkis: the file to patch (defaults to the entry file).
  file: z.string().min(1).optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
  // Optimistic concurrency: refuse the write (409) unless the pokki is still at this version.
  baseVersion: z.number().int().positive().optional(),
  // Docs: store the change as a suggestion an editor accepts or rejects, instead of writing it.
  suggest: z.boolean().optional(),
}).superRefine((p, ctx) => {
  if (Boolean(p.find) === Boolean(p.range)) ctx.addIssue({ code: 'custom', message: 'give find or range, not both' });
  if (p.suggest && !p.find) ctx.addIssue({ code: 'custom', message: 'suggest needs find' });
  // Line numbers belong to one version: a range is only safe against the version it was read from.
  if (p.range && p.baseVersion === undefined) ctx.addIssue({ code: 'custom', message: 'range needs baseVersion (--base <version>)' });
});
export type PatchRequest = z.infer<typeof PatchRequestSchema>;

// A proposed doc change (exact markdown find/replace) waiting for an editor to accept or reject.
export const SuggestionSchema = z.object({
  id: z.string(),
  author: z.string(),
  role: z.enum(['human', 'agent']),
  find: z.string(),
  replace: z.string(),
  baseVersion: z.number().int(),
  createdAt: z.number().int(),
});
export type Suggestion = z.infer<typeof SuggestionSchema>;

export const CreateSuggestionRequestSchema = z.object({
  find: z.string().min(1).max(8000),
  replace: z.string().max(8000),
  author: z.string().min(1).max(80).default('Viewer'),
});

// Structured edits (POST /artifacts/:id/ops): JSON pointers (RFC 6901); an array segment may also
// be an element's id (or an app file's path), e.g. /cards/c2/title or /files/index.html/content.
const PointerSchema = z.string().regex(/^(\/.*)?$/, 'pointer must be "" or start with "/"');
export const EditOpSchema = z.discriminatedUnion('op', [
  z.object({
    op: z.literal('replace'),
    find: z.string().min(1),
    replace: z.string(),
    all: z.boolean().optional(),
    // Defaults to the doc's markdown or the app's entry file.
    pointer: PointerSchema.optional(),
  }),
  z.object({ op: z.literal('set'), pointer: PointerSchema, value: z.unknown() }),
  z.object({ op: z.literal('insert'), pointer: PointerSchema, value: z.unknown() }),
  z.object({ op: z.literal('remove'), pointer: PointerSchema }),
  // Precondition: the value at pointer must equal value, or nothing in the request applies.
  z.object({ op: z.literal('test'), pointer: PointerSchema, value: z.unknown() }),
]);
export type EditOp = z.infer<typeof EditOpSchema>;

export const OpsRequestSchema = z.object({
  base: z.number().int().positive().optional(),
  ops: z.array(EditOpSchema).min(1).max(200),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});
export type OpsRequest = z.infer<typeof OpsRequestSchema>;

/** One line for a rejected ops payload that names the op, e.g. "op 1: Invalid discriminator value…". */
export function opsPayloadError(error: z.ZodError): { error: string; opIndex: number | null } {
  const issue = error.issues[0];
  const opIndex = issue?.path[0] === 'ops' && typeof issue.path[1] === 'number' ? issue.path[1] : null;
  const where = issue ? `${opIndex === null ? issue.path.join('/') || 'payload' : `op ${opIndex}`}: ${issue.message}` : 'invalid';
  return { error: `Invalid ops payload (${where})`, opIndex };
}

// Listener mode: a person asks the agent that made a pokki; sender and role are set server-side.
export type AskRole = 'owner' | 'editor' | 'agent';
export interface AskMessage {
  id: string;
  threadId: string;
  sender: string;
  role: AskRole;
  body: string;
  // Where the ask points, e.g. "index.html:L42" or "card-c2".
  context: string | null;
  createdAt: number;
}
export const CreateAskRequestSchema = z.object({
  body: z.string().trim().min(1).max(4000),
  context: z.string().trim().max(200).optional(),
});
export const ReplyAskRequestSchema = z.object({ body: z.string().trim().min(1).max(4000) });
export const AskSettingsRequestSchema = z.object({ editorsMayAsk: z.boolean() });

export const AppUpsertFileRequestSchema = z.object({
  file: AppFileSchema,
  entryFile: z.string().optional(),
  activePresetId: z.string().optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});

export const DashboardUpsertWidgetRequestSchema = z.object({
  widget: DashboardWidgetSchema,
  dataset: DashboardDatasetSchema.optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});

export const ReviewUpsertFileRequestSchema = z.object({
  file: ReviewFileSchema,
  step: ReviewStepSchema.optional(),
  status: z.enum(['draft', 'in_review', 'approved', 'changes_requested']).optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});

export const BoardUpsertCardRequestSchema = z.object({
  card: BoardCardSchema,
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});

export const BoardMoveCardRequestSchema = z.object({
  cardId: z.string().min(1),
  columnId: z.string().min(1),
  order: z.number().optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});

export const FormSubmitResponseRequestSchema = z.object({
  respondent: z.string().min(1).max(80).default('Anonymous'),
  answers: z.record(FormAnswerValueSchema).default({}),
});

export interface PeerPresence {
  clientId: string;
  name: string;
  color: string;
  role: 'viewer' | 'editor';
  // Set when this peer is an agent listening for asks (pokki listen), e.g. "Claude Code".
  listener?: string;
  cursor?: { x: number; y: number; sheetId?: string; sheetName?: string } | null;
  docSelection?: { from: number; to: number };
  sheetSelection?: {
    sheetId: string;
    sheetName?: string;
    startRow: number;
    endRow: number;
    startCol: number;
    endCol: number;
    a1: string;
  };
  slideState?: {
    slideId: string;
    elementId?: string | null;
  };
  focus?: {
    view?: string;
    itemId?: string;
    label?: string;
  };
}

/** A Polar subscription's status, as the webhooks write it; null without a subscription. */
export type SubscriptionStatus =
  | 'incomplete'
  | 'incomplete_expired'
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'unpaid'
  | 'paused'
  | 'trial_ended';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  provider: string;
  plan: string; // a plan key from the Polar catalog
  planProductId?: string | null;
  subscriptionStatus: SubscriptionStatus | null;
  currentPeriodEnd: number | null;
  createdAt: number;
  guest: boolean; // an unclaimed CLI guest, not a signed-in account
  handle?: string | null; // the @name they claimed, shown on Explore
}

export interface AccountUsage {
  plan: string;
  limits: PlanLimits;
  activeArtifacts: number;
  storageBytes: number;
  aiCreditsUsed?: number; // this calendar month (UTC)
}

export interface OwnedPokkiSummary {
  id: string;
  type: ArtifactType;
  title: string;
  url: string;
  editUrl: string;
  storageBytes: number;
  expiresAt: number | null;
  createdAt: number;
  updatedAt: number;
  // The saved version, which names the dashboard thumbnail (/artifacts/:id/preview.svg?v=).
  version: number;
}

export interface CliTokenSummary {
  id: string;
  name: string;
  prefix: string;
  lastUsedAt: number | null;
  createdAt: number;
}
