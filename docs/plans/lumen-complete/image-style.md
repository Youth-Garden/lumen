# Lumen illustration style (IMG-01)

Author: UI, 2026-12-24. Follows `D-34`, `D-49` and IMG-01 to IMG-04 in `backlog.md`.
Status: **hand-written SVG is the way to make every illustration.** QA passed 19 of the 20 trial images; 18 were needed.

## 1. What to draw, and how

| Image | Method | Notes |
| --- | --- | --- |
| Words for objects, food, vehicles, plants and easily recognised animals | SVG | Section 3 |
| Topics | SVG | One main object, one or two clearly related ones |
| Folder covers | SVG | Section 4 |
| Empty states | SVG, transparent background | Section 5 |
| Logo, favicon, icons | SVG | `D-49`, files in `brand/final/` |
| Anything in section 1.1 | Leave empty | Or a licensed photo with its author, the fallback in `D-34` |

Why SVG: exact colours, every part can be edited, small files, no quota and no doubt about the terms of an image tool. The cost is that each image is drawn and checked by hand, so do frequent words first.

### 1.1 Do not draw

| Group | Examples | Why |
| --- | --- | --- |
| Differ only by material or surface | wool, cotton, leather, silk, sand | Flat areas cannot show material |
| Close species | trout and salmon, crow and raven | Learners cannot tell them apart and may learn the wrong word |
| Food without its own shape | soup, sauce, rice, porridge | They look the same when small |
| Feelings outside the list in section 1.2 | jealous, proud, nervous, bored | One simple face fits several words |
| Actions with several steps or complex poses | negotiate, dance, wrestle | Easy to draw wrong, and one frame is not enough |
| Real places, buildings or products | cities, monuments, brands | Need exact detail and may raise rights issues |
| Abstract words | reason, freedom, quality | No image needed, by `D-34` |

**Quick test:** describe the drawing in one sentence without the word. If the sentence fits two words in the set, leave the image empty.

### 1.2 Faces

People have **no facial features**. This keeps them neutral and in one style.

**Exception: symbol faces.** A plain round face may be used when the feeling itself is the subject. The rule is the same for topics and words.

| Allowed | Not allowed |
| --- | --- |
| A circle in one colour with its darker side, two dot eyes and a mouth | Hair, ears, skin colour, neck or body |
| At most one extra sign: a tear, or a pair of eyebrows | Features on a drawn person |
| Own drawing with the shapes in this file | Copying an emoji set, which has its own licence |

- **Topics:** one or two faces that contrast, as in `feelings` (happy and sad). That image is approved as it is.
- **Words:** only `happy`, `sad`, `angry`, `surprised`, `smile` and `cry`. Each must pass the quick test. Two of them must not get nearly the same face: for `happy` and `smile`, or `sad` and `cry`, draw only the one that comes first by frequency.
- All other feeling words stay empty.
- Colours: happy and surprised `#ffb422`, sad `#66abff`, angry `#e8504f`. Features `#002757`. The mouth and eyebrows, not the colour, must carry the meaning.
- Lines in the face are at least 12 units thick on a 512 canvas, so they survive at 64 px.

Animals may have one or two dot eyes. Objects never have a face.

## 2. Why this style was chosen

The first trial used one prompt, "umbrella", with two tools.

| Criterion | Antigravity | Claude (SVG) |
| --- | --- | --- |
| Clear at 64 and 40 px | Yes | Yes, but a circle behind it made the object small |
| Right object | Good. Small error: splashes under the handle with no ground | Right, simpler |
| Light and dark theme | Both work | Both work |
| Source file | JPEG 1024×1024, 357 KB | SVG, 2.1 KB |
| WebP 512×512, quality 82 | 7.2 KB | 5.5 KB |

Antigravity then ran out of quota after one image, and its terms for using images are not confirmed. The 18 SVG images that followed looked like one set, were recognisable at 64 px and took 4.5 to 10.7 KB as WebP. Copilot has no image tool.

## 3. Style

- **Shapes:** flat, large colour areas, soft rounded corners. No black outline, shadow, 3D, paper or grain.
- **Shading:** each area has at most one darker tone on the right and one light mark on the left. No gradients.
- **Layout:** one main object in the centre, about 65% of the frame, with at most two small details. Topic images are cropped to a circle, so everything important is inside the central circle that covers 75%.
- **View:** from the side or slightly from above, the same across the set.
- **Small sizes:** check at 64 and 40 px. If details merge, remove them. A kitchen scene and a bus with many windows were too busy in the trial.
- **Never:** text, digits, logos, flags, real people, violence, sensitive content. Rows of lines for text and an empty clock face are fine.
- **People:** do not tie a job to one gender or skin colour. Vary skin colour and body shape between images.

