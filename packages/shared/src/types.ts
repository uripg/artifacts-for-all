import { z } from 'zod';

export const ArtifactTypeSchema = z.enum([
  'canvas',
  'doc',
  'sheet',
  'slides',
  'app',
  'dashboard',
  'review',
  'diagram',
  'media',
  'board',
  'form',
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
  ArtifactCanvasNodeSchema,
]);
export type CanvasNode = z.infer<typeof CanvasNodeSchema>;
export type HtmlCanvasNode = z.infer<typeof HtmlCanvasNodeSchema>;
export type ImageCanvasNode = z.infer<typeof ImageCanvasNodeSchema>;
export type VideoCanvasNode = z.infer<typeof VideoCanvasNodeSchema>;
export type MarkdownCanvasNode = z.infer<typeof MarkdownCanvasNodeSchema>;
export type CodeCanvasNode = z.infer<typeof CodeCanvasNodeSchema>;
export type ArtifactCanvasNode = z.infer<typeof ArtifactCanvasNodeSchema>;

export const CanvasEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  label: z.string().optional(),
  animated: z.boolean().optional(),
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

// --- Tier 1: System Diagram & Flow Walkthrough (`diagram`) ---

export const DiagramNodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  subtitle: z.string().optional(),
  kind: z
    .enum(['service', 'database', 'queue', 'client', 'worker', 'group', 'note', 'decision'])
    .default('service'),
  x: z.number(),
  y: z.number(),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  groupId: z.string().optional(),
  color: z.string().optional(),
  badge: z.string().optional(),
  fields: z.array(z.string()).optional(),
});
export type DiagramNode = z.infer<typeof DiagramNodeSchema>;

export const DiagramEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  label: z.string().optional(),
  animated: z.boolean().optional(),
  dashed: z.boolean().optional(),
  protocol: z.string().optional(),
});
export type DiagramEdge = z.infer<typeof DiagramEdgeSchema>;

export const DiagramFlowStepSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  activeNodeIds: z.array(z.string()).default([]),
  activeEdgeIds: z.array(z.string()).default([]),
});
export type DiagramFlowStep = z.infer<typeof DiagramFlowStepSchema>;

export const DiagramDataSchema = z.object({
  diagramKind: z
    .enum(['architecture', 'sequence', 'erd', 'state', 'flowchart'])
    .default('architecture'),
  direction: z.enum(['LR', 'TB']).default('LR'),
  nodes: z.array(DiagramNodeSchema).default([]),
  edges: z.array(DiagramEdgeSchema).default([]),
  flowSteps: z.array(DiagramFlowStepSchema).default([]),
});
export type DiagramData = z.infer<typeof DiagramDataSchema>;

// --- Tier 2: Media & Video Review Room (`media`) ---

export const MediaItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  kind: z.enum(['video', 'image', 'audio']),
  assetId: z.string().regex(/^[a-zA-Z0-9_-]+$/).optional(),
  url: z.string().optional(),
  version: z.string().optional(),
  durationSec: z.number().nonnegative().optional(),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  description: z.string().optional(),
  compareAssetId: z.string().regex(/^[a-zA-Z0-9_-]+$/).optional(),
  compareUrl: z.string().optional(),
  compareLabel: z.string().optional(),
});
export type MediaItem = z.infer<typeof MediaItemSchema>;

export const MediaDataSchema = z.object({
  items: z.array(MediaItemSchema).default([]),
  activeItemId: z.string().optional(),
});
export type MediaData = z.infer<typeof MediaDataSchema>;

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

export const ArtifactDataSchema = z.union([
  CanvasDataSchema,
  DocDataSchema,
  SheetDataSchema,
  SlidesDataSchema,
  AppDataSchema,
  DashboardDataSchema,
  ReviewDataSchema,
  DiagramDataSchema,
  MediaDataSchema,
  BoardDataSchema,
  FormDataSchema,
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
    case 'diagram':
      return DiagramDataSchema.parse(data);
    case 'media':
      return MediaDataSchema.parse(data);
    case 'board':
      return BoardDataSchema.parse(data);
    case 'form':
      return FormDataSchema.parse(data);
  }
}

