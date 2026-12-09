# Form

A decision poll, intake form or sign-off. Responses are stored in the pokki's Durable Object and appear live.

## Create and read responses

```sh
pokki create form --title "Pick a launch date" --file form.json
pokki form responses <id>
```

## Data shape

```json
{
  "description": "Vote by Friday.",
  "mode": "poll",
  "submitLabel": "Submit Response",
  "allowMultiple": false,
  "closed": false,
  "fields": [
    { "id": "date", "kind": "single_choice", "label": "Launch date", "required": true, "options": ["Sept 12", "Sept 19"] },
    { "id": "why", "kind": "textarea", "label": "Anything we missed?" }
  ]
}
```

- `mode`: `form poll signoff`.
- Field `kind`: `single_choice multi_choice text textarea rating boolean`. Choices use `options[]`.
- `closed: true` stops new responses.

## Responses

Each response is `{ id, respondent, answers: { <fieldId>: value }, createdAt }` (respondent up to 80 characters; values are string, string[], number or boolean). Anyone with the link can submit while the form is open (rate limited). Only people who can edit or own the pokki can list or delete responses: `GET/DELETE /api/v1/artifacts/:id/form/responses`.
