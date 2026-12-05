---
title: Measuring whether 3D helps: experiments and metrics
area: 3d
aliases: [a/b test, ab test, experiment, randomized controlled trial, rct, conversion, uplift, kpi, metrics, analytics, causal, treatment effect, heterogeneous effect, standard error, confidence interval, false discovery rate, bootstrap, misurare, impatto, conversioni, esperimento, test a/b, vale la pena il 3d]
---
# Measuring whether 3D helps: experiments and metrics

A 3D viewer is a bet: more engagement and conversion against slower pages and more bounce on weak
devices. Measure it like any product change, with a randomised experiment.

## The experiment

1. **Hypothesis and primary metric** written before launch, in `docs/goals.md`: e.g. "the 3D
   viewer raises add-to-cart rate on product pages". One primary metric; others are secondary.
2. **Randomise visitors**, not page views, into poster-only (control) and 3D (treatment). A
   randomised controlled trial is the reliable way to estimate the counterfactual (Taddy et al.,
   ch. 5.2). Use a stable hash of an anonymous ID; respect consent rules (`security/privacy-gdpr-cookies.md`).
3. **Estimate the effect** as the difference in means with its standard error and a 95% interval
   (Taddy et al., ch. 2, frequentist uncertainty; ch. 5.2). For rates: SE = √(p₁(1−p₁)/n₁ + p₀(1−p₀)/n₀).
4. **Reduce variance with pre-treatment covariates** (device, returning visitor, traffic source)
   through regression adjustment (Taddy et al., ch. 5.3): same unbiased effect, tighter interval.
5. **Look for heterogeneous effects by device**: 3D can help on desktop and hurt on phones
   (Taddy et al., ch. 6.3, heterogeneous treatment effects). Report per tier; a per-tier decision
   (3D on desktop, poster on phone) is a legitimate outcome.
6. **Many metrics, few false wins**: when you test several metrics or segments, control the false
   discovery rate with Benjamini–Hochberg (Taddy et al., ch. 2.2).
7. **Uncertainty without formulas**: bootstrap the difference by resampling visitors (Taddy et al., ch. 2.3).

## Metrics

| Kind | Metric |
|---|---|
| Primary (business) | conversion or lead rate on the page with 3D |
| Engagement | share of visitors who interact (drag, AR button), time with the viewer visible |
| Guardrails (must not get worse) | LCP and INP p75 per device (RUM), bounce rate, JS errors, 3D load failures |
| Technical | FPS median while interacting, tier served, time to first 3D frame |

## Sample size

To detect an absolute uplift δ on a base rate p with 80% power at 5% significance, each arm needs
about n ≈ 16·p(1−p)/δ². Example: p = 3%, δ = 0.6 points → n ≈ 13,000 visitors per arm. Small sites
rarely reach this: then decide on guardrails and qualitative feedback and say so.

## Do / Don't

- Do fix duration in advance (full weeks) and do not stop when the curve looks good.
- Do log the tier served and failures; an effect averaged over failed loads is not the effect of 3D.
- Don't compare before/after periods without a control: seasonality is not causality (Taddy et al., ch. 5–6).

## Sources

- Taddy, Hendrix and Harding, *Modern Business Analytics* (McGraw Hill), ch. 2 (uncertainty, FDR,
  bootstrap), ch. 5 (randomised controlled trials, regression adjustment, design of experiments),
  ch. 6 (heterogeneous treatment effects, controls).
- `seo-content/content-strategy-and-analytics.md`, `performance/core-web-vitals.md`.