const SAMPLE_MEDIA_V1_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="#18181b"/><rect x="80" y="76" width="1120" height="568" rx="20" fill="#27272a" stroke="#52525b" stroke-width="2"/><text x="140" y="152" fill="#a1a1aa" font-family="system-ui,sans-serif" font-size="18" font-weight="700" letter-spacing="1.5">LEGACY UI · BEFORE</text><text x="140" y="216" fill="#f4f4f5" font-family="system-ui,sans-serif" font-size="44" font-weight="700">Workspace Telemetry</text><rect x="140" y="276" width="310" height="210" rx="14" fill="#3f3f46" stroke="#71717a" stroke-width="1.5"/><text x="172" y="328" fill="#d4d4d8" font-family="system-ui,sans-serif" font-size="18" font-weight="600">API Latency (p95)</text><text x="172" y="400" fill="#ffffff" font-family="system-ui,sans-serif" font-size="52" font-weight="700">142 ms</text><text x="172" y="446" fill="#fbbf24" font-family="system-ui,sans-serif" font-size="18" font-weight="500">+18% vs baseline</text><rect x="485" y="276" width="310" height="210" rx="14" fill="#3f3f46" stroke="#71717a" stroke-width="1.5"/><text x="517" y="328" fill="#d4d4d8" font-family="system-ui,sans-serif" font-size="18" font-weight="600">Error Budget</text><text x="517" y="400" fill="#ffffff" font-family="system-ui,sans-serif" font-size="52" font-weight="700">99.4%</text><text x="517" y="446" fill="#d4d4d8" font-family="system-ui,sans-serif" font-size="18" font-weight="500">14 incidents open</text><rect x="830" y="276" width="310" height="210" rx="14" fill="#3f3f46" stroke="#71717a" stroke-width="1.5"/><text x="862" y="328" fill="#d4d4d8" font-family="system-ui,sans-serif" font-size="18" font-weight="600">Release Gate</text><text x="862" y="400" fill="#ffffff" font-family="system-ui,sans-serif" font-size="52" font-weight="700">Manual</text><text x="862" y="446" fill="#d4d4d8" font-family="system-ui,sans-serif" font-size="18" font-weight="500">3 reviewers required</text><rect x="140" y="528" width="220" height="56" rx="12" fill="#4f46e5"/><text x="182" y="563" fill="#ffffff" font-family="system-ui,sans-serif" font-size="20" font-weight="700">Publish Release</text></svg>',
  );

