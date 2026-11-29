# Design System - Julia Rahma Utami

## Direction

**Pastel brutalism / studio folio.** Paper and ink, hard 2px borders, zero radius, flat color blocks, oversized Bricolage display, IBM Plex Mono metadata, exposed graph-paper grid, and hard offset shadows on selected plates. The palette stays the fixed PRD palette; the physical language is blunt, printed, and editorial rather than soft or glassy.

Reference lane: studio portfolio, independent magazine index, print registration marks.

Not this: rounded card grids, pill everything, soft purple gradients, floating stat cards, uppercase eyebrow labels above every heading, blanket scroll reveals.

## Tokens

All tokens are wired in `app/globals.css` (`:root` + `@theme inline`) and consumed through Tailwind classes or component CSS.

### Color

| Token | Value | Role |
| --- | --- | --- |
| `--ink` | `#2B2542` | Text, borders, hard shadows, ink sections |
| `--bg` / `--paper` | `#FDFAFF` | Paper surface |
| `--surface` | `#FFFFFF` | Info blocks, captions, controls |
| `--ink-soft` | `#5E5877` | Secondary text |
| `--purple-600` | `#645CAA` | Links, focus, accent fill |
| `--purple-400` | `#A084CA` | Graphic accents |
| `--lavender-300` | `#BFACE0` | Flat color blocks, offset plate |
| `--pink-200` | `#EBC7E8` | Highlight block, stamps, contact accent |
| `--line` | `#E6DDF2` | Hairline page frame |
| `--rule` | `ink @ 16%` | Internal rules |
| `--rule-strong` | `ink @ 32%` | Stronger separators |

### Type

| Role | Family | Usage |
| --- | --- | --- |
| Display | Bricolage Grotesque | H1-H4, project titles, buttons, uppercase |
| Body | Instrument Sans | Paragraphs, descriptions |
| Meta | IBM Plex Mono | Index numbers, labels, dates, tags |

Display scale: hero `clamp(2.75rem, 9vw, 8.5rem)`, section title `3xl -> 5xl`, body `14-18px`, meta `8-10px` uppercase with `0.14em` tracking.

### Shape and depth

- Radius: `0px` across all roles (`--radius-*` = 0).
- Structural border: `2px solid var(--ink)`.
- Internal rule: `1px solid var(--rule)`.
- Hard shadow: `--shadow-hard: 6px 6px 0 var(--ink)` and `--shadow-hard-sm: 3px 3px 0 var(--ink)`.
- The shadow is used only on the hero photo, featured cover, GPA block, info block, and primary buttons. It is not a global card treatment.

### Motion

- Easing: `--ease-snap: cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Hero entrance: `hero-in` 500ms, staggered 70/140/210ms.
- Photo plate: `plate-in` clip reveal 700ms.
- Marquee: 38s linear.
- Hover/press: 120ms; hard-shadow buttons translate 3px and drop the shadow.
- Reduced motion: all animation off, marquee hidden, interactive background hidden.

## Components

- **Navbar:** sticky glass bar (`backdrop-filter` deliberate, requested), 2px ink bottom border, mono links, active link is an inverted ink block.
- **Section header:** ink index chip (`01`), uppercase Bricolage title, mono description in the right column.
- **Buttons:** square, 2px ink border, hard shadow, mono uppercase. Primary is ink fill. Outline inverts on hover.
- **Tags:** 1px ink border, mono uppercase, no radius, no fill.
- **Work:** featured plate + numbered index rows. Rows invert to ink on hover.
- **Experience:** 2px ruled rows; expand uses `grid-template-rows` and `inert`.
- **Skills:** definition table with slash separators and bracketed levels, no progress bars.
- **Contact:** full-bleed ink page with a stripe band, oversized pink/paper display, hard-outline actions.
- **Background:** graph-paper grid plus a cursor-following crosshair and tracker square (fine pointer only).

## Accessibility

- Body and metadata pairs meet WCAG AA; on-ink sections switch the focus ring to `--pink-200`.
- Interactive targets are at least 44px tall.
- Keyboard: native links/buttons, visible focus, mobile menu closes on Escape, experience uses `aria-expanded` / `aria-controls` / `inert`.
- `prefers-reduced-motion` disables entrance, marquee, and pointer effects.

## Anti-references

- No soft lavender/purple gradient washes.
- No rounded cards or 9999px pills.
- No uniform icon-heading tile grid.
- No floating stat cards or decorative eyebrow labels.
- No blanket scroll reveals.
- No emoji as interface language.
