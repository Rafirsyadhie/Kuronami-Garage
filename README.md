# Kuronami Garage

**The Art of Japanese Performance.** 黒波ガレージ

A curated Japanese performance car showroom and editorial archive, designed as a
contemporary take on a 1990s Japanese car magazine. Frontend portfolio project:
React, TypeScript and Tailwind CSS, with a static JSON dataset and no backend.

> Kuronami Garage is a fictional brand. Listings and availability are illustrative,
> the inquiry form does not send anything, and journal stories are demo editorial.

## Features

- **Homepage as a magazine cover**: nameplate, cover car with a spec strip under the
  photograph, cover lines that link to real stories, collections index, maker
  directory, curated inventory, journal, Car of the Month and inquiry block.
- **Inventory** (`/inventory`): search by name, maker, model, chassis or engine code
  (diacritic- and hyphen-insensitive, so `gtr` finds GT-R and `makinen` finds
  Mäkinen); faceted filters for maker, collection, era, transmission and drivetrain
  with live counts; seven sort orders; grid and list views; an empty state with reset.
  All state lives in the URL, so filtered views can be linked and the back button works.
- **Vehicle detail** (`/inventory/:slug`): editorial profile, editor's notes, history,
  generation, a specification panel, full technical table, performance meters
  against the archive, gallery with a keyboard-accessible lightbox, collections,
  related stories and vehicles, and a prefilled inquiry link.
- **Comparison** (`/compare`): up to three vehicles, selectable from cards or directly
  on the page, persisted in `localStorage`, with the highest figure in each row marked.
- **Chassis code decoder** (`/decoder`): type a code such as `BNR32`, `E-JZA80` or
  `CBA R35` and see each part explained (engine, drivetrain, model line, generation,
  version), with the car it belongs to. Emissions prefixes are recognised and explained;
  unknown codes get close suggestions instead of a guess. Breakdowns live in
  `src/data/chassis.json`, where only well-documented parts are split out, and
  `validate:data` checks that every car has an entry whose parts spell its code.
  Each detail page links to its own decoding.
- **Collections** (`/collections`) and **makers** (`/brands`), both generated from the dataset.
- **Journal** (`/journal`, `/journal/:slug`): eight demo stories with category filter,
  related vehicles and related stories.
- **Inquiry form** (`/contact`): required-field and email validation, inline errors,
  an error summary, and an honest "prepared, not sent" confirmation.
- **Photo credits** (`/credits`): every photograph with author, licence and source.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + data validation + production build
npm run preview    # serve dist on http://localhost:4173
```

Requires Node 20+ (developed on Node 24).

| Script | What it does |
| --- | --- |
| `npm run check` | TypeScript (`tsc -b`) plus `scripts/validate-data.mjs` |
| `npm run validate:data` | Referential checks: brands, collections, images, related vehicles, cover/month features, chassis-code entries, subset-font coverage |
| `npm run images:fetch` | Downloads the photos listed in `scripts/images/picks.json` from Wikimedia Commons, writes WebP sizes to `public/images/photos/` and regenerates `src/data/images.json` |
| `npm run fonts:subset` | Re-subsets Shippori Mincho to the Japanese characters used in `src/` (run after adding Japanese text; `validate:data` fails if a glyph is missing) |

## Project structure

```
src/
  data/            vehicles, collections, brands, articles, images, chassis codes, site (JSON)
  lib/             data access + formatting, inventory filtering, comparison state, journal, page meta
  components/
    layout/        header (with <dialog> mobile menu), footer, site layout
    home/          homepage sections
    inventory/     filter panel, active filters, empty state
    vehicle/       card, list row, spec table, compare toggle, lightbox, meters
    compare/       floating comparison tray
    journal/       article card
    contact/       inquiry form
    ui/            photo, seal, section heads, no-break helper
  pages/           route components (lazy-loaded)
  styles/index.css design tokens and type roles (Tailwind v4 @theme / @utility)
scripts/
  images/          photo manifest + fetch/convert script
  fonts/           Japanese font subsetting
  qa/              visual and interaction QA helpers (development only)
  validate-data.mjs
```

### Data model

`src/data/vehicles.json` is the single source of truth for the inventory, maker
directory, collections, comparison, detail pages and featured cars. Derived values
(kW, kgf·m, specific output, era, counts, rankings) are calculated in `src/lib/data.ts`,
never stored. Power is stored in PS (metric horsepower, as Japanese catalogues list it)
and torque in N·m. Pre-1985 cars are marked as gross ratings and flagged wherever
figures are compared.

Specifications are catalogue figures for the stated model year. Where a detail was not
certain it was left out rather than estimated.

## Images

All 83 photographs come from Wikimedia Commons under CC0, public domain, CC BY or
CC BY-SA licences, as listed on each file page at download time. Each was checked by
eye to show the correct model, and trim or year where the Commons description states
it (for example, the Supra entry uses a twin-turbo RZ-S, the RZ's sister trim, not an SZ). They are resized
and converted to WebP (640/1280/1920 px) with no other edits. Credits appear when the
pointer is over a photograph (or focus is inside it), in the lightbox, and on `/credits`. Photographs show representative examples of each model,
not specific cars for sale.

To replace a photo, edit its entry in `scripts/images/picks.json`, delete the matching
file in `.image-cache/`, and run `npm run images:fetch`.

## Design system

- **Palette**: warm paper `#F4F1E9`, white, ink `#252525`, vermilion `#C83B32` as the
  only accent (a deeper `#A9302A` for small text to meet contrast), warm greys and
  `#DCD8D0` rules. Light theme throughout.
- **Type**: Archivo (variable width axis) carries everything Latin: expanded for
  display and the masthead, wide italic for chassis codes, condensed caps for
  catalogue labels. Shippori Mincho is used only for Japanese text, subset to the
  glyphs on the site.
- **Spacing**: one fixed gap between page sections (`--spacing-section`, 5rem) on
  every screen size.
- **Shape**: square corners everywhere, hairline rules and catalogue tables instead
  of shadows and rounded cards.
- **Japanese details**: used sparingly as accents: the brand seal 黒波 ("black wave"),
  the vertical cover line on the hero photograph, 今月の一台 on Car of the Month, the
  inquiry stamp and the makers' names in katakana. Interface labels are English.
- **Motion**: one orchestrated hero entrance, scroll-linked section reveals where
  supported, cross-fading route transitions via the View Transitions API, small hover
  and press feedback. Everything is disabled under `prefers-reduced-motion`.

## Accessibility

Semantic landmarks and headings, a skip link, focus moved to the page content on
navigation, visible focus rings, native `<dialog>` for the menu, filters and lightbox,
labelled form controls with `aria-invalid` and linked error messages, live regions for
comparison changes and result counts, and alt text for every photograph. The
QA run reports zero axe-core WCAG A/AA and best-practice violations across the main routes.

## Deployment

The build output in `dist/` is a static single-page app. `vercel.json` and
`public/_redirects` (Netlify) rewrite unknown paths to `index.html` so deep links work.
Update `url` in `src/data/site.json` to the real domain for canonical and Open Graph URLs.

## Credits

- Photographs: Wikimedia Commons contributors, see `/credits`.
- Archivo: Omnibus-Type, SIL Open Font License 1.1 (via Fontsource).
- Shippori Mincho: The Shippori Mincho Project Authors, SIL Open Font License 1.1
  (`src/assets/fonts/OFL-shippori-mincho.txt`).
- Icons: Lucide (ISC).
