# Content review: vocabulary data set (SEED-03)

Date 2026-12-24. Role BA-2. Data: backend `476b1fe`, `src/seed/dataset/output/words.jsonl`, version 1.0.0, 5,693 words and 10,477 senses.

**This is an early read by an AI, to fix problems before SEED-05.** It does not replace the independent check in SEED-10, and it is not a review by a person: every `AI_UNREVIEWED` label stays as it is. No data file was changed.

## Result

- The Vietnamese is mostly right and natural. 3 of 300 random words have a sense whose Vietnamese is wrong or does not match its English definition.
- The most harmful errors are in the IPA, because they hit very frequent words. The set stores one IPA per word, but many words are pronounced differently as noun and verb. "use", "close", "read", "lead" and "live" show the wrong sound for their first sense in at least one accent.
- Counting every minor remark, 53 (17.7%) of the random words have something to improve. SEED-10 allows 3% of words with errors. The severe errors alone are at 1.7%, so DATA should fix the patterns below before QA takes its sample, and QA should decide with Lead which minor types count.
- Examples could not be read: the build has none yet.

## Method

- **Random part, 300 words.** Words sorted by NGSL rank, those without a rank last in alphabetical order, cut into six equal groups, 50 words from each. Python `random.Random(20261224)`, `sample` once per group in order.
- **Hard part, 100 words, chosen by hand:** words with many meanings, function words, sensitive words, irregular verbs. Its rates say nothing about the whole set.
- For each word: Vietnamese against the English definition and part of speech, order of senses, both IPA, level, topic.
- **Whole-set scans** by script for the patterns. They compare the two accents, look for circular definitions, and list the words of 25 topics.
- IPA was judged from knowledge of standard dictionaries, not looked up in one. Each proposed IPA needs a check against a source before it is stored.

## Error rates

Words with at least one error of the type. One word can be in several rows.

| Type | Random, 300 | Hard, 100 |
| --- | ---: | ---: |
| **Severe: wrong meaning** | 3 (1.0%) | 2 (2.0%) |
| **Severe: IPA of another word, form or stress** | 2 (0.7%) | 4 (4.0%) |
| **Any severe error** | 5 (1.7%) | 6 (6.0%) |
| Minor: meaning, slightly off | 3 (1.0%) | 2 (2.0%) |
| Minor: meaning, right but not natural | 10 (3.3%) | 0 (0.0%) |
| Minor: part of speech | 4 (1.3%) | 0 (0.0%) |
| Minor: missing, rare or badly ordered sense | 9 (3.0%) | 9 (9.0%) |
| Minor: English definition | 7 (2.3%) | 3 (3.0%) |
| Minor: IPA | 4 (1.3%) | 2 (2.0%) |
| Minor: level | 5 (1.7%) | 1 (1.0%) |
| Minor: topic | 12 (4.0%) | 3 (3.0%) |
| **Any error** | 53 (17.7%) | 25 (25.0%) |

"Level" remarks are about levels taken from the source, so they are not errors under SEED-03 and are left out of "Any error". Two notation habits (pattern 3) are not in the table; they touch 15 of the 400 words.

| Random group | Words | With a severe error | With any error |
| ---: | --- | ---: | ---: |
| 1 | ranks 1 to 926 | 0 | 8 |
| 2 | ranks 949 to 1895 | 1 | 8 |
| 3 | from rank 1906, then 3 words with no rank | 2 | 9 |
| 4 | no NGSL rank | 1 | 10 |
| 5 | no NGSL rank | 0 | 8 |
| 6 | no NGSL rank | 1 | 10 |

## Severe errors

