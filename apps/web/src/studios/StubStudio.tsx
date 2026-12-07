import type { ArtifactType, DocData, SheetData, SlidesData } from '@afa/shared';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface StubStudioProps {
  type: Exclude<ArtifactType, 'canvas'>;
  data: DocData | SheetData | SlidesData;
}

export function StubStudio({ type, data }: StubStudioProps) {
  if (type === 'doc') {
    const doc = data as DocData;
    return (
      <div className="h-full overflow-y-auto bg-zinc-50 p-8 dark:bg-zinc-950">
        <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-600 dark:text-indigo-300">
            Document Studio (Tiptap + Yjs + .docx export) is scheduled for Phase 3. Showing live Markdown preview.
          </div>
          <article className="prose prose-sm max-w-none dark:prose-invert">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {doc.markdown || '_Empty document_'}
            </ReactMarkdown>
          </article>
        </div>
      </div>
    );
  }

  if (type === 'sheet') {
    const sheetData = data as SheetData;
    return (
      <div className="h-full overflow-y-auto bg-zinc-50 p-6 dark:bg-zinc-950">
        <div className="mx-auto max-w-5xl space-y-4">
          <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-600 dark:text-indigo-300">
            Sheet Studio (Univer OSS + 500+ formulas + .xlsx export) is scheduled for Phase 4. Showing structured tab preview.
          </div>
          {sheetData.sheets.map((tab) => {
            const entries = Object.entries(tab.cells || {});
            return (
              <div
                key={tab.id}
                className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <h3 className="mb-3 text-sm font-semibold">{tab.name}</h3>
                {entries.length === 0 ? (
                  <p className="text-xs text-zinc-500">Empty sheet tab</p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-3">
                    {entries.map(([cell, val]) => (
                      <div
                        key={cell}
                        className="rounded border border-zinc-200 px-2.5 py-1.5 font-mono text-xs dark:border-zinc-800"
                      >
                        <span className="font-bold text-indigo-500">{cell}:</span>{' '}
                        {val.f ? `=${val.f}` : String(val.v ?? '')}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const slidesData = data as SlidesData;
  return (
    <div className="h-full overflow-y-auto bg-zinc-50 p-6 dark:bg-zinc-950">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-600 dark:text-indigo-300">
          Slides Studio (16:9 visual editor + Presenter Mode + .pptx export) is scheduled for Phase 5. Showing slide cards.
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {slidesData.slides.map((slide, idx) => (
            <div
              key={slide.id}
              className="aspect-video rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="mb-2 text-xs font-mono text-zinc-400">Slide {idx + 1}</div>
              <h4 className="text-base font-semibold">{slide.title || 'Untitled Slide'}</h4>
              {slide.notes && (
                <p className="mt-2 text-xs text-zinc-500">Notes: {slide.notes}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
