# Three Lumen logo directions (BRAND-01)

**BA chose direction B.** The files to use and the FE guide are in `final/`.

2026-12-24. Drawn by UI, chosen by BA under `D-49`. Quick look: `comparison.png` (includes the current logo) and `comparison-16px-zoom.png` (enlarged from 16 px).

Each folder has `symbol-*.svg` (symbol) and `full-*.svg` (with the name) in `light`, `dark` and `mono`, plus previews at 16, 32 and 192 px on light and dark backgrounds. All are hand-drawn SVG; the word "Lumen" is outlined, so no font is needed.

## The three directions

| Direction | Idea | 16 px | One colour | Risk of looking like another brand |
| --- | --- | --- | --- | --- |
| **A. Penguin** (`a-penguin/`) | Keeps the reading penguin of the old logo, flatter and lighter so it does not sink into a dark background. | The face shows, the book is lost | Recognisable, many small details | Medium |
| **B. Bright page** (`b-bright-page/`) | The letter L is the spine of an open book holding a quarter of the sun: open a page and see light. | Clearest, two separate shapes | Clear | Low to medium |
| **C. Sprouting word** (`c-sprouting-word/`) | A speech bubble with a sprout: new words grow into speech. | The bubble shows, the sprout blurs | Recognisable | Medium, speech bubbles are very common |

## Recommendation: B

In the order of the `D-49` criteria:

1. **16 px:** B is clearly better. A loses the book, C loses the sprout.
2. **Not like others:** nothing found with the same shape as B. One brand shares the idea, see the table below.
3. **Meaning:** B covers both books and light. C fits learning words but says nothing about light. A is only about reading.
4. **One colour, two backgrounds:** all three work, B has the fewest details.
5. **Works with `#66abff`:** all three use it on dark and `#2054a8` on light.

What B gives up: the existing penguin character. To keep that friendliness, choose A.

## Compared with

| Brand | How it was checked | Result |
| --- | --- | --- |
| [Lumen Learning](https://www.lumenlearning.com/about/) (university course materials) | Looked at the logo | Black text with a wavy M. Unlike all three. **Same name**, see below |
| [Lumen Labs](https://contra.com/p/NBQBPUrW-lumen-labs) (a brand design project) | Looked at the logo | An L made of five rays from a corner. Same "L and light" idea as B, different shape: B is a solid L and one round shape, no rays |
| [Lumen Technologies](https://logotyp.us/logo/lumen/) (telecoms) | Read the description in search results | Text logo, no similarity seen |
| [RoxyPenguin](https://apps.apple.com/us/app/id1246985501) (vocabulary), Penguin Readers | Read search results | Also use a penguin, like A |
| Duolingo, Memrise | General knowledge, current logos not opened | No match seen; the bird in A differs in species and colour from Duolingo's owl |

This was a check by eye and web search, not a formal trademark search.

**About the name:** `manifest.ts` and a few other places in the app say "Lumen Learning", the name of an active education company. BRAND-02 should say only "Lumen". Whether to rename the product is the owner's decision.

## After BA chooses

Build the BRAND-02 files: favicon as SVG and at 16 and 32 px; icons at exactly 180, 192 and 512 px; a `maskable` version with the shape inside the 80% circle; `theme_color` from the palette. The banner, share image and empty-state images follow later, using the identity section of `ui-direction.md`.
