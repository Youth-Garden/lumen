# Seed plan: vocabulary data

Role DATA. Covers `SEED-03`, `SEED-04`, `SEED-05`, `SEED-06`, the data part of `SEED-12`, and `ADM-DATA-01`. Sources and credit lines are in `data-sources.md`; the decisions are `D-18`, `D-19`, `D-29` to `D-34`, `D-89`, `D-95` and `D-96`.

## In short

1. `pnpm dataset:build` turns locked sources and hand-made tables into one data set in the repo.
2. `pnpm seed` loads that data set. It makes no network call, never deletes user data and can run any number of times.
3. Audio is made separately, on the machine that needs it, and is not in git.

## What the data set holds

Version 1.0.0, in `backend/src/seed/dataset/output/`.

| Item | Count |
| --- | --- |
| Words | 5,693, all six NGSL lists |
| Definitions | 10,474 (9,471 from Open English WordNet, 1,003 written by AI) |
| Vietnamese meanings | 2,179 from English Wiktionary, 8,295 written by AI and marked `AI_UNREVIEWED` |
| Examples | 11,033 from Tatoeba; 337 translations from Tatoeba, 10,696 by AI |
| Synonyms and antonyms | 12,919 |
| Folders, topics, flashcards | 6, 188, 8,355 |
| Words with an illustration | 299 |
| Definitions with their own pronunciation | 110, in 80 words |

What no source has stays empty and is listed in `output/missing.json`: 1,233 words without a CEFR level, 31 without American IPA, 270 without British IPA, 254 with fewer than two examples, of which 99 have none.

## How it is built

| Step | Command (in `backend/`) | Input | Result |
| --- | --- | --- | --- |
| 1 | `pnpm dataset:fetch` | `sources/sources.lock.json` | Files in `.temp/dataset-sources/`, checked against their SHA-256 and row count |
| 2 | `pnpm dataset:snapshot:wiktionary <file>` | kaikki.org extract | `snapshots/wiktionary-en.jsonl` |
| 3 | `pnpm dataset:snapshot:tatoeba <eng.tsv> <vie.tsv> <links.tsv>` | Tatoeba exports | `snapshots/tatoeba.jsonl` |
| 4 | `pnpm dataset:build` | Locked files, snapshots, `curated/` | `output/` and its `manifest.json` |

Steps 2 and 3 are needed only when a list of words or examples changes, because both snapshots are in git. After adding a sentence to `examples.tsv`, run step 3 before step 4. The build takes about 15 seconds and stops at the first run of the quality rules that finds a problem. Building twice gives identical files.

### Files that are too large for git

| File | Size | SHA-256 |
| --- | --- | --- |
| `https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl.gz`, last modified 2026-10-30 | 534,186,395 bytes | `4d03b6cba283744756c57ff661c2c6cbfe34fcf8ff513a966576cf7d97e91a99` |
| `https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences_detailed.tsv.bz2`, export of 2026-12-19 | | `78882e1309849bc7e58f3a5e3528588a64d51eb868f670a0ad04e11cf4b4fc62` |
| `https://downloads.tatoeba.org/exports/per_language/vie/vie_sentences_detailed.tsv.bz2`, export of 2026-12-19 | | `fe7baa395aac3c5930e5d8afa7f05790e6e647af3edc2acc84e75ec3b49e6563` |
| `https://downloads.tatoeba.org/exports/per_language/eng/eng-vie_links.tsv.bz2`, export of 2026-12-19 | | `372a0de3afb0dc0ae4aa8781515a013144b030e20395c281edf0c3fbed071ab8` |

Both sites replace these files over time, so an old checksum may no longer be downloadable. That is why the parts Lumen uses are kept as snapshots.

### Which source wins

| Field | Order |
| --- | --- |
| Words and rank | The six NGSL lists, joined without regard to case |
| CEFR level | CEFR-J, then Octanove; never estimated |
| American IPA | CMUdict, then English Wiktionary |
| British IPA | Britfone, then English Wiktionary; never copied from American |
| English definition | Open English WordNet, or AI for words it lacks (pronouns, prepositions and so on) and for definitions that are too hard to read |
| Vietnamese meaning | English Wiktionary, then AI |
| Example | Tatoeba, only sentences with a named author; translation from Tatoeba, then AI |
| Topic | `curated/topic-overrides.tsv`, then the WordNet category, then "Common words" |

### Hand-made tables in `curated/`