| Role | Colour | Notes |
| --- | --- | --- |
| Background | `#e6f0fd` | One flat colour for all word and topic images |
| Main | `#66abff`, `#2054a8` | Match `--primary` and `--primary-strong` |
| Accent | `#ffb422` | The light in the logo |
| Second | `#2a9d8f` | Plants, water, things that must stand apart from blue |
| Dark | `#002757` | Small details, instead of black |
| Light | `#ffffff` | Light areas inside an object |

An object with a well-known colour keeps it, such as a red apple. The right meaning matters more than the palette.

| Natural colour | Base | Darker tone |
| --- | --- | --- |
| Red | `#e8504f` | `#c93c42` |
| Wood, bread, fur | `#e3ab70`, `#c9854a` | `#a66633`, `#7a4a28` |
| Skin | `#d99a6c` | `#c28254` |
| Sky blue | `#66abff` | `#4389e0` |
| Yellow | `#ffb422` | `#e8960c` |
| Teal | `#2a9d8f` | `#1f7d72` |

In the app, word images have `rounded-2xl` corners and topic images are cropped to a circle. No border or box around them. Both themes use the same file.

## 4. Folder covers

- 1200×675. The card on a phone is about 165×144, so only the middle 64% of the width is visible. Keep the main object inside the middle 60% of the width and the upper 60% of the height.
- Background `#2054a8`. Keep the lower 40% flat and in that colour, because the white folder name is placed there. White on `#2054a8` has a contrast of 7.3.
- No light colour and no part of an object under the name. QA measured only 2.5 to 3.8 where text crossed a drawing.
- The six existing covers passed QA as images. Contrast on the card is handled in IMG-05.

## 5. Empty states

- `viewBox` 400×300, transparent background, one main object and at most two details.
- They sit directly on the page, in both themes. **Every shape that forms the outline of the object needs a contrast of at least 3 on `#fcfdfe`, `#f0f2f5`, `#131926` and `#0b0f17`.** Calculate it; do not judge by eye.

| Colour | Lowest, light theme | Lowest, dark theme | Use on the outline |
| --- | ---: | ---: | --- |
| `#4389e0` | 3.18 | 4.93 | **Yes** |
| `#1f7d72` | 4.42 | 3.54 | **Yes** |
| `#e8504f` | 3.29 | 4.76 | Yes, if red has a meaning |
| `#c93c42` | 4.45 | 3.52 | Yes, if red has a meaning |
| `#2a9d8f` | 2.96 | 5.29 | No |
| `#66abff` | 2.12 | 7.39 | No |
| `#ffb422` | 1.59 | 9.88 | Small details only; the object must be clear without them |
| `#2054a8` | 6.47 | 2.42 | No |
| `#002757`, `#ffffff`, `#e6f0fd` | | | Only inside another shape |

Images 19 and 20 of the trial were recoloured by this rule: `#2054a8` had only 2.4 in the dark theme. They now use `#4389e0` and `#1f7d72`.

## 6. Files

| Image | Size | Maximum | Place in `frontend/apps/web/public/images/` |
| --- | --- | ---: | --- |
| Word | 512×512 | 40 KB | `vocabulary/words/<word>.webp` |
| Topic | 512×512 | 60 KB | `vocabulary/topics/<slug>.webp` |
| Folder cover | 1200×675 | 120 KB | `vocabulary/folders/<slug>.webp` |
| Empty state | Longest side 800 | 80 KB | `common/<name>.webp`, transparent |

- The app uses WebP at quality 82. **Keep every SVG in the repo as the source.** SVG sources are not served to learners.
- An image over the limit has too much detail; simplify it.
- Total for new images: at most 40 MB. 300 words and 100 topics are expected to take 3 to 8 MB.
- Record path, method, description, date, SHA-256 and reviewer in the manifest named in IMG-01.

## 7. Checking an image

An image passes when all six are true.

1. Someone who does not know the word can name the object; for a topic, the field.
2. It is recognisable at 64 px. Check topics after the circle crop.
3. It has no text, digit, logo, flag or impossible detail.
4. It is clear on `#fcfdfe` and `#131926`, the `--card` colour of the two themes. Empty states also pass section 5.
5. Next to the others it has the same background, shading and level of detail.
6. Size, format and file size are right.

## 8. The 20 trial images