| No. | Word | Type | Problem | Proposed fix |
| ---: | --- | --- | --- | --- |
| 99 | democracy | Meaning | Sense 2 is the belief in democracy, but the Vietnamese is "chế độ dân chủ" (the system, which is sense 1) | Sense 1 "chế độ dân chủ, nền dân chủ"; sense 2 "tư tưởng dân chủ", or drop it |
| 116 | curve | Meaning | Verb: English is "turn sharply; change direction abruptly", Vietnamese is "uốn cong, cong" | Define as "form or move in the shape of a curve" |
| 117 | overcome | IPA | Both accents stress "over"; the verb is stressed on "come" | /ˌoʊvɚˈkʌm/, /ˌəʊvəˈkʌm/ |
| 184 | deflection | IPA | UK /rɪˈflekʃən/ is the word "reflection" | /dɪˈflekʃən/ |
| 254 | prototype | Meaning | English is "a standard or typical example", Vietnamese is "nguyên mẫu, mẫu đầu tiên" (first model) | Use the sense "the first model of something, made to test it" |
| 310 | fine | Meaning | Sense 3: English is "minutely precise … differences in meaning", Vietnamese starts with "mịn" (fine powder) | Keep the Vietnamese and define it as "made of very small pieces or very thin": "mịn, mảnh" |
| 334 | unless | Meaning | "trừ khi, nếu không": "nếu không" means "otherwise", which is a different word | "trừ khi" |
| 347 | abuse | IPA | UK /əˈbjuːz/ is the verb, the first sense is the noun | /əˈbjuːs/ |
| 366 | lead | IPA | US /led/ is the metal | /liːd/ |
| 367 | read | IPA | US /red/ is the past tense | /riːd/ |
| 400 | live | IPA | US /laɪv/ is the adjective, the first sense is the verb | /lɪv/ |

## Patterns to fix in the whole set

### 1. One IPA for words with two pronunciations (severe)

`selectVariant` in `pronunciation.ts` tells variants apart only by stress and by the ending "-ate". It misses pairs that differ in a vowel or in the last consonant, and takes the first one in the dictionary.

**Wrong for the first sense. Fix now**, with an entry in `curated/pronunciation.json`:

| Word | First sense | Now | Should be |
| --- | --- | --- | --- |
| use | verb "dùng" | US and UK /juːs/ | /juːz/ |
| close | verb "đóng" | US /kloʊs/, UK /kləʊs/ | /kloʊz/, /kləʊz/ |
| lead | verb "dẫn" | US /led/ | /liːd/ |
| read | verb "đọc" | US /red/ | /riːd/ |
| live | verb "sống" | US /laɪv/ | /lɪv/ |
| abuse | noun "sự ngược đãi" | UK /əˈbjuːz/ | /əˈbjuːs/ |

**Right for the first sense, wrong for a later one:**

- Vowel or consonant: excuse, tear, wind, polish (Ba Lan).
- Stress: object, record, present, content, refuse, desert, project, progress, conduct, conflict, contract, contrast, convert, increase, import, permit, produce, rebel, reject, suspect, transfer, transport, upset, attribute, compound, extract, incline, intern, resume, minute, discount, escort, decrease. For a few of these, such as discount, decrease and transport, some speakers do not change the stress.
- Ending "-ate": separate, estimate, graduate, associate, alternate, moderate, deliberate, approximate, duplicate, delegate, advocate, elaborate, articulate, coordinate.

Proposal: an optional IPA on the definition, filled only when it differs from the word. This changes the schema and the contract, so BA-1 and BE decide. Until then, a sense with another pronunciation should not be shown beside an IPA and audio that do not fit it. The audio of SEED-06 has the same problem and should wait for this decision for these words.

### 2. Verbs with over-, under-, out- stressed on the first part (severe)

The main stress belongs on the verb.

- US and UK: overcome, undertake.
- US: overlook, underwrite, outperform, undervalue, outweigh, overcharge, overpay. Except for "overlook", which is right in British, they have no British IPA. "underwrite" and "underline" are also heard with first stress, so check them in a source.
- Already right: understand, undergo, oversee, overwhelm, underlie.
- Rule: for a word starting with over-, under- or out- whose first sense is a verb, flag a primary stress on the first syllable.

### 3. Dictionary errors and notation (minor, except "deflection")

- **Typing errors in Britfone:** deflection /rɪˈflekʃən/ (severe), renovate /ˈrennəʊveɪt/, solely /ˈsəʊlli/, bankruptcy /ˈbæŋkrʌptsi/, postcard /ˈpəʊˌskɑːd/, lightweight /ˈlaɪˌtweɪt/.
- **CMUdict variants that drop a sound:** intermediary /ˌɪnɚ…/, departmental /…ˈmenəl/. Take the variant with /t/.
- **Second stress right before the main stress:** 167 American entries, such as invite /ˌɪnˈvaɪt/ and replace /ˌriːˈpleɪs/. Standard dictionaries write /ɪnˈvaɪt/ and /rɪˈpleɪs/. Drop a second stress on the syllable just before the main one when the word has a short prefix; keep it in words like "myself".
- **/ɚ/ before a stressed vowel:** 74 American entries, such as around /ɚˈaʊnd/. Learners expect /əˈraʊnd/.
- **Weak forms in British only:** of, to, for, can, have, that, than, at, will, shall, you, be, per show the weak form, while American shows the strong one, so the two look like an accent difference. Show the strong form in both, since the word is shown alone.
- **Missing IPA:** 31 words have no American and 269 no British IPA. This follows `D-32` and is not an error.

