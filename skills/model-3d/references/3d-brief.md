# docs/3d.md template

Copy into the project as `docs/3d.md` and fill it during the model-3d phases.

```markdown
# 3D on the site

## 1. Why 3D
- Visitor question the 3D answers:
- Page and position; size on desktop / phone; camera angles allowed; scroll behaviour:
- Lighter media considered (poster, video, CSS 3D, model-viewer) and why they are not enough:

## 2. Objects
| id | object | real size (m) | materials | real product? | page |
|---|---|---|---|---|---|

## 3. Lane per object
| id | lane (Blender / AI + clean-up / licensed / client CAD) | why | cost | licence |
|---|---|---|---|---|

## 4. Look
- Light (environment, key, fill, rim), lens, tone mapping (same in Blender and page):
- Poster: file, size, samples, alt text:

## 5. Budgets and variants
| id | tier | file | MB | triangles | max texture | codec | check-3d-budget |
|---|---|---|---|---|---|---|---|
- Trade-off chosen (Pareto: variants tried, sizes, quality) and why:
- CSP change needed (WebAssembly decoders): yes / no

## 6. Verification
- FPS median while turning: desktop __ (device) / phone __ (device)
- Reduced motion, keyboard, no-WebGL fallback, CLS: ok / issues
- 3d-artist review: date, open findings

## 7. Measuring impact
- Hypothesis, primary metric, guardrails, per-device analysis, sample size, dates:
```
