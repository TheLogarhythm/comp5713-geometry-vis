# Computational Geometry Vis

[Open the course map](https://thelogarhythm.github.io/comp5713-geometry-vis/)

An interactive companion to [HKUST COMP5713 Computational Geometry](https://researchportal.hkust.edu.hk/en/courses/2026-27-fall-comp5713-computational-geometry/), taught by [Professor Siu-Wing Cheng](https://www.cse.ust.hk/~scheng/) in Fall 2026. The site covers 19 lectures and 30 interactive examples. Each lecture has an annotated reading guide, proof ideas and page references to the original course note. All 26 [review problems](https://thelogarhythm.github.io/comp5713-geometry-vis/#/exercises?set=review) include a hint and a worked solution. The 14 companion exercises also include full prompts, independent hints and worked solutions.

[Contributing](CONTRIBUTING.md) · [Credits](CREDITS.md)

## Run locally

Use Node.js 24. From this directory:

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To serve the production build, run `npm run build` followed by `npm run preview`.

The sun and moon control in the header switches between light and dark appearances. The first visit follows your system setting. An explicit choice is saved in the current browser and applies across all examples.

## Explore

The course map opens a chapter for each numbered note (01–08 and 10–20). Open **Examples** for the searchable algorithm index. Each example opens with a hand-traceable **Simple case**. Select **Challenge case** for a larger input. Tree and history diagrams follow the timeline. On large diagrams, **Fit whole diagram** shows the full structure and **Read at full size** restores readable labels. Exercise links open the matching introductory preset when one exists.

- **2D Convex Hull** shows one insertion removing five consecutive candidates from a 22-site upper-chain scan.
- **k-d Tree Range Search** compares a compact box and a thin strip over 32 sites. Both report eight points, with different search costs.
- **Delaunay Edge Flip** starts with a four-site incircle test. Its challenge follows a 15-site triangulation through a sequence of legalizations.
- **Paraboloid lifting**, **minimum enclosing ball**, and **3D convex hull** use a lazily loaded Three.js view. Drag to orbit, zoom or reset the camera. Browsers without a WebGL 2 context show a rotatable projected diagram.

The timeline coordinates the geometry, current state and pseudocode. Use the labeled event button to skip to the next crossing, flip, pop or other algorithm decision. The TypeScript tab shows implementation source. Parameter controls and seeded teaching inputs keep runs reproducible.

## Check the project

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The algorithm tests check course constructions, reference answers, degeneracies and certified bounds. Playwright checks both desktop and mobile viewports. Set `PLAYWRIGHT_CHANNEL=msedge` to run the browser suite with an existing Edge installation.

## Publish to GitHub Pages

1. Use the contents of this project directory as the root of a GitHub repository. The repository root should contain `package.json` and `.github/workflows/pages.yml`.
2. In **Settings → Pages → Build and deployment**, choose **GitHub Actions** as the source.
3. Push to `main`, or run **Publish course site** from the Actions tab. The workflow installs the locked dependencies, tests the geometry, builds the site, and deploys `dist/`.

Relative assets and hash routes support project sites at `/<repository>/`, including direct links such as `/<repository>/#/examples/convex-hull`. A static web server can also serve the contents of `dist/`. [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Source layout

| Path | Purpose |
| --- | --- |
| `src/app/` | Course and exercise catalog, homepage diagrams, navigation views, and typography |
| `src/topics/{hull,kd-tree,delaunay}/` | Geometry implementations, example views, presets, and algorithm tests |
| `src/course/{early,middle,advanced}/` | Chapter sections, original computed examples, source references and algorithm tests |
| `src/course/` | Chapter and example navigation, vector plots, and the Three.js renderer |
| `src/review/` | Review problem statements, worked solutions and proof diagrams |
| `src/player/` | Shared timeline, playback, pseudocode and source views |
| `tests/` | End-to-end browser checks |
| `public/font-licenses/` | Font attribution and redistribution licenses |
