# Slides

16:9 decks with five built-in themes, speaker notes, a presenter grid, HTML slides and PowerPoint export.

## Create and edit

```sh
pokki create slides --title "Q1 review" --file deck.json
pokki slides add <id> --file slide.json --index 2
pokki slides remove <id> <slideId>
pokki set <id> /slides/s1/notes "Open with the number."
```

Present with `F` (or `Ctrl/⌘+Enter`); `G` toggles the grid, `N` speaker notes, `←/→` move.

## Data shape

```json
{
  "theme": "dark",
  "slides": [
    {
      "id": "s1",
      "title": "Q1 review",
      "subtitle": "Growth and next steps",
      "notes": "Speaker notes here",
      "elements": [
        { "id": "e1", "kind": "text", "text": "Revenue up 24%", "x": 8, "y": 30, "w": 84, "h": 20, "fontSize": 48, "bold": true, "align": "left" },
        { "id": "e2", "kind": "bullets", "items": ["Self-serve", "Usage tiers"], "x": 8, "y": 55, "w": 60, "h": 30 }
      ]
    }
  ]
}
```

- **Themes**: `dark`, `light`, `indigo`, `emerald`, `warm` (or any string a design system provides).
- **Geometry**: element `x`, `y`, `w`, `h` are percentages (0 to 100) of the slide.
- **Element kinds**: `text`, `bullets`, `image` (`assetId`), `video`, `code` (`language`, `code`), `table` (`headers`, `rows`), `shape` (`rect rounded pill`, `fill`, `stroke`, `text`).
- **HTML slides**: give a slide an `html` string instead of `elements`.

## Export

`Ctrl/⌘+Shift+E`: PowerPoint (`.pptx`).
