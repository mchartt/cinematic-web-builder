# Alternative scripts

`kie-chain.py` comes from the original scroll-film skill and is kept as is for people using Kie.ai (Seedance or Veo
through Kie). It generates keyframes and clips in a chain but **does not run the checks**: after each clip run by hand

    python3 ../check-continuity.py <clip.mp4>
    python3 ../check-seam.py <previous-clip.mp4> <clip.mp4>

Before using it, check on the first seam that Kie really respects the start image (`references/playbook.md` §2a). The
reference engine remains fal with `generate-film.py`.
