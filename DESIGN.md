# Design direction – Katharina Manicke portfolio (Dec 2026 redesign)

**Idea:** "The annotated notebook." A designer who bridges people and complex technology
shows her work the way she thinks: clean pages, with handwritten notes in wine ink
pointing at the things that matter.

**Signature element (the one bold move):** handwritten annotations (Caveat, wine ink)
with hand-drawn arrows that draw themselves when they scroll into view. Every content
figure in a case study gets a numbered handwritten note (taken from its alt text, or
from a `data-note="…"` attribute if you want to write your own).

## Tokens
| Role | Value |
|---|---|
| Main colour (only accent) | wine `#8b2348` |
| Wine deep (text on tint, hover) | `#6a1735` |
| Wine tints | `#fbf4f6` / `#f5e6ec` / `#ecd0da` |
| Paper | `#ffffff`, surface `#f7f4f5` |
| Ink / ink-2 / muted | `#1b1418` / `#463c43` / `#675d64` (≥ 5.5:1 on white and surface) |
| Display type | Bricolage Grotesque 600–700, tight tracking |
| Text type | Instrument Sans 400–600 |
| Annotation type | Caveat 600 (annotations only, never body copy) |
| Radius | 12 (chips/inputs) · 20 (cards) · 28 (media panels) · pill |
| Motion | ease-out `cubic-bezier(.16,1,.3,1)`; UI 180–280 ms; reveals 700–900 ms |

## Motion map
- One orchestrated hero entrance per page (words rise from a mask, media wipes in, note draws).
- In-view: figures wipe open (clip-path), annotation arrows draw, card groups stagger once.
- Case-study chapter bar: sliding wine indicator + reading-progress line.
- Videos autoplay muted only while visible, always with a pause button (WCAG 2.2.2).
- `prefers-reduced-motion`: no movement, everything visible, videos do not autoplay.

## Content rule
No copy on any page was changed. Navigation labels, "Back to projects" and
"Next project" links are chrome; figure notes reuse existing alt text.