A cheap test finds most of these: compare the consonants of the two accents. It gives 72 words in the whole set, few enough to read.

### 4. English definitions that do not help a learner (minor)

- 767 senses (7.3%) use the word itself or a form of it in the definition. Not all are bad, so read the list, starting with the 900 most frequent words.
- Definitions taken from WordNet can be scientific or point to a slightly different sense. Three of the five severe meaning errors come from this: the Vietnamese was written for the everyday sense and the definition says something else.
- Rule: when the WordNet sense is not the everyday one, write a `lumen:` definition, as was already done for prepositions.

### 5. Rare senses kept, everyday senses missing (minor)

- Rare second or third senses take a place: "cây cải dầu" (rape), "cuội kết" (conglomerate), "kẻ buôn lậu" (runner), "mưu mẹo" (device). Outside its field a word does not need them.
- 204 of the 900 most frequent words have only one sense. For most that is right ("week", "hospital"), but "put", "let", "go" and "say" deserve a second look. "do" and "have" lack their auxiliary use.
- "may", "march" and "polish" hold the meanings of "May", "March" and "Polish", which are other words. Move them out or show them with a capital.

### 6. Vietnamese spelling of borrowed words (minor)

48 senses use hyphenated spellings, such as "các-bon", "hi-đrô", "ô-xy", "ni-tơ", "đi-ô-xít", while others are written "axit", "canxi", "natri", "kali", "enzim". Choose one style. Proposal: school textbook spelling without hyphens for science words (cacbon, hiđro, oxi, nitơ), and the everyday spelling for the rest (robot, laser, container, micro, logo).

### 7. Numbers are nouns (minor)

"two" to "ninety" and "thousand" are nouns, "hundred" is a numeral. Make all of them numerals.

### 8. Topics taken from WordNet groups (minor)

The rule looks at the WordNet group of the first sense, which is often not what a learner expects:

- **Every group of people or things goes to Law:** people, population, series, queue, reception, banquet, succession. Take `noun.group` out of the Law rule and keep only the narrower roots; "police", "army" and similar words may then need an override.
- **Every perception verb goes to Thinking:** sniff, squeak, swish. Send `verb.perception` to Body or Movement.
- **Every substance goes to Science:** air, water, wood, glass, urine.
- **Common Words holds words with a clear topic:** van (Travel), goods (Business), videoconference (Technology), amenity (Places).
- **Large topics are cut by number.** "Describing" has 806 words and General English shows it as four parts with no difference in meaning. Splitting by theme (size and amount, character, opinion, state) would help more. This is an improvement, not a condition for loading.

## Level

Every level in the file names CEFR-J or Octanove as its source and none is an estimate. I did not compare them with the source files. Some look odd: goat B2 but cow and sheep A1, foot B1, user B2, community B2, and strict, contest and pray A1. Proposal: keep the source. EXP-01 orders new words by level, so a few common words may come late; an `ADMIN` can correct them later and the seed keeps the change (`D-59`).

## Sensitive words

- The strong insults and slurs I searched for are not in the set. The sensitive words in the sample have neutral Vietnamese.
- "rape", "suicide", "abortion", "kill" and "genocide" can appear as new words in any session. Proposal: keep them, but not in the first topics of a folder.
- "gay" as a noun: see the table. "race": the definition is dated.

## Minor errors

