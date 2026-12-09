# Dashboard

KPI cards, SVG charts, global filters, sortable tables and Markdown notes over datasets. Every widget can cite where its numbers come from.

## Create and edit

```sh
pokki create dashboard --title "Weekly KPIs" --file kpis.json
pokki dashboard upsert-widget <id> --file widget.json
pokki set <id> /widgets/w1/value '"$12.4k"'
```

**Give every widget a `source`**: where the numbers come from, such as `"Stripe MRR via SQL on billing.invoices, as of 2026-12-01"`. Viewers see it on hover, and it is the first thing a reviewer asks for.

## Data shape

```json
{
  "subtitle": "Week 49",
  "filters": [{ "id": "f1", "label": "Region", "column": "region", "options": ["EMEA", "AMER"], "selected": "EMEA" }],
  "datasets": [
    {
      "id": "d1",
      "name": "Revenue",
      "columns": ["week", "region", "mrr"],
      "rows": [{ "week": "W48", "region": "EMEA", "mrr": 12100 }, { "week": "W49", "region": "EMEA", "mrr": 12400 }]
    }
  ],
  "widgets": [
    { "id": "w1", "kind": "kpi", "title": "MRR", "value": "$12.4k", "delta": "+2.5%", "trend": "up", "span": 1, "source": "Stripe, as of 2026-12-08" },
    { "id": "w2", "kind": "chart", "title": "MRR by week", "chartType": "line", "datasetId": "d1", "xKey": "week", "yKeys": ["mrr"], "span": 3, "source": "billing.invoices" },
    { "id": "w3", "kind": "table", "title": "Rows", "datasetId": "d1", "columns": ["week", "mrr"] },
    { "id": "w4", "kind": "markdown", "content": "Churn is flat." }
  ]
}
```

| Widget | Fields |
| --- | --- |
| `kpi` | `title`, `value`, `delta`, `trend` (`up down flat`), `subtitle` |
| `chart` | `title`, `chartType` (`line bar area pie scatter`), `datasetId`, `xKey`, `yKeys[]`, `colors[]` |
| `table` | `title`, `datasetId`, `columns[]` |
| `markdown` | `content`, optional `title` |

All widgets take `span` (1 to 4 columns) and `source` (up to 500 characters). Row values are string, number, boolean or null.

## Live data

A dataset can fetch its rows server-side when the dashboard opens: `{"id":"d1","name":"Revenue","live":{"url":"https://example.com/revenue.json"}}`. If the endpoint needs a secret, store it so it never reaches the browser:

```sh
echo -n "Bearer sk-…" | pokki live-secret set <id> d1 --header Authorization
pokki live-secret remove <id> d1
```

The URL must be https. The secret stays in the pokki's server storage.

## Reading

`pokki get <id>` prints KPIs, chart definitions and each dataset as a CSV block with `{#widget-…}` and `{#dataset-…}` addresses.
