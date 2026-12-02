# Computational Geometry Vis

An English-language visual companion to HKUST COMP5713. The course map indexes the 19 supplied lecture notes using their original numbers (01–08 and 10–20). The exercise index contains identifiers, short titles, and original study hints for the 26 review and 14 companion exercises.

## Run locally

Use Node.js 24. From this directory:

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To serve the production build, run `npm run build` followed by `npm run preview`.

The sun and moon control in the header switches between light and dark appearances. The first visit follows your system setting. An explicit choice is saved in the current browser and applies across all examples.

## Explore

| Example | Try it | Exercise |
| --- | --- | --- |
| 2D Convex Hull | Step forward from the first example to see C leave the upper chain. Drag C and compare the turn test. | Companion E1 |
| k-d Tree Range Search | Move or resize the closed query rectangle. Compare the visited tree cells with the reported sites. | Review 07 |
| Delaunay Edge Flip | Move D across the circumcircle of ABC. Compare the diagonal before and after a strict flip, then try the cocircular square. | Companion E9 and Review 16 |

The timeline, geometry, pseudocode, and state readout share a single step index. The TypeScript tab loads the algorithm source used by that example. Each example includes input assumptions, correctness notes, and complexity. Fonts are served locally. Lecture entries identify the matching PDF filename in the original course folder.

## Check the project

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The algorithm tests cover degeneracies and the exercise data. Playwright checks both desktop and mobile viewports. Set `PLAYWRIGHT_CHANNEL=msedge` to run the browser suite with an existing Edge installation.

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
| `src/player/` | Shared timeline, playback, pseudocode and source views |
| `tests/` | End-to-end browser checks |
| `public/font-licenses/` | Font attribution and redistribution licenses |
