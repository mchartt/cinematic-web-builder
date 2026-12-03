<!-- Source: https://web.dev/learn/css/blend-modes -->
<!-- Licence: CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Changes: converted to plain Markdown; site shortcodes replaced or removed. -->

> Imported open material. "Blend Modes" from https://web.dev/learn/css/blend-modes, by andybell. Licence: [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Snapshot: a64d870.

# Blend Modes

[Duotone](https://en.wikipedia.org/wiki/Duotone) is a popular color treatment for photography
which makes an image look like it is only made up of two contrasting colors:
one for highlights and the other for lowlights.
How do you do this with CSS though?

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/bGgvYMG)
</figure>

Using blend modes—and other techniques you have learned about,
such as [filters](../css/filters.md) and
[pseudo-elements](../css/pseudo-elements.md)—you can apply this effect to any image.

## What is a blend mode?

Blend modes are commonly used in design tools such as Photoshop
to create a compositional effect by mixing colors from two or more layers.
By changing how colors mix, you can achieve really interesting visual effects.
You can also use blend modes as a utility,
such as isolating an image that has a white background,
so it appears to have a transparent background.

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/dyNmJor)
</figure>

You can use most of the blend modes available in a design tool with CSS,
using the
[`mix-blend-mode`](https://developer.mozilla.org/docs/Web/CSS/mix-blend-mode) or the
[`background-blend-mode`](https://developer.mozilla.org/docs/Web/CSS/background-blend-mode) properties.
The `mix-blend-mode` applies blending to a whole element
and the `background-blend-mode` applies blending to the background of an element.

You use `background-blend-mode` when you have multiple backgrounds on an element
and want them all to blend into each other.

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/XWpEVGO)
</figure>

The `mix-blend-mode` affects the entire element,
including its pseudo-elements.
One use-case is in the initial example of a duotone image,
which has color layers applied to the element through its pseudo-elements.

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/bGgvYMG)
</figure>

Blend modes fall into two categories: separable and non-separable.
A separable blend mode considers each color component,
such as RGB, individually.
A non-separable blend mode considers all color components equally.

## Browser compatibility

### `mix-blend-mode`

*Browser support: see the MDN compatibility data for `css.properties.mix-blend-mode`.*

### `background-blend-mode`

*Browser support: see the MDN compatibility data for `css.properties.background-blend-mode`.*

## Separable blend modes

### Normal

This is the default blend mode and changes nothing about how an element blends with others.

### Multiply

The `multiply` blend mode is like stacking multiple transparencies on top of each other.
White pixels will appear transparent,
and black pixels will appear black.
Anything in between will multiply its luminosity (light) values.
This means lights get much lighter and darks,
darker—most often producing a darker result.

```css
.my-element {
  mix-blend-mode: multiply;
}
```
<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/vYgRdOy)
</figure>

### Screen

Using `screen` multiplies the *light* values—an inverse effect to `multiply`,
and will most often produce a brighter result.

```css
.my-element {
  mix-blend-mode: screen;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/JjELpYo)
</figure>

### Overlay

This blend mode—`overlay`—combines `multiply` and `screen`.
Base dark colors become darker and base light colors become lighter.
Mid-range colors, such as a 50% gray, are unaffected.

```css
.my-element {
  mix-blend-mode: overlay;
}
```
<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/BaprYom)
</figure>

### Darken

The `darken` blend mode compares the source image and backdrop image's dark color luminosity
and selects the darkest of the two.
It does this by comparing rgb values instead of luminosity (like `multiply` and `screen` would do),
for each color channel.
With `darken` and `lighten`, new color values are often created from this comparison process.

```css
.my-element {
  mix-blend-mode: darken;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/dyNmdGM)
</figure>

### Lighten

Using `lighten` does the exact opposite of `darken`.

```css
.my-element {
  mix-blend-mode: lighten;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/OJWvQNO)
</figure>

### Color dodge

If you use `color-dodge`, it lightens the background color to reflect the source color.
Pure black colors see no effect from this mode.

```css
.my-element {
  mix-blend-mode: color-dodge;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/abpYqpz)
</figure>

### Color burn

The `color-burn` blend mode is very similar to the `multiply` blend mode,
but increases contrast, resulting in more saturated mid-tones and reduced highlights.

```css
.my-element {
  mix-blend-mode: color-burn;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/gOgevmG)
</figure>

### Hard light

Using `hard-light` creates a vivid contrast.
This blend mode either screens or multiplies luminosity values.
If the pixel value is lighter than 50% gray, the image is lightened,
as if it were screened. If it is darker, it's multiplied.

```css
.my-element {
  mix-blend-mode: hard-light;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/ZELxreN)
</figure>

### Soft light

The `soft-light` blend mode is a less-harsh version of `overlay`.
It works in very much the same way with less contrast.

```css
.my-element {
  mix-blend-mode: soft-light;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/OJWvQmQ)
</figure>

### Difference

A good way to picture how `difference` works is a bit like how a photo negative works.
The `difference` blend mode takes the difference value of each pixel,
inverting light colors.
If the color values are identical, they become black.
Differences in the values will invert.

```css
.my-element {
  mix-blend-mode: difference;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/mdRxXwM)
</figure>

### Exclusion

Using `exclusion` is very similar to `difference`,
but instead of returning black for identical pixels,
it will return 50% gray, resulting in a softer output with less contrast.

```css
.my-element {
  mix-blend-mode: exclusion;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/JjELpmb)
</figure>

## Non-separable blend modes

You can think of these blend modes like HSL [color](../css/color.md) components.
Each takes a specific component value from the active layer and mixes it with other component values.

### Hue

The `hue` blend mode takes the hue of the source color
and applies it to the saturation and luminosity of the backdrop color.

```css
.my-element {
  mix-blend-mode: hue;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/BaprYGO)
</figure>

### Saturation

This works like `hue`,
but using `saturation` as the blend mode applies the saturation of the source color
to the hue and luminosity of the backdrop color.

```css
.my-element {
  mix-blend-mode: saturation;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/QWdmQoP)
</figure>

### Color

The `color` blend mode will create a color from the hue and saturation of the source color
and the luminosity of the backdrop color.

```css
.my-element {
  mix-blend-mode: color;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/jOyzZRo)
</figure>

### Luminosity

Lastly, `luminosity` is the inverse of `color`.
It creates a color with the luminosity of the source color and the hue and saturation of the backdrop color.

```css
.my-element {
  mix-blend-mode: luminosity;
}
```

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/zYNWWOK)
</figure>

## The `isolation` property

*Browser support: see the MDN compatibility data for `css.properties.isolation`.*

If you set the [`isolation`](https://developer.mozilla.org/docs/Web/CSS/isolation)
property to have a value of `isolate`,
it will create a new stacking context,
which will prevent it from blending with a backdrop layer.
As you learned in the [z-index module](../css/z-index.md), when you create a new stacking context,
that layer becomes the base layer.
This means that parent-level blend modes will no longer apply,
but elements inside of an element with `isolation: isolate` set can _still_ blend.

Note that this doesn't work with `background-blend-mode`
because the background property is already isolated.

<figure>
[Live demo on CodePen](https://codepen.io/web-dot-dev/pen/JjELLXy)
</figure>