| No. | Word | Type | Problem | Proposed fix |
| ---: | --- | --- | --- | --- |
| 1 | the | Meaning | "(người, vật) đó" makes learners translate "the" as "đó" every time | "(chỉ người, vật đã xác định)" |
| 11 | let | Missing, rare or badly ordered sense | No "let's" | Add "(let's) hãy, chúng ta hãy" |
| 17 | yet | Missing, rare or badly ordered sense | No conjunction | Add "nhưng, tuy vậy" |
| 26 | range | Topic | Places & Locations, but the meaning is "phạm vi" | Numbers & Measurement |
| 27 | kid | Missing, rare or badly ordered sense | The verb "nói đùa" stands between two noun senses that both mean child | Merge the noun senses; verb last |
| 30 | focus | Level | A1 | Same |
| 32 | foot | Level | B1 for a body part | Same |
| 35 | source | Topic | Places & Locations, but the meaning is "nguồn gốc" | Communication, or Thinking & Ideas |
| 36 | drop | English definition | Sense 3 is "a shape that is spherical and small", the Vietnamese is "giọt" | "a very small amount of liquid" |
| 41 | argue | Part of speech | "lý lẽ" is a noun, the sense is a verb | "lập luận, đưa ra lý lẽ" |
| 52 | pound | Meaning | "pao" is an old word | "pound (0,454 kg)" |
| 55 | invite | English definition | "invite someone to one's house": circular and too narrow | "ask someone to come to an event or place" |
| 60 | user | Level | B2, though "use" is A1 | Same |
| 63 | sector | Missing, rare or badly ordered sense | Second sense is the geometric "hình quạt" | Drop it |
| 69 | solve | Level | A1 | Same |
| 71 | pleasure | English definition | "a fundamental feeling that is hard to define …" | "a feeling of being happy or enjoying something" |
| 81 | afford | Topic | States & Relationships | Money & Finance |
| 82 | device | Missing, rare or badly ordered sense | Second sense is "mưu mẹo, phương kế" | Drop it |
| 83 | consist | English definition | "have its essential character; be comprised or contained in …" | "be made of particular parts" |
| 104 | delight | Meaning | Verb "làm vui thích" is not natural | "làm vui sướng, làm thích thú" |
| 120 | preference | Meaning | "sự ưa thích hơn" is not natural | "sở thích, sự ưa thích" |
| 130 | carbon | Meaning | "các-bon" is a spelling few people use | "cacbon" |
| 136 | implementation | Meaning | "sự thực hiện, thi hành" misses the usual word | "sự triển khai, sự thực hiện" |
| 139 | liquid | English definition | "a substance that is liquid …" | "a substance that flows, such as water" |
| 144 | stain | Topic | Qualities & Abstract Ideas | Home & Everyday Objects |
| 146 | rose | English definition | "shrubs of the genus Rosa that bear roses" | "a garden flower with a sweet smell and thorns" |
| 153 | articulate | IPA | IPA fits the verb only; the adjective ends in /lət/ | See pattern 1 |
| 156 | bribe | Topic | Money | Law, Government & Society |
| 171 | conglomerate | Missing, rare or badly ordered sense | Second sense is the rock "cuội kết" | Drop it |
| 173 | congruent | IPA | US /ˈkɔːnɡruːˌent/ is unusual | /ˈkɑːnɡruənt/ |
| 174 | constituent | Meaning | "thành phần cấu thành" says the same thing twice | "thành phần" |
| 182 | corruption | Topic | Qualities | Law, Government & Society |
| 185 | demonstrator | Topic | Jobs, but sense 1 is "người biểu tình" | Law, Government & Society |
| 189 | dioxide | Meaning | "đi-ô-xít", as for "carbon" | "điôxít" |
| 194 | disposable | Meaning | "có sẵn để dùng (thu nhập)" is not natural | "khả dụng (thu nhập)" |
| 205 | fleet | Meaning | "hạm đội" is a navy fleet; the English is about ships of one owner | "đội tàu" |
| 206 | flextime | Topic | Common Words | Business & Work |
| 212 | garment | Meaning | "quần áo" means clothes in general, not one item | "món đồ may mặc" |
| 214 | goat | Level | B2 for a common animal; "sheep" and "cow" are A1 | Keep the source; see "Level" |
| 215 | grid | Topic | Thinking & Ideas | Numbers & Measurement |
| 218 | gut | Part of speech | "can đảm" is an adjective, the sense is a noun | "sự can đảm" |
| 230 | intermediary | IPA | US lost its /t/: /ˌɪnɚˈmiːdieri/ | /ˌɪntɚˈmiːdieri/ |
| 243 | nine | Part of speech | Part of speech is noun, but "hundred" is a numeral | numeral |
| 244 | nineteen | Part of speech | As for "nine" | numeral |
| 254 | prototype | Topic | Thinking & Ideas | Technology & Devices |
| 255 | purser | Meaning | "tiếp viên trưởng (tàu, máy bay)" does not fit an officer who keeps a ship's accounts | "người quản lý tài vụ và hành khách trên tàu" |
| 258 | rape | Missing, rare or badly ordered sense | Third sense is the plant "cây cải dầu" | Drop it |
| 265 | respective | Meaning | "riêng của từng cái" sounds wrong for people | "tương ứng, của từng người (cái)" |
| 267 | runner | Missing, rare or badly ordered sense | Third sense is "kẻ buôn lậu" | Drop it |
| 271 | sender | Topic | Jobs | People & Roles, or Communication |
| 272 | serial | IPA | US /ˈsɪˌriːəl/ has a wrong second stress | /ˈsɪriəl/ |
| 282 | swiftly | English definition | "in a swift manner" | "quickly" |
| 286 | temporal | Missing, rare or badly ordered sense | Second sense is "(thuộc) thái dương" | Drop it unless NAWL needs it |
| 297 | urine | Topic | Science & Research | Body |
| 304 | get | Meaning | Sense 3 "làm cho" is too vague for "cause to move or be in a position" | "đưa, chuyển (vào vị trí)" |
| 307 | charge | Missing, rare or badly ordered sense | No "charge a battery" | Add "sạc (pin)" |
| 309 | address | Missing, rare or badly ordered sense | No "deal with a problem" | Add "giải quyết (vấn đề)" |
| 311 | mean | English definition | "mean or intend to express …" | "have a particular meaning" |
| 318 | race | English definition | "people who are believed to belong to the same genetic stock" is dated | "a group of people sharing physical features such as skin colour" |
| 342 | neither | Level | B2 | Same |
| 346 | drug | Meaning | Verb "administer a drug to" is wider than "đánh thuốc mê" | "cho uống thuốc, đánh thuốc" |
| 348 | gay | Missing, rare or badly ordered sense | The noun comes first; as a noun the word can offend | Adjective first; mark the noun as sometimes offensive, or drop it |
| 349 | suicide | Topic | Activities & Actions: a poor neighbour for "attendance" and "routine" | Health & Medicine |
| 354 | bloody | Missing, rare or badly ordered sense | No informal British use as an intensifier | Add it, marked informal |
| 356 | hell | Topic | Thinking & Ideas | Common Words |
| 365 | wind | IPA | IPA fits "gió" only; "quấn" is /waɪnd/ | See pattern 1 |
| 368 | tear | IPA | IPA fits "nước mắt" only; "xé" is /ter/, /teə/ | See pattern 1 |
| 370 | found | English definition | "set up or found" | "start an organization or a city" |
| 375 | catch | Topic | Thinking & Ideas, but sense 1 is "bắt, chộp lấy" | Movement & Handling |
| 382 | strike | Missing, rare or badly ordered sense | "stop working" exists only as a noun | Add the verb "đình công" |
| 389 | figure | Missing, rare or badly ordered sense | No "person" or "body shape" | Add "nhân vật", "vóc dáng" |
| 395 | do | Missing, rare or badly ordered sense | No auxiliary use, the most frequent one | Add "(trợ động từ dùng trong câu hỏi và phủ định)" |
| 396 | have | Missing, rare or badly ordered sense | No auxiliary use and no "have to" | Add both: "đã (thì hoàn thành)", "phải" |
| 398 | as | Missing, rare or badly ordered sense | "khi, trong khi" stands before the more common "như" | "như" first |

