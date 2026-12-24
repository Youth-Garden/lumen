# BRAND-04: social share images

`og-vi.png` and `og-en.png`, 1200×630, about 50 KB each. The text uses Be Vietnam Pro, already in the app.

## Wiring

- Copy to `frontend/apps/web/public/images/brand/`.
- Delete `WEB/app/opengraph-image.tsx`: it makes one image for every language and reads the old `logo.png`.
- In `WEB/app/[locale]/layout.tsx`, replace the static `metadata` with `generateMetadata`, chosen by `locale`. The app currently has no Open Graph or Twitter tags and no `metadataBase`.

| Field | Vietnamese | English |
| --- | --- | --- |
| `title` | Lumen: học từ vựng tiếng Anh | Lumen: learn English vocabulary |
| `description` | Học từ mới mỗi ngày và ôn lại đúng lúc sắp quên. | Learn new words daily and review them before you forget. |
| `openGraph.images` | `/images/brand/og-vi.png`, 1200×630 | `/images/brand/og-en.png`, 1200×630 |
| `openGraph.images[].alt` | Logo Lumen và dòng chữ "Học từ vựng tiếng Anh" | Lumen logo with the text "Learn English vocabulary" |
| `openGraph.locale` | `vi_VN` | `en_US` |
| `twitter.card` | `summary_large_image` | `summary_large_image` |

`metadataBase` must be the public web address, read from an environment variable. The documents do not have this address yet; the owner must provide it at deployment. Without it, social networks cannot load the image.

## Check after wiring

- Open `/welcome` and `/en/welcome` signed out and view the source: title, description and image match the language.
- Load both image addresses directly while signed out: each returns an image, not a redirect to sign-in.
