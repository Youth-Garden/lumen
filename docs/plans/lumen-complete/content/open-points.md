# Points to settle before publishing

Role BA, 2026-12-24. The pages stay marked "Draft" / "Bản nháp" until the owner approves them (`D-88`). BA is not a lawyer; nothing here is legal advice.

## Blanks the owner fills in

The same blank has the same value everywhere. A page with a blank must not be published.

| Vietnamese | English | Where | What is known |
| --- | --- | --- | --- |
| `[TÊN ĐƠN VỊ VẬN HÀNH]` | `[OPERATOR NAME]` | Both pages | Nothing in the repo |
| `[ĐỊA CHỈ]` | `[ADDRESS]` | Both pages | Nothing in the repo |
| `[EMAIL LIÊN HỆ]` | `[CONTACT EMAIL]` | Both pages | Use the same address as the `supportEmail` setting |
| `[NGÀY HIỆU LỰC]` | `[EFFECTIVE DATE]` | Both pages | The day of publishing |
| `[NHÀ CUNG CẤP LƯU TỆP]` | `[FILE STORAGE PROVIDER]` | Privacy | Cloudinary or an S3-compatible bucket, such as Cloudflare R2, depending on settings |
| `[NHÀ CUNG CẤP CƠ SỞ DỮ LIỆU]` | `[DATABASE PROVIDER]` | Privacy | `README.md` says Neon |
| `[NHÀ CUNG CẤP BỘ NHỚ TẠM]` | `[TEMPORARY STORAGE PROVIDER]` | Privacy | `README.md` says Upstash |
| `[NHÀ CUNG CẤP MÁY CHỦ]` | `[HOSTING PROVIDER]` | Privacy | Unknown |
| `[QUỐC GIA LƯU DỮ LIỆU]` | `[COUNTRIES WHERE DATA IS STORED]` | Privacy | Unknown; look up the region at each provider |
| `[THỜI GIAN GIỮ NHẬT KÝ LỖI]` | `[ERROR LOG RETENTION]` | Privacy | Depends on the host |
| `[THỜI GIAN GIỮ BẢN SAO LƯU]` | `[BACKUP RETENTION]` | Privacy | Depends on the database provider |
| `[QUY ĐỊNH VỀ ĐỘ TUỔI]` | `[AGE RULE]` | Both pages | See lawyer point 2 |
| `[CÁCH BÁO THAY ĐỔI QUAN TRỌNG]` | `[HOW IMPORTANT CHANGES ARE ANNOUNCED]` | Both pages | Proposal: a notice in the app 14 days before |
| `[CAM KẾT BÁO TRƯỚC KHI NGỪNG DỊCH VỤ]` | `[NOTICE BEFORE THE SERVICE ENDS]` | Terms | Proposal: 30 days, with time to download data |
| `[ĐIỀU KHOẢN TRÁCH NHIỆM]` | `[LIABILITY CLAUSE]` | Terms | A lawyer writes it |
| `[LUẬT ÁP DỤNG VÀ NƠI GIẢI QUYẾT TRANH CHẤP]` | `[GOVERNING LAW AND PLACE FOR DISPUTES]` | Terms | A lawyer writes it |

## Decisions for the owner

1. **Leaderboard (`D-63`).** Everyone who studies is shown with name and picture, and cannot hide. A Google name is taken automatically. BA proposes a switch to hide oneself before real users join.
2. **Staff action log.** It is kept without an end date. BA proposes a fixed period, such as 2 years.
3. **Direct database access.** Who has it, and is it recorded?
4. **Requests by email.** Who answers requests about personal data, and how fast? A locked person cannot use the download or delete buttons, so email is their only way.
5. **"Lumen is free of charge at present"** in the terms. The code has no payment feature. Confirm the sentence.
6. **"No ads and no tracking".** True today. Adding such a tool later means changing the page first.
7. **"For nothing else"** in the terms, about names, pictures and folders. This is a promise; confirm it.
8. **Domain `lumen.app`.** Emails use it. Confirm that you own it, or give another one.

## Questions for a lawyer

1. Duties under Vietnamese personal data law, and the law of other countries if learners there can sign up: legal basis, consent, registration or impact assessment, deadlines for requests and for reporting a leak.
2. Minimum age, and consent of a parent. The app does not ask for age today, so a rule may need a new step at sign-up.
3. Sending personal data abroad, since the providers may store it outside the learner's country. Contracts with each provider.
4. Whether "By continuing, you agree" under the sign-in button is enough consent, including for people who already have an account and for the leaderboard.
5. Whether Google's script and the browser storage need consent before loading.
6. The liability clause, governing law, and the right to lock an account.
7. The name "Lumen" as a trademark (`D-69`).
8. Content licences: CC BY-SA 4.0 when several sources are combined, CC BY 2.0 FR attribution for each sentence, and the WordNet, BSD and MIT notices. Does the data sources page fulfil them?
9. Whether it is enough to say that content and pictures were made by AI, and whether the terms of the tools allow this use. Images from Antigravity must not ship before its terms are checked (`D-34`).
