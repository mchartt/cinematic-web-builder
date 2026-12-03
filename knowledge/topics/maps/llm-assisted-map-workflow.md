---
title: LLM-assisted map and data-visual workflows
area: maps
aliases: [prompt cartography, llm maps, prompt workflow, critique pipeline, rag for design, mappa con intelligenza artificiale]
---
# LLM-assisted map and data-visual workflows

## Directive prompting

Treat prompts as design artifacts: state purpose, audience, data, constraints, form, style rules,
interactions, and what the map must **not** do. Structure beats clever wording. Keep prompts in the
repo next to the code they produced.

## Pipelines

Data engineering → visual planning → interface planning → build → constant critique → maintenance.
At each step, ask the model to critique against explicit rules (legend present, classes sensible,
colour-blind safe, source cited) and fix before moving on.

## Defaults to fight

LLMs reach for the same basemap, rainbow palettes, raw-count choropleths, cluttered popups and
generic titles. Name the default you reject in the prompt.

## Retrieval

Give the model your rules as retrievable notes (this knowledge base is one) rather than hoping it
remembers; chunk by decision, not by page.

## Sources

- Muehlenhaus, *Prompt Cartography* (prompt director mindset, directive prompting, knowledge recall
  with retrieval, critique pipeline, LLM defaults). Synthesised in our words.
