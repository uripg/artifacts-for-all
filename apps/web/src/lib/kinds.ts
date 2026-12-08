import type { ArtifactType } from '@afa/shared';

export interface KindInfo {
  type: ArtifactType;
  /** Marketing name, as on the landing page. */
  label: string;
  /** Short name, as on canvas nodes and menus. */
  short: string;
  hint: string;
  desc: string;
}

/** Every kind of Pokki, in landing-page order. One source for copy across the app. */
export const KINDS: KindInfo[] = [
  { type: 'canvas', label: 'Infinite Canvas', short: 'Canvas', hint: 'Portal to nested board', desc: 'Multi-page artboards embedding docs, sheets, dashboards, boards, and sandboxed HTML as live connected sub-Pokkis.' },
  { type: 'doc', label: 'Document', short: 'Doc', hint: 'Structured markdown spec', desc: 'Collaborative rich-text & Markdown editor with real-time presence, selections, and .docx export.' },
  { type: 'sheet', label: 'Sheet', short: 'Sheet', hint: 'Formulas & live grid', desc: 'Multi-tab spreadsheet powered by 500+ formulas, cell styles, live cursors, and Excel export.' },
  { type: 'slides', label: 'Slides', short: 'Slides', hint: 'Visual deck & notes', desc: '16:9 interactive presentation studio with speaker notes, presenter grid, and PowerPoint export.' },
  { type: 'app', label: 'Interactive App', short: 'App', hint: 'Sandboxed HTML/JS app', desc: 'Multi-file HTML/CSS/JS sandbox with viewport switcher, state presets, console stream, and DOM picker.' },
  { type: 'dashboard', label: 'BI Dashboard', short: 'Dashboard', hint: 'KPIs & SVG charts', desc: 'KPI cards, interactive SVG charts, global filters, and sortable tables.' },
  { type: 'review', label: 'Code Review', short: 'Review', hint: 'Diffs & inline critique', desc: 'Guided PR diff walkthrough combining unified/split diffs, narrative tour steps, and line-range comments.' },
  { type: 'diagram', label: 'System Diagram', short: 'Diagram', hint: 'Flow & architecture map', desc: 'Auto-layouted architecture, ERD, and state graphs with animated Play Flow tracing and Mermaid export.' },
  { type: 'media', label: 'Media Room', short: 'Media', hint: 'A/B frames & timeline', desc: 'Frame-accurate video/audio scrubber backed by R2 HTTP 206 streams, A/B compare slider, and spatial pins.' },
  { type: 'board', label: 'Task Board', short: 'Board', hint: 'Kanban & priority list', desc: 'Kanban board, grouped list table, and roadmap timeline with quick-add & checklists.' },
  { type: 'form', label: 'Form & Poll', short: 'Form', hint: 'Intake & live responses', desc: 'Shareable decision poll or sign-off form persisting responses inside the Pokki Durable Object in real time.' },
];

export const KIND_MAP = Object.fromEntries(KINDS.map((k) => [k.type, k])) as Record<ArtifactType, KindInfo>;