const SAMPLE_MEDIA_V2_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="#08090a"/><rect x="80" y="76" width="1120" height="568" rx="12" fill="#0f1011" stroke="#23252a" stroke-width="1"/><text x="140" y="152" fill="#e4f222" font-family="system-ui,sans-serif" font-size="18" font-weight="600" letter-spacing="1.5">SIGNAL SYSTEM · AFTER</text><text x="140" y="216" fill="#ffffff" font-family="system-ui,sans-serif" font-size="44" font-weight="500">Workspace Telemetry</text><rect x="140" y="276" width="310" height="210" rx="10" fill="#161718" stroke="#23252a" stroke-width="1"/><text x="172" y="328" fill="#8a8f98" font-family="system-ui,sans-serif" font-size="18" font-weight="500">API Latency (p95)</text><text x="172" y="400" fill="#ffffff" font-family="system-ui,sans-serif" font-size="52" font-weight="500">142 ms</text><text x="172" y="446" fill="#e4f222" font-family="system-ui,sans-serif" font-size="18" font-weight="500">-24% · 12ms saved</text><rect x="485" y="276" width="310" height="210" rx="10" fill="#161718" stroke="#23252a" stroke-width="1"/><text x="517" y="328" fill="#8a8f98" font-family="system-ui,sans-serif" font-size="18" font-weight="500">Error Budget</text><text x="517" y="400" fill="#ffffff" font-family="system-ui,sans-serif" font-size="52" font-weight="500">99.4%</text><text x="517" y="446" fill="#9aa0a8" font-family="system-ui,sans-serif" font-size="18" font-weight="500">0 incidents blocking</text><rect x="830" y="276" width="310" height="210" rx="10" fill="#161718" stroke="#23252a" stroke-width="1"/><text x="862" y="328" fill="#8a8f98" font-family="system-ui,sans-serif" font-size="18" font-weight="500">Release Gate</text><text x="862" y="400" fill="#ffffff" font-family="system-ui,sans-serif" font-size="52" font-weight="500">Manual</text><text x="862" y="446" fill="#8a8f98" font-family="system-ui,sans-serif" font-size="18" font-weight="500">Auto-checked · Ready</text><rect x="140" y="528" width="220" height="56" rx="6" fill="#e4f222"/><text x="182" y="563" fill="#08090a" font-family="system-ui,sans-serif" font-size="20" font-weight="600">Publish Release</text></svg>',
  );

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
    case 'diagram':
      return {
        diagramKind: 'architecture',
        direction: 'LR',
        nodes: [
          { id: 'client', label: 'Browser / Agent', subtitle: 'HTTPS + WebSocket + MCP', kind: 'client', x: 40, y: 180, width: 220, height: 84, badge: 'Client' },
          { id: 'worker', label: 'Cloudflare Worker', subtitle: 'Hono API + MCP Router', kind: 'worker', x: 390, y: 180, width: 230, height: 84, badge: 'Edge' },
          { id: 'do', label: 'ArtifactDO', subtitle: 'SQLite + Hibernatable WS', kind: 'database', x: 760, y: 70, width: 230, height: 96, badge: 'SQLite', fields: ['meta', 'state_json', 'comments', 'form_responses'] },
          { id: 'r2', label: 'Cloudflare R2', subtitle: 'HTTP 206 Media Storage', kind: 'queue', x: 760, y: 270, width: 230, height: 84, badge: 'Private' },
          { id: 'sandbox', label: 'Sandbox Origin', subtitle: 'Strict CSP /render/:id', kind: 'service', x: 1120, y: 180, width: 220, height: 84, badge: 'Isolated' },
        ],
        edges: [
          { id: 'e1', source: 'client', target: 'worker', label: 'REST / WS / MCP', protocol: 'TLS 1.3' },
          { id: 'e2', source: 'worker', target: 'do', label: 'Durable State & SQL', protocol: 'RPC' },
          { id: 'e3', source: 'worker', target: 'r2', label: '206 Range Stream', protocol: 'R2' },
          { id: 'e4', source: 'worker', target: 'sandbox', label: 'CSP Render', protocol: 'HTML', dashed: true },
        ],
        flowSteps: [
          {
            id: 'flow-1',
            title: '1. Edge Ingestion & Auth',
            description: 'Browser or MCP coding agent authenticates at the Cloudflare Worker perimeter.',
            activeNodeIds: ['client', 'worker'],
            activeEdgeIds: ['e1'],
          },
          {
            id: 'flow-2',
            title: '2. Single-Artifact Durable Object',
            description: 'Writes commit atomically to per-artifact SQLite tables and broadcast over hibernatable WebSockets.',
            activeNodeIds: ['worker', 'do'],
            activeEdgeIds: ['e2'],
          },
          {
            id: 'flow-3',
            title: '3. R2 Media & Isolated Sandbox',
            description: 'Large media streams from R2 while HTML/App prototypes execute on the isolated sandbox origin.',
            activeNodeIds: ['worker', 'r2', 'sandbox'],
            activeEdgeIds: ['e3', 'e4'],
          },
        ],
      } satisfies DiagramData;
    case 'media':
      return {
        activeItemId: 'item-1',
        items: [
          {
            id: 'item-1',
            title: 'Workspace Telemetry — Before vs After Polish',
            kind: 'image',
            version: 'After (Signal)',
            url: SAMPLE_MEDIA_V2_SVG,
            compareUrl: SAMPLE_MEDIA_V1_SVG,
            compareLabel: 'Before (Legacy)',
            description:
              'Drag across the frame in A/B Compare to wipe between Before and After, or toggle Pin Comment to place a spatial review marker.',
          },
        ],
      } satisfies MediaData;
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
            description: 'Allow coding agents to drive dashboards, diagrams, reviews, boards, and polls.',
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
  mediaId: z.string().optional(),
  timecodeSec: z.number().nonnegative().optional(),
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
}).superRefine((p, ctx) => {
  if (Boolean(p.find) === Boolean(p.range)) ctx.addIssue({ code: 'custom', message: 'give find or range, not both' });
  // Line numbers belong to one version: a range is only safe against the version it was read from.
  if (p.range && p.baseVersion === undefined) ctx.addIssue({ code: 'custom', message: 'range needs baseVersion (--base <version>)' });
});
export type PatchRequest = z.infer<typeof PatchRequestSchema>;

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
]);
export type EditOp = z.infer<typeof EditOpSchema>;