| File | Content |
| --- | --- |
| `senses.tsv` | Which meanings a word has, their order, the Vietnamese text, and any own English definition |
| `examples.tsv` | Which Tatoeba sentence belongs to which meaning, and the AI translation |
| `topic-overrides.tsv` | Topics that the WordNet category gets wrong |
| `pronunciation.json` | Which dictionary variant to use, and the list of words whose sound changes with the part of speech |
| `images.tsv` | Which illustration belongs to which word. The drawings and their alternative texts are in `image-sources/` |

## Words that sound different in another meaning

Every word named in the review for this reason has its own pronunciation on the meaning that differs, except those below.

| Word | Why it has no second pronunciation |
| --- | --- |
| polish | The meaning "from Poland" was removed: it is another word, with a capital |
| May, March | The same: the month is not a meaning of "may" or "march" |
| contact, detail, research, finance, default, combat, mandate, recall, inside, direct | Speakers use either stress for every meaning, so no meaning has its own |
| wound, lead, read | The set holds only meanings with one sound: the injury, to guide, the present tense |
| be, have, will, can | The second sound is only the weak form in a sentence |
| email, commute, document, fragment | No source lists a second sound |

Some meanings have their own pronunciation in one accent only, because no source gives the other. Missing American: conserve (noun), frequent (verb), upgrade (noun). Missing British: incline (noun), sophisticate (noun), underestimate (noun).

## Loading

`pnpm seed` loads the words, then the badges. `pnpm seed --dry-run` prints how many rows would be added, changed, kept and removed, and writes nothing. It refuses to run in production or on a database that is not local, runs in one transaction, and records version and checksum in `vocab_seed_versions`. A first load took 25 seconds on a local database; a second one took 18 seconds and changed nothing.

| Item | Found by | Rule |
| --- | --- | --- |
| Word | `lower(term)`, also in the broken spelling of the old seed | Never deleted. Its `id` never changes, because the learner's memory hangs on it |
| Definition, example | Word and `sourceRef` | Added, updated, or removed when the data set dropped it |
| Folder, topic | A fixed `id` made from its name in the data set | Old system folders are taken over: cards move with their `id` |
| Flashcard | Folder and word | Kept, even when its word left the data set |
| Words from before the data set (`sources` is null) | | All content is replaced, because its origin is unclear |

What people did in the admin app wins:

| Case | What the seed does |
| --- | --- |
| Level, IPA or audio without a source key | Keeps it |
| Own pronunciation of a meaning that was emptied or changed | Keeps it |
| Definition or example that is `HUMAN_REVIEWED` | Leaves it alone |
| `AI_REJECTED` and the data set has the same Vietnamese text | Leaves it rejected |
| `AI_REJECTED` and the text is different | Replaces it, takes the status of the data set and clears the reason |
| Folder or topic with `updated_by` | Leaves it alone |
| Word with `created_by` | Leaves the whole word alone |
| `vocab_seed_exclusions`: `WORD`, `FOLDER`, `TOPIC`, `CARD` | Does not create it again. Cards of a removed topic stay in the folder without a topic |
| `vocab_seed_exclusions`: `CONTENT` | Adds and removes nothing in this word; what is left is still updated by the rules above |
| Any change to a word, folder or topic | Raises its `version`, so an open editor cannot overwrite it |

A replaced text is `AI_UNREVIEWED` again and returns to the review queue. The one exception is a new translation that comes from a real source: it is `SOURCED` and needs no review.

## Quality check of 200 words

The words are chosen by the hash of their spelling, so the sample does not depend on who picks it. DATA read every field on 2026-12-25; `SEED-10` is the independent check by QA.

| Coverage of the sample | |
| --- | --- |
| American IPA, British IPA | 200, 193 |
| CEFR level | 145 |
| At least two examples | 193 |
| Definitions, of which with a sourced Vietnamese meaning | 355, 75 |

| Found before correction | Words | Limit in `D-96` |
| --- | --- | --- |
| Severe | 4 (2%): the example shows another meaning (foot, projection, pro) or another part of speech (worldwide) | 2 |
| Minor | About 20 (10%), mostly stiff translations | 20 |

The sample was over the limit, so the repeated faults were searched for in the whole set:

- **Example of another meaning.** All 1,958 examples on a second or later meaning were read again. About 50 were wrong and were moved, replaced or dropped. The examples on first meanings were not all read again; in the sample one of them was wrong.
- **Stress mark inside a compound word,** as in /ˈbeˌdruːm/ for "bedroom". A rule now covers the endings that cause it; 34 words changed.
- **Old symbols in British IPA** taken from Wiktionary: insurgent, tranche, cafeteria and cashier.

All faults found in the sample were corrected, so the sample itself can no longer be used to measure the set. `SEED-10` must draw a new one.
