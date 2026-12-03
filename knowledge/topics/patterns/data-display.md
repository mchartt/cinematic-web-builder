---
title: Tables, charts, timelines and widgets
area: patterns
aliases: [data table, charts, data visualization, timeline, wizard, stepper, dashboard widgets, tabelle, tabella dei prezzi, grafici, confronto]
---
# Tables, charts, timelines and widgets

## Tables

Real `<table>` with `<caption>`, `<th scope>`. Right-align numbers with tabular figures; left-align
text. Zebra stripes or row rules, not both. Sticky header for long tables. On mobile: horizontal
scroll in a labelled region, or stack rows as cards with labels.

## Charts

- Choose by question: change over time → line; compare categories → bar (horizontal for long
  labels); part of whole (≤ 5 parts) → stacked bar; distribution → histogram; relation → scatter.
- Label directly instead of legends; start bars at zero; one highlight colour, rest neutral.
- Provide the data as a table or summary for screen readers; do not rely on colour alone.

## Timelines and steppers

Show order, current step and total. Wizards: one decision per step, back without data loss, summary
before submit.

## Dashboards

Exceptions first (what needs action), then trends, then detail. Charts earn their place with drill-down.

## Sources

- Păduraru (stats, charts, tables, timelines, wizards, widgets); the plugin's `dataviz` guidance;
  Cinematic UI app mode.
