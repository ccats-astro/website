# ccats-astro/website

The website of **CCATS**, the Catalogue of Clusters, Associations, and Tidal Streams,
published at <https://ccats.io>.

It is built with [SvelteKit](https://svelte.dev/docs/kit) and [Tailwind CSS](https://tailwindcss.com)
and hosted as a static site on GitHub Pages. In full mode, every page is generated when
the site is built, including one page for each entry of the catalogue, and the search runs
entirely in the browser.

## Developing

You need Node.js 22.17 or newer.

```sh
npm install
npm run dev
```

`npm run dev` starts a development server, first converting the catalogue in full mode
(see below). Other scripts:

```sh
npm run build      # build the static site into build/ (convert the catalogue in full mode)
npm run preview    # serve the built site
npm run check      # type-check the project
npm run lint       # check formatting and lint
npm run test:unit  # test the naming, formatting and search logic
npm test           # install browsers, build, and run the browser tests
```

## Early and full versions

Early mode is the default. It is on unless `PUBLIC_EARLY_VERSION` is exactly `false`, so
`PUBLIC_EARLY_VERSION=true npm run build` explicitly selects it too. The early home page is
a stub: catalogue search, cluster entry pages, all `/plot-experiment` routes and the
generated `/data/clusters.json` are disabled, and the footer omits the catalogue entry count
and generation date. The About page, the standalone interactive figure at `/explore`
(source file `static/explore.html` on disk), and the Zenodo download link remain available.

Early builds need neither `data/clusters.parquet` nor `static/data/clusters.json`. The
catalogue script skips the conversion and removes any stale generated `clusters.json` so it
is not published. A post-build cleanup also omits generated plotting data and any disabled
catalogue or plotting routes from `build/`.

Full mode is opt-out. To restore the complete site, including search, cluster pages, plotting
experiments and catalogue conversion, run:

```sh
PUBLIC_EARLY_VERSION=false npm run build
```

## Where things are

| Path                          | What it is                                                             |
| ----------------------------- | ---------------------------------------------------------------------- |
| `data/clusters.parquet`       | The full-mode catalogue input.                                         |
| `scripts/build-catalogue.mjs` | Converts the catalogue into the file the full website reads.           |
| `static/data/clusters.json`   | What full-mode conversion writes. Generated, not kept in git.          |
| `src/lib/catalogue/fields.ts` | The name, unit and number of decimals shown for each catalogue column. |
| `src/lib/catalogue/search.ts` | The search and the sorting of the results.                             |
| `src/routes/about/+page.md`   | All editable content of the About page.                                |
| `src/routes/layout.css`       | The colours and the dark mode.                                         |
| `static/CNAME`                | The domain the site is served from.                                    |

## The catalogue (full mode)

In full mode, the website is built from `data/clusters.parquet`. Before every
`npm run dev` and `npm run build`, `scripts/build-catalogue.mjs` reads it and writes
`static/data/clusters.json`. To replace the catalogue, put a new `clusters.parquet`
in `data/` and build again. (`data/members.parquet` is not used by the website yet
and is not kept in git because of its size.) Early mode skips this conversion entirely.

The conversion keeps every column of the parquet file unchanged and adds two fields:

- `id`: the last part of the entry's web address, made from its name;
- `label`: the name shown on the website, with underscores rendered as spaces.

Entries without a name in the catalogue get a label made from their position, such
as `CCATS J912+1232` for right ascension 9h12m and declination +12°32′. Entries close
enough to share such a label get a letter appended, for example `CCATS J1334-6312a`.
These labels are worked out afresh at every build. The script stops with an error if
two entries would end up with the same web address, or if a column the website relies
on is missing.

The same file is what the search on the home page loads, so it is also a way for
anyone to fetch the catalogue as JSON: <https://ccats.io/data/clusters.json>.

## Changing what is shown for a parameter

In full mode, the labels, units and number of decimals on the entry pages and in the search
results come from `src/lib/catalogue/fields.ts`. To show a new catalogue column,
add it to the `Cluster` type in `src/lib/catalogue/types.ts` and to `FIELDS`.

## Editing the About page

All About content is in `src/routes/about/+page.md`. Use Markdown headings for sections,
and use anchors such as `#parameters` for links to sections on the same page.
`src/routes/about/+layout.svelte` only supplies the title, centered wrapper and styling.

## Plotting experiment (full mode)

These routes are disabled in early mode. In full mode, the main four-panel LayerCake
experiment is available at `/plot-experiment` (also at `/plot-experiment/panels`): l vs. b,
proper motions, l vs. parallax, and a colour–magnitude diagram.
Hovering links the same member across all four panels and reveals its `source_id` in the key.

The `regl-scatterplot` and LayerCake renderer comparison is at `/plot-experiment/compare`. All plotting
experiments disable panning, zooming and lasso selection. Plot surfaces, axes, points and markers support
light and dark modes. The pages are marked `noindex` and excluded from `robots.txt`.

The experiment’s binary member data is optional and is not used by the production build. To generate
it locally, keep `data/members.parquet` in place and run:

```sh
npm run experiment:data
npm run dev
```

Then open <http://localhost:5173/plot-experiment> or
<http://localhost:5173/plot-experiment/compare>. Generated files in `static/experiment/` are ignored
by git. Without them, the pages explain how to generate the data instead of failing the build.

## Social sharing

SvelteKit pages get their Open Graph metadata from `src/routes/+layout.svelte`; the standalone
figure declares its own tags in `static/explore.html`. Social titles use the format
`Page - CCATS`, and pages share the 2560x1440 image at `static/opengraph.png` (`/opengraph.png`).

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and
publishes it with GitHub Pages. The workflow needs the repository setting
_Settings > Pages > Build and deployment > Source_ to be **GitHub Actions**.

The site is served from the domain root, so no base path has to be configured. If it
is ever published under `https://<user>.github.io/<repository>/` instead, set
`paths.base` to `/<repository>` in `vite.config.ts`.