## Words read

Numbers match the tables. A word without a row in the tables had no remark.

**Random, 1 to 300**

- Group 1: 1.the 2.of 3.so 4.can 5.day 6.too 7.own 8.ask 9.something 10.put 11.let 12.month 13.business 14.offer 15.young 16.low 17.yet 18.expect 19.deal 20.soon 21.past 22.wait 23.father 24.please 25.nice 26.range 27.kid 28.education 29.serve 30.focus 31.technology 32.foot 33.court 34.store 35.source 36.drop 37.drink 38.necessary 39.final 40.comment 41.argue 42.military 43.club 44.mile 45.indicate 46.propose 47.argument 48.bill 49.central 50.earn
- Group 2: 51.prefer 52.pound 53.replace 54.exchange 55.invite 56.effective 57.handle 58.primary 59.examine 60.user 61.partner 62.institution 63.sector 64.wave 65.global 66.roll 67.ball 68.flight 69.solve 70.apparently 71.pleasure 72.mostly 73.expand 74.award 75.finance 76.hate 77.comfortable 78.noise 79.citizen 80.component 81.afford 82.device 83.consist 84.grade 85.elect 86.association 87.youth 88.retire 89.analyze 90.shout 91.yard 92.considerable 93.frequently 94.coast 95.construct 96.permanent 97.appoint 98.resolution 99.democracy 100.nearby
- Group 3: 101.climate 102.breathe 103.revolution 104.delight 105.assistance 106.publication 107.string 108.cloud 109.inspire 110.routine 111.apartment 112.wound 113.invitation 114.adviser 115.confident 116.curve 117.overcome 118.exam 119.bend 120.preference 121.rapid 122.barrier 123.coal 124.promotion 125.accomplish 126.salt 127.weigh 128.exceed 129.penalty 130.carbon 131.species 132.grandmother 133.coin 134.stair 135.complexity 136.implementation 137.hurry 138.controversial 139.liquid 140.swear 141.experimental 142.attendance 143.voluntary 144.stain 145.gaze 146.rose 147.thirst 148.acceptance 149.accessible 150.accessory
- Group 4: 151.algorithm 152.analytical 153.articulate 154.athletic 155.biodiversity 156.bribe 157.broaden 158.bubble 159.calculator 160.casual 161.caution 162.charitable 163.clash 164.cloudy 165.collateral 166.comparable 167.compartment 168.conditioner 169.conductor 170.congestion 171.conglomerate 172.congressional 173.congruent 174.constituent 175.constrain 176.continually 177.contradictory 178.contrary 179.conviction 180.corn 181.correspondent 182.corruption 183.credential 184.deflection 185.demonstrator 186.denominator 187.determinant 188.dilute 189.dioxide 190.disability 191.disastrous 192.disconnect 193.discrepancy 194.disposable 195.dissection 196.dive 197.doorman 198.economical 199.endorse 200.enforceable
- Group 5: 201.exert 202.exile 203.fairness 204.fierce 205.fleet 206.flextime 207.flourish 208.fluid 209.foreigner 210.fossil 211.fundamentally 212.garment 213.geographical 214.goat 215.grid 216.grocery 217.gum 218.gut 219.hacker 220.halfway 221.hardware 222.healthcare 223.illogical 224.imperative 225.inequality 226.influential 227.informal 228.installment 229.intangible 230.intermediary 231.intermediate 232.internet 233.intervene 234.lane 235.lease 236.lender 237.mandate 238.mineral 239.misidentify 240.monopolist 241.naked 242.nicely 243.nine 244.nineteen 245.outflow 246.outright 247.overhaul 248.paralegal 249.peasant 250.physician
- Group 6: 251.projection 252.proportional 253.prosperity 254.prototype 255.purser 256.quit 257.rainfall 258.rape 259.realization 260.reconcile 261.refusal 262.rental 263.replacement 264.reproduction 265.respective 266.restate 267.runner 268.salespeople 269.scorecard 270.seafood 271.sender 272.serial 273.sewer 274.smuggle 275.soar 276.sock 277.staple 278.stapler 279.suitcase 280.summit 281.surgeon 282.swiftly 283.syllable 284.tactical 285.telecommunication 286.temporal 287.temporarily 288.terror 289.traditionally 290.trash 291.tremendous 292.unavailable 293.underestimate 294.unexpected 295.unfavorable 296.upbeat 297.urine 298.utilization 299.widespread 300.willingness

