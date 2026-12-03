# Finishing: the parts that decide whether it looks expensive

The film is half the work. These problems can ruin a strong shoot: read them before writing the page.

## 1. The film head

Generated films often open on a shot that does not move yet: it reads as a cut inside the film itself, and it is the
first thing everyone sees.

Look at the first second and a half frame by frame:

```bash
ffmpeg -v error -i film/master-desktop.mp4 -vf "select='lt(n,37)',scale=320:-1,tile=6x6" -frames:v 1 head.jpg
```

Open `head.jpg` (36 thumbnails in a grid) and find the first frame already moving. Then re-run assembly with
`--trim-start <seconds>` (frame / 24): `film.json` updates itself. **Same trim for desktop and phone**, so the same
page position shows the same moment of the journey (`--compare-with` checks it).

## 2. Legibility over footage

A film goes from highlights to near black in one scroll: text must stay readable on every frame.

```css
.site-header { color: #fff; }
.brand-name, .site-nav a { text-shadow: 0 1px 22px rgba(0, 0, 0, 0.55); }
.site-header::before {            /* soft veil: text never sits on bare film */
  content: ""; position: absolute; inset: 0 0 auto 0; height: 180%; z-index: -1;
  background: linear-gradient(to bottom, rgba(8, 4, 2, 0.62), rgba(8, 4, 2, 0));
}
.site-header--on-light { color: #14110f; }   /* toggled by the adaptive header */
.beat::before {                   /* radial veil under each overlaid text */
  content: ""; position: absolute; z-index: -1; inset: -70% -24% -70% -14%;
  background: radial-gradient(60% 58% at 22% 50%, rgba(6, 3, 1, 0.72), rgba(6, 3, 1, 0.42) 45%, transparent 78%);
}
```

White, not cream: cream over bright footage looks dirty. Check with two screenshots: the brightest and the darkest
frame of the film. (These overlay colours are decorative veils; the token hook does not flag shadows and gradients.)

## 3. The page below the film

A film can look cinematic and then collapse into a pile of identical text blocks. Minimums for each section below
the film:

- **presence**: `min-height: min(92vh, 900px)`, content vertically centred;
- **scale contrast**: in each section ONE element much larger than the others;
- **entrance**: rise and fade on entering the screen, staggered ~90 ms between children, disabled with reduced motion;
- **the main call to action is the most confident element of the page**: a real button (rest, hover, pressed, visible focus), not a text link;
- **never reuse a film frame** as an image below the film (the copy check blocks it): the ending loses power.

## 4. Real logos

If the brand exists, use **its** logo, asked from the person or taken from their site with permission. Hand-drawing an
existing mark never comes out right. If the logo is black and the site dark, recolour it keeping transparency (`assets`
has the recipe). Without a logo: the name in live text with the brand font.

## 5. The phone is another film, not a narrower one

A 16:9 film on a vertical phone loses the subject at the sides. Choices, in order:

1. **true vertical variant** (9:16, same journey and grading): best, costs a second film;
2. the engine's **automatic adaptation** (`fit: 'adaptive'`): fills while the crop stays under 22%, then shows the whole
   film with seam-coloured bars.

The engine switches variant on rotation and frees the previous variant's memory.

## 6. Verify without fooling yourself

- A screenshot of a hidden or 0-wide window is black: the check script prints the window width and the canvas size; if
  they are 0, the page did not mount, it is not "black".
- Three scroll positions must give three different images: if not, the film does not scroll.
- Check **both** sizes (1440×900 and 390×844) every time the film or layout changes.
