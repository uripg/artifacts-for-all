# Board

Kanban board, grouped table and roadmap timeline over the same cards, with checklists, priorities, assignees and dates.

## Create and edit

```sh
pokki create board --title "Sprint 12" --file board.json
pokki board add-card <id> --title "Fix login" --column in_progress --priority high --assignee Ana
pokki board move <id> <cardId> done
pokki set <id> /cards/c2/priority '"urgent"'
```

Default columns on a new board: `backlog`, `in_progress`, `review`, `done`.

## Data shape

```json
{
  "defaultView": "kanban",
  "columns": [
    { "id": "backlog", "title": "Backlog" },
    { "id": "in_progress", "title": "In progress", "limit": 3 },
    { "id": "done", "title": "Done", "color": "#5ee08a" }
  ],
  "cards": [
    {
      "id": "c1",
      "columnId": "backlog",
      "title": "Fix login",
      "description": "Session cookie expires early.",
      "priority": "high",
      "assignee": "Ana",
      "labels": ["bug"],
      "checklist": [{ "id": "k1", "text": "Repro", "done": true }],
      "startDate": "2026-12-09",
      "dueDate": "2026-12-12",
      "linkedArtifactUrl": "https://pokki.me/p/…",
      "order": 0
    }
  ]
}
```

`priority`: `low medium high urgent`. `defaultView`: `kanban table timeline`. A column's `limit` is a WIP limit.

## Reading

`pokki get <id>` prints each column with its cards as one line each (`{#column-…}`, `{#card-…}`) plus metadata. Cards in a missing column appear under "Unfiled".
