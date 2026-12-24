# BRAND-03: banner for sign-in and language choice

See `preview.webp` (a static HTML trial, not the real app). Tried at 375, 768, 1024, 1440, 1920 and 2560 px, in both themes and both languages.

| File | Size | Used |
| --- | ---: | --- |
| `banner-large.svg` | 2.0 KB | From 1024 px |
| `banner-small.svg` | 1.4 KB | Below 1024 px |

Copy to `frontend/apps/web/public/images/brand/`. Both themes share the images.

## Wiring

Extract a `BrandPanel` component in `WEB/features/auth/components/`, used by `layout.tsx` (sign-in) and `welcome-language-page.tsx`.

**From 1024 px:** the left column as today (`lg:w-[52%] xl:w-[54%]`, `rounded-3xl`, `overflow-hidden`), with two parts stacked:
- Image: `relative flex-1 min-h-0`; the image itself `absolute inset-0 size-full object-cover object-left-bottom`. `absolute` is required, otherwise the image makes the column taller than the screen.
- Text: background `#002757`, white text, `text-[28px] xl:text-4xl font-extrabold`, padding `p-8 xl:px-14 xl:py-10`.

**Below 1024 px:** a strip 120 px high, `rounded-3xl`, 12 px from the edges, background `#2054a8`; image `object-contain object-right-bottom`. The only text is `titleLine2`, bottom left, at most 46% wide, `text-[17px] font-bold`. At 375×812 the form fits on the screen.

The images are decorative, so use `alt=""`. The language page keeps its current choice cards in the right column and loses the two blurred glows behind them.

Remove `silk.tsx` and the gradient, glow and dot-grid layers. If nothing else uses them, remove `three`, `@react-three/fiber` and the `silk.tsx` part of UI-05a.

## Text

The text is real text from `Auth.Layout`. Replace the current three lines: "Làm Chủ Ngôn Ngữ" ("Master the language") promises more than vocabulary learning.

| Key | Vietnamese | English |
| --- | --- | --- |
| `titleLine1` | Học từ mới mỗi ngày. | Learn new words daily. |
| `titleLine2` | Ôn đúng lúc sắp quên. | Review before you forget. |
| `titleLine3` | Nhớ được lâu hơn. | Remember longer. |

White text contrast: 14.71 on `#002757`; at least 4.91 on the small strip, even where the text touches the brightest ring.

## Check after wiring

- 375×812: the form is visible without scrolling, including the code step.
- 1024×768 in English: none of the three lines wraps.
- Changing the language changes the text. There is no motion to turn off.
