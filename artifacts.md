**Claude Artifacts** (as of late 2026) are substantial, self-contained pieces of work that Claude creates and displays in a dedicated panel beside the conversation (instead of burying them in the chat). Anthropic’s official definition is: “anything Claude makes for you that you’d put in front of someone” — a design, animation, deck, document, spreadsheet, whiteboard, dashboard, or small interactive tool. You can edit it, return to it later, and share it via link.

### User Perspective: What You Can Do

**Creating them**
- Ask in any conversation (“make this a dashboard”, “build a budget spreadsheet”, “turn these notes into a deck”).
- Start from the Artifacts tab/gallery (`claude.ai/artifacts`) or choose a template.
- Claude often creates one automatically when the content is significant and self-contained (typically over ~15 lines), stands on its own without needing the surrounding chat, and is something you’re likely to edit, iterate on, or reuse.

**Available types / templates** (availability varies by plan):
- **Docs** — living documents you edit line-by-line (all plans, including Free).
- **Slides** — presentations you can present inside Claude or export (all plans).
- **Design** — mockups, one-pagers, landing pages, visuals (often using your design system; all plans).
- **Data** — dashboards and data stories with visible sources/queries (paid plans).
- **Sheets** (beta) — spreadsheets with formulas across tabs (paid plans).
- **Whiteboards** (beta) — shared boards for mapping ideas and workshops (paid plans).
- **Motion** (beta) — animated explainers and walkthroughs (Team & Enterprise).
- Custom artifacts: code, single-page HTML sites, SVG graphics, diagrams/flowcharts, React components, interactive tools, and small apps.

**Editing & interacting**
- The artifact opens in a side panel next to the chat.
- For template-based ones you can edit directly on the canvas (type in docs, edit slides, drag elements, change formulas — totals update live).
- You can always ask Claude to change anything, or highlight text and use “Edit with Claude”.
- Version history exists in many cases; you can also branch by editing earlier messages.
- Real-time collaboration is available on some types (see other people’s cursors, simultaneous edits, comments).

**Finding, sharing & exporting**
- Everything is saved in the Artifacts gallery so you can reopen it anytime, from any conversation.
- Private by default. Share via link with different access levels (viewer / commenter / editor). On Team/Enterprise, sharing is usually restricted to your organization unless an admin enables external sharing. On Free/Pro/Max/Ultra you can share more freely.
- Export options include PowerPoint, PDF, Word, Google Docs/Slides, Excel/CSV, MP4 (for Motion), HTML, zip, etc.
- Requires the “Create and edit files” / code execution capability to be enabled in settings.

**Advanced capabilities (mostly paid plans)**
- **Connectors / MCP**: Pull live data from tools like Salesforce, Google Drive, Slack, Asana, Calendar, etc. Data can refresh on load (often using the viewer’s own account).
- **Persistent storage**: Store data between sessions (personal or shared; size limits apply, roughly tens of MB + document counts).
- **AI-powered artifacts**: You can build mini-apps that call Claude themselves (quizzes, coaches, games, classifiers, etc.). Viewers sign in with their own Claude account; usage counts against *their* plan limits, not the creator’s. No API keys needed.
- Interactive connectors can open full tools alongside the artifact.

Legacy note: Artifacts created before ~16 September 2026 still work and can be shared, but new ones follow the current template/system model.

### Agent / Model Perspective

From Claude’s side (and especially in Claude Code), artifacts are a deliberate presentation and collaboration surface.

**In regular chat (claude.ai / Desktop / mobile)**
- Claude is instructed to prefer artifacts for substantial, self-contained, reusable content rather than dumping everything inline. It evaluates criteria such as length, independence from chat context, and likelihood of further editing.
- It generates the underlying content (Markdown, HTML/CSS/JS, React components, etc.) and the UI renders it live in the side panel.
- It can update an existing artifact by regenerating or modifying it (often reusing an identifier).
- For AI-powered ones, the artifact’s JavaScript can call back into Claude; responses stream into the running app.

**In Claude Code**
- The agent can proactively publish (or be asked to publish) session output as a live, interactive web page hosted on claude.ai.
- It builds the page from the full session context: your codebase, reasoning, and data pulled via MCP connectors.
- The page is typically a self-contained HTML (or Markdown) file with strict constraints (no real backend, limited external scripts via CSP, size limits).
- Updates republish to the **same URL** with version history; open pages refresh live.
- Viewers can leave comments; Claude can read and respond to them (especially when @-mentioned).
- It can also pull fresh connector data per viewer, save the full source locally, and handle design systems if defined in the project.

**Overall agent behavior**
- The model outputs structured content that the product surface turns into a rendered, interactive, persistent object.
- It treats the artifact as something the user (and collaborators) will own and iterate on, rather than pure conversational output.
- In both chat and Code, it can be steered explicitly (“make this a Claude Slides deck”, “publish this as an artifact”, “add a per-region breakdown and republish”).

In short: from the user’s side, Artifacts turn Claude’s output into polished, editable, shareable, and often interactive deliverables that live outside the chat. From the agent’s side, they are a structured way to present and continuously update substantial work — especially useful when visual or interactive form is clearer than terminal text or long chat replies.
