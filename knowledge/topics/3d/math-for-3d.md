---
title: The mathematics behind 3D on the web
area: 3d
aliases: [math, mathematics, linear algebra, matrix, matrices, transform, transformation, quaternion, euler angles, gimbal lock, slerp, lerp, interpolation, easing, spring, damping, ode, euler method, aliasing, mipmap, nyquist, fourier, pca, bounding box, monte carlo, matematica, trasformazioni, matrici, quaternioni, interpolazione, molla, aliasing]
---
# The mathematics behind 3D on the web

Enough maths to reason about what three.js and Blender do, and to choose correctly when they offer options.

## Transforms: matrices

Every object has a 4×4 model matrix built from translation, rotation and scale (homogeneous
coordinates let translation be a matrix product). A vertex reaches the screen through
`projection × view × model × v`. Consequences:

- Order matters: three.js composes scale, then rotation, then translation (`Object3D.matrix`).
  A parent's transform multiplies its children's.
- Non-uniform scale skews normals; that is why normals use the inverse-transpose matrix, and why
  scale is applied in Blender before export (`modelling-and-topology.md`).
- The camera frustum (field of view, near and far planes) defines what is drawn; a near plane too
  close wastes depth precision and causes flicker (Tazetdinov, ch. 5 and 9).

## Rotations: Euler angles and quaternions

Euler angles are easy to read but suffer gimbal lock: two axes align and one degree of freedom is
lost. Quaternions represent any rotation without that problem and interpolate smoothly
(Tazetdinov, ch. 5, "Quaternion of the object"). In three.js: set `rotation` for simple poses,
use `quaternion.slerp` (spherical linear interpolation) to blend orientations, and `lookAt` to aim.

## Interpolation and easing

- `lerp(a, b, t) = a + (b − a)·t` for positions and colours (colours in linear space).
- `slerp` for rotations: constant angular speed along the shortest arc.
- Easing maps time to progress: ease-out (fast then slow) for arrivals, ease-in-out for camera moves.
- Frame-rate independent smoothing: `x += (target − x) · (1 − e^(−k·dt))`, not a fixed factor per frame.

## Springs and the integration step

A camera that follows the pointer or the scroll is a damped spring:
`x'' = −k(x − target) − c·x'`. Solving it frame by frame is numerical integration of an ODE.
Forward Euler is first order and becomes unstable when the step is large compared to the system's
time scale (Chen and Moser, ch. 4.4: forward Euler, error convergence, instability in stiff systems).
In practice: use semi-implicit (symplectic) Euler — update velocity first, then position — clamp
`dt` to about 1/30 s after a hidden tab, or use the closed-form exponential smoothing above.

## Sampling, aliasing and mipmaps

A texture is a sampled signal. When a texture is drawn smaller than its resolution, frequencies above
the Nyquist limit fold back as moiré and shimmer (Chen and Moser, ch. 5.1, Fourier methods).
Mipmaps are pre-filtered smaller copies chosen per pixel (Tazetdinov, ch. 10, "MipMap filter":
`LinearMipmapLinearFilter`); anisotropic filtering keeps textures sharp at grazing angles
(`texture.anisotropy = 8`). The same reasoning explains MSAA for edges and why procedural noise
needs its scale matched to the object size.

## Framing a model: principal axes

The principal components of a model's vertex positions give its main axes (Chen and Moser,
ch. 3.2, PCA): the first axis is the direction of largest extent. Use them to orient an oriented
bounding box, to choose a default camera that shows the longest side, or to check that an imported
model is upright. For framing alone, the axis-aligned `Box3` and its bounding sphere are enough:
distance = radius / sin(fov/2).

## Monte Carlo and render noise

Path tracing averages random light paths; the error of a Monte Carlo estimate falls as 1/√N
(Chen and Moser, ch. 2.3). Doubling quality costs four times the samples; denoisers are the cheaper
route (`lighting-and-rendering.md`).

## Units

glTF and three.js use metres. Dimensional analysis (Chen and Moser, ch. 5.2) is the habit of
checking units: a light falloff, a camera distance or a physics gravity off by 100 means a model in centimetres.

## Sources

- Tazetdinov, *3D Web Development with Three.js and Next.js*, ch. 5 (3D fundamentals, transforms,
  quaternions, frustum), ch. 9 (camera), ch. 10 (mipmaps, filtering), ch. 12 (animation).
- Chen and Moser, *Applied Mathematics Toolkit* (CRC, 2026), ch. 2.3 (Monte Carlo, importance
  sampling), ch. 3.2 (PCA), ch. 4.1 and 4.4 (ODEs, forward Euler, stiffness), ch. 5.1 (Fourier
  methods), ch. 5.2 (dimensional analysis).
- three.js documentation: Object3D, Quaternion, MathUtils (damp), Texture filtering.
