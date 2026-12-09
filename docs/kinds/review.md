# Review

A guided code-review walkthrough: unified and split diffs, narrative tour steps tied to line ranges, and inline comments. Use it to explain a change to a person before they read the diff.

## Create and edit

```sh
pokki create review --title "Auth refactor" --file review.json
pokki review upsert-file <id> --file file.json
```

## Data shape

```json
{
  "summary": "Moves session checks into middleware.",
  "baseRef": "main",
  "headRef": "feat/auth-middleware",
  "status": "in_review",
  "files": [
    {
      "path": "src/auth.ts",
      "language": "typescript",
      "status": "modified",
      "oldContent": "export const check = () => {}",
      "newContent": "export const check = (req) => req.session != null",
      "summary": "Checks the session instead of always passing."
    }
  ],
  "steps": [
    { "id": "t1", "title": "Start here", "body": "The check now reads the session.", "filePath": "src/auth.ts", "lineStart": 1, "lineEnd": 1 }
  ]
}
```

- `status`: `draft in_review approved changes_requested`.
- File `status`: `added modified deleted renamed`. Give the full old and new content; Pokki computes the diff.
- Steps are the tour: ordered, each optionally pointing at a file and line range.

## Reading

`pokki get <id>` prints files with their status and a `{#step-<id>}` line per tour step.
