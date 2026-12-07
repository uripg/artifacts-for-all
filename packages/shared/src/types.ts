import { z } from 'zod';

export const ArtifactTypeSchema = z.enum(['canvas', 'doc', 'sheet', 'slides']);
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

export const CanvasNodeSchema = z.discriminatedUnion('kind', [
  HtmlCanvasNodeSchema,
  ImageCanvasNodeSchema,
  VideoCanvasNodeSchema,
  MarkdownCanvasNodeSchema,
  CodeCanvasNodeSchema,
]);
export type CanvasNode = z.infer<typeof CanvasNodeSchema>;
export type HtmlCanvasNode = z.infer<typeof HtmlCanvasNodeSchema>;
export type ImageCanvasNode = z.infer<typeof ImageCanvasNodeSchema>;
export type VideoCanvasNode = z.infer<typeof VideoCanvasNodeSchema>;
export type MarkdownCanvasNode = z.infer<typeof MarkdownCanvasNodeSchema>;
export type CodeCanvasNode = z.infer<typeof CodeCanvasNodeSchema>;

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

export const ArtifactDataSchema = z.union([
  CanvasDataSchema,
  DocDataSchema,
  SheetDataSchema,
  SlidesDataSchema,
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
            subtitle: 'Built with Artifacts for All',
            layout: 'title',
            elements: [],
          },
        ],
      } satisfies SlidesData;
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
});
export type ArtifactView = z.infer<typeof ArtifactSummarySchema>;

export const CreateArtifactRequestSchema = z.object({
  type: ArtifactTypeSchema,
  title: z.string().min(1).max(200),
  data: z.unknown().optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
});
export type CreateArtifactRequest = z.infer<typeof CreateArtifactRequestSchema>;

export const UpdateArtifactRequestSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  data: z.unknown().optional(),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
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

export const DocUpdateMarkdownRequestSchema = z.object({
  markdown: z.string(),
  mode: z.enum(['replace', 'append']).default('replace'),
  author: z.string().min(1).max(80).optional(),
  message: z.string().max(300).optional(),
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

export interface PeerPresence {
  clientId: string;
  name: string;
  color: string;
  role: 'viewer' | 'editor';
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
}
