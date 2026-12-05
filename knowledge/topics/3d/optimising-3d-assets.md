---
title: Optimising 3D assets as a decision problem
area: 3d
aliases: [optimisation, optimization, trade-off, quality vs size, pareto, pareto front, knapsack, dynamic programming, bisection, budget allocation, simplify ratio, texture resolution choice, lod choice, ottimizzazione, compromesso, qualita peso, frontiera di pareto, zaino, allocare il budget]
---
# Optimising 3D assets as a decision problem

"Make it ultra-realistic and fast" has two objectives that conflict. Treat it as an optimisation
problem with explicit variables, objectives and constraints, and the compromise becomes a number
you can show the person instead of a feeling.

## Variables, objectives, constraints

- **Variables** per asset: texture size (512–4096), simplify ratio (0–1), codec, number of maps, LOD distances.
- **Objectives**: visual quality (higher), bytes and GPU memory and frame time (lower).
- **Constraints**: the tier budgets (`gltf-web-pipeline.md`), the FPS targets.

## 1. Pareto front: show the honest compromise

A variant is Pareto-optimal if no other variant is both lighter and better looking
(Kochenderfer and Wheeler, ch. 15.1). Render each candidate (for example 4096/2048/1024/512 px ×
three simplify ratios), measure size and quality, keep only the non-dominated ones, and show the
person that frontier. Quality can be SSIM or a perceptual metric of a render against the 4K source
render, or a reviewer's score.

Two ways to pick a point (Kochenderfer and Wheeler, ch. 15.2–15.3):
- **Constraint method**: minimise size subject to quality ≥ threshold (or maximise quality subject to
  size ≤ budget). The plugin's default: budgets are constraints.
- **Weighted sum**: minimise `w·size − (1 − w)·quality`. Simple, but it cannot reach points in
  non-convex parts of the frontier; prefer the constraint method.

## 2. Bisection: hit a triangle budget exactly

Triangle count after simplification grows monotonically with the simplify ratio, so the largest
ratio that fits the budget is found by bisection (Kochenderfer and Wheeler, ch. 3.7): halve the
interval eight times and the ratio is known within 0.4%. `optimize-model.mjs` does this per tier.

## 3. Knapsack: share one budget among many assets

A page with several models must choose one variant per model so the total stays within the byte
budget and the value (importance × quality) is maximal: a multiple-choice knapsack. Solve it
exactly with dynamic programming over the budget in 10 KB steps (Kochenderfer and Wheeler, ch.
22.5, knapsack by dynamic programming). `allocate-3d-budget.mjs plan.json` prints the choice; a
poster variant (0 triangles, ~100 KB, low quality) guarantees a feasible solution.

## 4. Tuning continuous parameters

Exposure, light intensities or roughness scale can be tuned against a reference photograph by
minimising an image difference. With few parameters and no gradient, use a direct method such as
Nelder-Mead (ch. 7.5) or a space-filling sampling plan (ch. 16) to explore first. Usually a human
eye is cheaper: use this only for batch jobs (many products, same studio).

## Do / Don't

- Do measure quality on the device-sized render, not on the 4K texture.
- Do record the chosen point and the rejected neighbours in `docs/3d.md`.
- Don't optimise the number that is easy to measure (file size) while the binding constraint is
  another (GPU memory on phones, frame time).

## Sources

- Kochenderfer and Wheeler, *Algorithms for Optimization*, 2nd ed. (MIT Press), ch. 3.7
  (bisection), ch. 7.5 (Nelder-Mead), ch. 15 (multiobjective: Pareto, constraint and weight
  methods), ch. 16 (sampling plans), ch. 22.5 (dynamic programming, knapsack).
- Straccia, *Interactive Web Development with Three.js and A-Frame*, ch. 4 (what to optimise in a 3D asset).