| # | Type | Name | Drawing |
| ---: | --- | --- | --- |
| 1 | Topic | Cooking, Kitchen Tools & Recipes | a cooking pot with a wooden spoon and a carrot |
| 2 | Topic | Commuting, Vehicles & Transit | a city bus with a small bus stop sign without text |
| 3 | Topic | Body, Physical Health & Medicine | a stethoscope around a simple heart |
| 4 | Topic | Seasons, Weather & Landscapes | a sun behind a cloud over two hills |
| 5 | Topic | Music, Instruments & Fine Arts | an acoustic guitar with a paint palette |
| 6 | Topic | Supply Chain & Warehousing | stacked boxes on a hand truck |
| 7 | Topic, abstract | Time, Probability & Reason | an hourglass with a balance scale |
| 8 | Topic, abstract | Casual Greetings & Social Openers | two overlapping empty speech bubbles and a waving hand |
| 9 | Word | apple | one red apple with a green leaf |
| 10 | Word | umbrella | one open umbrella with three rain drops |
| 11 | Word | bicycle | one bicycle seen from the side |
| 12 | Word | dog | one sitting dog seen from the side |
| 13 | Word | key | one door key |
| 14 | Word | bridge | one arched bridge over a river |
| 15 | Word | bread | one loaf of bread with two slices |
| 16 | Word, place | kitchen | a kitchen counter with a stove and a sink |
| 17 | Word, person | doctor | a faceless figure in a white coat with a stethoscope |
| 18 | Word, action | swim | a faceless swimmer moving through waves |
| 19 | Empty state | No words to review | a neat stack of cards with a check mark |
| 20 | Empty state | No notifications | a resting bell with two small dots |

Images 1 to 18 are in `C:/Users/Tran Hoang Quan/orca/lumen-image-trial/svg18/`, 19 and 20 in `.../claude/`, outside the repo.

UI's notes, for anyone who redraws them: doctor (17) is better without the surgical cap, which suggests "surgeon"; the arm of the swimmer (18) is too long; kitchen (16) and bus (2) have too much detail at 40 px. Image 7 first showed cubes, which meant nothing, and was changed to the drawing above.

## 9. Describing an image

Write the drawing in one sentence before starting: main object, related objects, layout. For an image tool, use this prompt and replace only the parts in `{}`. Never include the app's name, a person's name or private information.

```text
Flat modern illustration of {one concrete scene}, for the English {word or topic} "{name}" meaning {short meaning}. One clear subject centered, filling about 65% of the frame, soft rounded shapes, large flat color areas, no outlines, no shadows, no gradients. Palette: sky blue #66abff, deep blue #2054a8, warm yellow #ffb422, teal #2a9d8f, navy #002757 for small details, white; keep the object's natural color when it matters. Plain solid background #e6f0fd, no texture. No text, no letters, no numbers, no logo, no flags, no realistic people, no faces. Square 1:1.
```

For a topic add: "Keep everything important inside the central circle that covers 75% of the frame."

## 10. Images the app uses today

Sources were looked for in git history, file metadata and repo documents. By BA's rule, an image without a known source is replaced.

| Image | Used in | Source, licence | Decision |
| --- | --- | --- | --- |
| `logo.png`, `icons/icon-192x192.png`, `icons/icon-512x512.png` (three identical files, 672 px) | Logo, favicon, manifest, share image | Unknown | Replace in BRAND-02 |
| `images/common/completed.png` | End of a session | Unknown | Replace |
| `images/common/empty-state.png` | Page not found | Unknown | Replace |
| `images/common/error-state.png` | Error page | Unknown | Replace |
| `images/common/streak.png`, `streak-freeze.png`, `longest-streak.png` | Streak | Unknown | Replace |
| `images/plants/*` (7 files) | Memory level of a word | Unknown | Replace all together; keep the idea of a seed growing into a plant |
| `home/how-it-works/step1.svg` to `step4.svg` | Nowhere | Unknown | Delete |
| 98 Cloudinary URLs in `ngsl-datasets.config.ts` | System folder covers and topics | 96 files named `photo_<id>` like Unsplash, 2 `topic_fallback`. No author | Replace in IMG-02 |
| 4 Unsplash URLs in `ngsl-seeder.service.ts` | Folder covers | Unsplash, no author | Replace in IMG-02 |
| 12 Unsplash URLs in `material-data.ts` | Dictation lessons | Unsplash, no author | Replace with the dictation data set |
| Covers and avatars from `api.dicebear.com` (`packages/utils/src/avatar.ts`) | Learners' folders, people without a photo | DiceBear; licence depends on the style, not checked | Replace in IMG-05 |
| Flags, Google logo, icons | Whole app | Icon set in `packages/uikit` | Keep; not illustrations |

## 11. Telling learners

The "Data sources" page says: "Ảnh minh họa từ vựng được tạo bằng AI." In English: "Vocabulary illustrations are AI-generated."
