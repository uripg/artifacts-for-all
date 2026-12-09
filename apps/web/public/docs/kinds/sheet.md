# Sheet

A multi-tab spreadsheet with a formula engine (500+ functions), cell styles, live cursors and Excel/CSV import and export.

## Create and edit

```sh
pokki create sheet --title "Budget" --file budget.json
pokki sheet set <id> --sheet "Budget" --csv ./actuals.csv
pokki sheet set <id> --sheet "Budget" --cells '{"D2":{"f":"=SUM(B2:C2)","s":{"bold":true}}}'
pokki set <id> /sheets/s1/cells/A1/v 42
```

## Data shape

```json
{
  "sheets": [
    {
      "id": "s1",
      "name": "Budget",
      "cells": {
        "A1": { "v": "Item", "s": { "bold": true, "bg": "#222" } },
        "B1": { "v": "Plan", "s": { "bold": true } },
        "A2": { "v": "Infra" },
        "B2": { "v": 4200, "s": { "numFmt": "#,##0" } },
        "B3": { "f": "=SUM(B2:B2)" }
      },
      "columnWidths": { "A": 160, "B": 100 }
    }
  ]
}
```

| Cell field | Meaning |
| --- | --- |
| `v` | Value: string, number or boolean |
| `f` | Formula, e.g. `=SUM(A1:A9)` (a cell has `v` or `f`) |
| `s` | Style: `bold`, `italic`, `bg`, `color`, `numFmt`, `align` (`left center right`) |

Cell keys are A1 notation. `columnWidths` is keyed by column letter.

## Import and export

`.xlsx` and `.csv` import and export in the web app. From the CLI, `--csv` writes a tab from a CSV file.

## Reading

`pokki get <id>` prints each tab as a compact table headed `{#sheet-<tabId>}`; read one tab with `pokki get <id> --path sheet-s1`.