export const OpsRequestSchema = z.object({
  base: z.number().int().positive().optional(),
  ops: z.array(EditOpSchema).min(1).max(200),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});
export type OpsRequest = z.infer<typeof OpsRequestSchema>;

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

export const DiagramPatchRequestSchema = z.object({
  nodes: z.array(DiagramNodeSchema).optional(),
  edges: z.array(DiagramEdgeSchema).optional(),
  flowSteps: z.array(DiagramFlowStepSchema).optional(),
  direction: z.enum(['LR', 'TB']).optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});

export const MediaUpsertItemRequestSchema = z.object({
  item: MediaItemSchema,
  setActive: z.boolean().optional(),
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

export const PlanTierSchema = z.enum(['free', 'maker', 'pro']);
export type PlanTier = z.infer<typeof PlanTierSchema>;

export interface PlanLimits {
  tier: PlanTier;
  name: string;
  priceMonthlyUsd: number;
  priceYearlyUsd: number;
  // Top-level pokkis only; children inside a canvas do not count (D-01).
  maxArtifacts: number;
  // Fair-use ceiling on children under one top-level pokki (D-01).
  maxChildrenPerPokki: number;
  maxStorageBytes: number;
  maxUploadBytes: number;
  retentionDays: number | null;
}

const MB = 1024 * 1024;
const GB = 1024 * MB;

export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  free: {
    tier: 'free',
    name: 'Free',
    priceMonthlyUsd: 0,
    priceYearlyUsd: 0,
    maxArtifacts: 15,
    maxChildrenPerPokki: 100,
    maxStorageBytes: 250 * MB,
    maxUploadBytes: 10 * MB,
    retentionDays: 14,
  },
  maker: {
    tier: 'maker',
    name: 'Maker',
    priceMonthlyUsd: 5,
    priceYearlyUsd: 48,
    maxArtifacts: 150,
    maxChildrenPerPokki: 10_000,
    maxStorageBytes: 5 * GB,
    maxUploadBytes: 50 * MB,
    retentionDays: null,
  },
  pro: {
    tier: 'pro',
    name: 'Pro',
    priceMonthlyUsd: 15,
    priceYearlyUsd: 144,
    maxArtifacts: 1000,
    maxChildrenPerPokki: 10_000,
    maxStorageBytes: 50 * GB,
    maxUploadBytes: 100 * MB,
    retentionDays: null,
  },
};

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  provider: string;
  plan: PlanTier;
  subscriptionStatus: string | null;
  currentPeriodEnd: number | null;
  createdAt: number;
}

export interface AccountUsage {
  plan: PlanTier;
  limits: PlanLimits;
  activeArtifacts: number;
  storageBytes: number;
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
}

export interface CliTokenSummary {
  id: string;
  name: string;
  prefix: string;
  lastUsedAt: number | null;
  createdAt: number;
}
