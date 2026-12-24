# Lumen identity: guide for FE

BA chose direction B, Bright page. The name shown everywhere is only **"Lumen"**. The old files are kept in `../../brand-old/`.

The yellow shape always goes with the letter L. Do not cut it out as an icon or decoration; on its own it looks like a pie chart.

## BRAND-02: logo, favicon, app icon

Quick look: `preview.png` (bottom row, from left: app icon, 16 px favicon enlarged, 16 px, 32 px, the maskable version after the system crops it to a circle).

| File here | Copy to | Notes |
| --- | --- | --- |
| `icons/favicon.ico` | `WEB/app/favicon.ico` | Contains 16, 32, 48 px |
| `icons/icon.svg` | `WEB/app/icon.svg` | Used by newer browsers |
| `icons/apple-icon.png` | `WEB/app/apple-icon.png` (overwrite) | 180 px, not transparent |
| `icons/icon-192.png`, `icon-512.png` | `frontend/apps/web/public/icons/` | `purpose: any` |
| `icons/icon-maskable-192.png`, `icon-maskable-512.png` | `frontend/apps/web/public/icons/` | `purpose: maskable` |
| `logo/*.svg` | No need to copy when using the component below | Source for editing |

Delete in the same commit: `WEB/app/icon.tsx`, `WEB/app/apple-icon.tsx`, `WEB/app/icon.png`, `public/logo.png`, `public/icons/icon-192x192.png`, `public/icons/icon-512x512.png`, `public/site.webmanifest`.
`opengraph-image.tsx` reads `public/logo.png`, so delete `logo.png` only when BRAND-04 is done.

Banner: `banner/README.md` (BRAND-03). Share image: `og/README.md` (BRAND-04).

**`manifest.ts`**

| Field | Value |
| --- | --- |
| `name`, `short_name` | `Lumen` |
| `description` | `Learn English vocabulary and review it at the right time.` |
| `theme_color` | `#66abff` |
| `background_color` | `#f0f2f5` |
| `icons` | The four files above, `sizes` exactly `192x192` and `512x512` |

Replace "Lumen Learning" in `Auth.Layout.badge` in `en.json` and `vi.json`; if the key is no longer used, delete it.

**`Logo` component** (`frontend/packages/uikit/src/components/ui/logo.tsx`): draw the SVG inside the component so it follows the theme, and remove the `src` prop.

```tsx
<svg viewBox="0 0 64 64" width={iconSize} height={iconSize} aria-hidden="true" className={iconClassName}>
  <path className="fill-primary-strong" d="M8 11A7 7 0 0 1 22 11V43H51A7 7 0 0 1 51 57H15A7 7 0 0 1 8 50Z" />
  <path className="fill-brand-light" d="M27 12.5Q27 9 30.5 9.2A28 28 0 0 1 55.8 34.5Q56 38 52.5 38H30.5Q27 38 27 34.5Z" />
</svg>
```

- `--primary-strong` is a UI-01b token with exactly the two colours needed: `#2054a8` in light, `#66abff` in dark. In the backlog BRAND-02 depends only on UI-01a; if it is built before UI-01b, add this token in the logo commit.
- Add the token `--brand-light`: light `#ffb422`, dark `#ffc95c`; map `--color-brand-light` in `@theme inline`. Use it only for the logo and illustrations.
- The word "Lumen" next to it stays real text with `text-foreground`. The outlined version in `logo/full-*.svg` is for share images and documents.
- When `showText` is `false`, add `role="img"` and `aria-label="Lumen"` to the SVG.

**Contrast:** the L reaches 6.47 on `#f0f2f5` and 8.07 on `#0b0f17`; in the app icon the L reaches 6.19 and the yellow shape 9.64 on `#002757`. Yellow on a light background is only about 1.6, so the L alone must carry the shape; the one-colour version confirms that it does.

**Check after wiring:** switch themes in the sidebar, on sign-in and on the language page; look at the tab at 16 px. The service worker caches `/favicon.ico` but changes version on every build, so it needs no change.