**Hard, 301 to 400**

301.bank 302.run 303.set 304.get 305.take 306.make 307.charge 308.issue 309.address 310.fine 311.mean 312.current 313.subject 314.bear 315.light 316.right 317.bar 318.race 319.case 320.draw 321.spring 322.match 323.season 324.sentence 325.volume 326.by 327.for 328.with 329.should 330.would 331.might 332.although 333.however 334.unless 335.whether 336.since 337.while 338.through 339.upon 340.shall 341.ought 342.neither 343.sex 344.kill 345.gun 346.drug 347.abuse 348.gay 349.suicide 350.breast 351.slave 352.terrorist 353.black 354.bloody 355.damn 356.hell 357.abortion 358.pregnant 359.immigrant 360.poor 361.lie 362.lay 363.rise 364.raise 365.wind 366.lead 367.read 368.tear 369.bind 370.found 371.fall 372.feel 373.leave 374.bring 375.catch 376.seek 377.shrink 378.cast 379.cut 380.spread 381.burst 382.strike 383.hang 384.shed 385.wear 386.yield 387.interest 388.capital 389.figure 390.table 391.wake 392.choose 393.must 394.may 395.do 396.have 397.about 398.as 399.die 400.live

## Order of work for DATA

1. The five severe meanings, the six words in pattern 1, pattern 2 and "deflection".
2. Weak forms, dictionary errors, numerals, and the spelling of borrowed words: each is one rule.
3. Topics: remove the two rules named above, then read the lists of Law, Thinking and Common Words.
4. Definitions and missing senses, most frequent words first.
5. Run the scans again, then hand over to QA for SEED-10.
