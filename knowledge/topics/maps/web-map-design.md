---
title: Interactive web map design
area: maps
aliases: [web maps, cartography, maplibre, leaflet, choropleth, symbology, map ux, mappa interattiva, mappa nel sito, segnaposti]
---
# Interactive web map design

## Process

1. **Purpose and audience first**: what should a person know or decide after using the map?
2. **Data**: source, licence, accuracy, update cadence, privacy (never expose precise locations of
   vulnerable people); clean and simplify geometry; choose projection (Web Mercator distorts area:
   use equal-area for thematic comparison when the library allows).
3. **Visual plan**: basemap restraint (muted, few labels), visual hierarchy (thematic layer on top),
   legend, title, source and date.
4. **Interface plan**: which interactions earn their place (pan/zoom, filter, search, time slider,
   popups); say no to the rest.
5. **Build**: MapLibre GL JS (vector, open) or Leaflet (raster/simple); tiles from a provider with
   a licence for your traffic; lazy-load the map below the fold.
6. **Critique and maintain**: test with users; data refresh pipeline; broken tile monitoring.

## Thematic representation

Choropleth only for rates/normalised data (never raw counts on areas of different size); graduated
or proportional symbols for counts; dot density for distribution; flow lines for movement; small
multiples or a time slider for change over time. Classify with quantiles/natural breaks; 5–7 classes.

## Colour and type on maps

Sequential palettes for ordered data, diverging for data around a meaningful midpoint, qualitative
for categories (≤ 8); colour-blind safe; labels with halos for legibility; type hierarchy by
feature importance.

## Accessibility

Provide the information outside the map too (list, table, search by address); keyboard pan/zoom;
popups reachable by keyboard; don't rely on colour alone.

## Sources

- Ian Muehlenhaus, *Prompt Cartography: Interactive Web Map Design with LLMs* (purpose first,
  pipelines, critique, symbology, thematic representation, change over time, interactivity,
  maintenance). See [reading guide](../../library/prompt-cartography.md).
