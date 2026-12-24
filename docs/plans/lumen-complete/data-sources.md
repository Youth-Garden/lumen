# Data sources

Date 2026-12-24. Role DATA. For the "Data sources" page (`SEED-09`) and the credit on each word.

The value in the "Source" column is the exact text stored in the database (`sources.*.source`, `vocab_definitions.source`, `vocab_examples.source`), so the page and the word view can look it up.

## Sources in use

| Source | What it gives | Version | Downloaded | Licence | Home page |
|---|---|---|---|---|---|
| New General Service List project | The 6 word lists and their ranks | NGSL 1.2, NGSL-Spoken 1.2, NDL 1.1, NAWL 1.2, BSL 1.20, TSL 1.2 | 2026-12-24 | CC BY-SA 4.0 | https://www.newgeneralservicelist.com |
| `CEFR-J Vocabulary Profile 1.5` | CEFR level A1 to B2 | 1.5, commit `d4e45b7` | 2026-12-24 | Free for research and commercial use with citation | http://www.cefr-j.org |
| `Octanove Vocabulary Profile C1/C2 1.0` | CEFR level C1 and C2 | 1.0, commit `d4e45b7` | 2026-12-24 | CC BY-SA 4.0 | https://github.com/openlanguageprofiles/olp-en-cefrj |
| `Open English WordNet 2025` | English definitions, synonyms, antonyms | 2025 edition | 2026-12-24 | CC BY 4.0 and WordNet License | https://en-word.net |
| `CMU Pronouncing Dictionary` | American IPA, converted from ARPABET | commit `7479086` | 2026-12-24 | BSD-2-Clause | https://github.com/cmusphinx/cmudict |
| `Britfone 3.0.1` | British IPA | 3.0.1, commit `1062be1` | 2026-12-24 | MIT | https://github.com/JoseLlarena/Britfone |
| `English Wiktionary` | Vietnamese meanings; IPA that the two dictionaries above do not have; word forms used to find examples | Extract by kaikki.org, last modified 2026-10-30 | 2026-12-24 | CC BY-SA 4.0 | https://en.wiktionary.org |
| `Tatoeba` | Example sentences and some Vietnamese translations | Export of 2026-12-19 | 2026-12-24 | CC BY 2.0 FR | https://tatoeba.org |
| `AI` | Vietnamese meanings and translations that no source has; 1,003 English definitions | Written by Claude for Lumen | 2026-12-24 | Original content | none |

**Fonts and icons of the interface.** Not learning content, so not on the "Data sources" page. The licence text of the icons is next to them; the one of the admin font is a condition of `D-187`.

| Item | Where | Licence |
| --- | --- | --- |
| Be Vietnam Pro, package `@fontsource/be-vietnam-pro`, served by the app itself | Admin app only (`D-187`) | SIL OFL 1.1 |
| Be Vietnam Pro through `next/font` | Web app | SIL OFL 1.1 |
| Lucide icons | Both apps, `packages/uikit/src/icons` | ISC |

**Word pictures.** 299 pictures drawn as SVG for Lumen. No outside image is used.

**Word audio** (`D-33`). Made on the machine that needs it and kept out of git; see `seed-plan.md`. Nothing is uploaded.

| Item | What it gives | Version | Licence |
| --- | --- | --- | --- |
| Kokoro-82M, ONNX files by onnx-community | Synthetic American and British voices, spoken from the stored IPA | 1.0, revision `1939ad2` | Apache 2.0 |

Not used: FVDP, Vietnamese Wiktionary, MyMemory, Google Translate, Oxford, TFLAT, Tatoeba audio.

## Attribution lines to show

- **NGSL project:** "Word lists from the New General Service List Project by Dr. Charles Browne, Dr. Brent Culligan and Joseph Phillips, CC BY-SA 4.0."
- **CEFR-J:** "The CEFR-J Wordlist Version 1.5. Compiled by Yukio Tono, Tokyo University of Foreign Studies. Retrieved from http://www.cefr-j.org/download.html on 1/20/2020." This is the wording the authors ask for; the date is the date of their own release.
- **Octanove:** "Octanove Vocabulary Profile C1/C2 1.0 by Octanove Labs, CC BY-SA 4.0."
- **Open English WordNet:** "Open English WordNet 2025 by the Open English WordNet Team, CC BY 4.0, derived from Princeton WordNet."
- **CMUdict:** "The CMU Pronouncing Dictionary. Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved." The BSD licence asks for its full text; link to the `LICENSE` file of the repository.
- **Britfone:** "Britfone. Copyright (c) 2017 Jose Llarena, MIT License."
- **Wiktionary:** "Vietnamese translations and some pronunciations from English Wiktionary contributors, CC BY-SA 4.0. Changed: selected and cleaned up."
- **Tatoeba:** "Example sentences from Tatoeba, CC BY 2.0 FR." Each sentence also needs its author: `attribution.author`, and `attribution.translationAuthor` when the translation is from Tatoeba. Link: `https://tatoeba.org/sentences/show/{sourceRef}`.
- **AI:** "Meanings and translations marked 'AI, not reviewed yet' were written by AI and nobody has checked them."

The dataset changes and combines share-alike data (NGSL, Octanove, Wiktionary). If Lumen ever publishes the dataset itself, the parts from these sources must stay under CC BY-SA 4.0. This is a reading of the licences, not legal advice.

## What the marks mean

- `translationStatus = SOURCED`: every part of the meaning is a Vietnamese translation listed in English Wiktionary for the same word and part of speech, or the sentence translation is from Tatoeba. Which translation belongs to which WordNet sense was still decided by AI.
- `translationStatus = AI_UNREVIEWED`: the Vietnamese text was written by AI.
- `translationStatus = HUMAN_REVIEWED`: set only in the admin app by a real person. The dataset never contains it.
- A `sourceRef` that starts with `lumen:` is a definition WordNet does not have (pronouns, prepositions, interjections and so on). Its English text was written by AI and `source` is `AI`. Some definitions with a WordNet `sourceRef` were rewritten in simpler words; their `source` is `AI` too. Read `source`, not `sourceRef`, to know who wrote the text.
- An empty level or IPA means that no source has it. Nothing is estimated and British IPA is never copied from American.
