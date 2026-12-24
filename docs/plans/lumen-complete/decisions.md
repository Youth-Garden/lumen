# Quyết định của BA

Ngày chốt: 2026-12-24. Người chốt: BA, theo ủy quyền của chủ dự án khi chủ không theo dõi.

Ba mục ghi "chờ chủ xác nhận" (`D-29`, `D-31`, `D-37`) là mặc định do Research đề xuất. Đội vẫn làm theo các mục này cho đến khi chủ đổi. Chủ cũng nên xem lại `D-02`, `D-50` và `D-63`.

`D-100` to `D-149` belong to BA-2: RBAC decisions are in `spec-rbac.md`, admin decisions in `spec-admin.md`. BA accepts `D-100` to `D-111` and `D-120` to `D-143` and, for the learner experience in `spec-experience.md`, `D-150` to `D-166`.

## Phạm vi

### D-01. Lumen "hoàn thành" gồm những gì?

- **Chọn (đổi ngày 2026-12-24 theo yêu cầu của chủ):** một nền tảng học từ vựng dùng được thật. Gồm các tính năng README gốc nêu, tài liệu trong `documents/features/`, và bốn phần mới: thuật toán ghi nhớ FSRS, phân quyền RBAC, app quản trị, trọn vòng trải nghiệm từ đăng ký tới xuất và xóa dữ liệu cá nhân.
- **Để lại sau:** kiểm tra đầu vào, ngữ pháp, đọc hiểu, đề thi thử, trắc nghiệm riêng, nói và viết với AI, thanh toán, ứng dụng di động.
- **Vì sao:** chủ yêu cầu bốn phần mới. README gọi Lumen là nền tảng học từ vựng. Các phần kia chỉ có trong `01-product-idea.md` hoặc README của web; code cũ của chúng đã bị chủ động gỡ (`bfb964f` ở frontend, `a5c74bc` ở backend). Làm lại cần nội dung có bản quyền hoặc dịch vụ trả phí.
- **Đảo lại:** thêm mục vào backlog và viết đặc tả riêng. Không có gì bị xóa.

### D-02. Có làm lại nghe chép không, dù FE đã bị gỡ?

- **Chọn:** có, ở P2.
- **Vì sao:** README gốc vẫn ghi đây là tính năng chính và backend vẫn còn API. Đây là quyết định dễ gây tranh cãi nhất, chủ nên xem lại khi quay về.
- **Đảo lại:** bỏ FEAT-02, FEAT-03, SEED-07 và xóa mục này khỏi README. Quyết trước khi bắt đầu FEAT-02 thì không tốn công.

### D-03. Thứ tự ưu tiên?

- **Chọn (đổi ngày 2026-12-24):** RBAC và thuật toán ghi nhớ trước, rồi phần Content của trang quản trị, rồi các phần quản trị khác và trải nghiệm. Dữ liệu mẫu, sửa lỗi và giao diện đang làm vẫn chạy song song, trừ các mục bị thay thế nêu ở đầu `backlog.md`.
- **Vì sao:** đúng thứ tự chủ giao. Hai phần đầu đổi bảng dữ liệu và tiến độ của người dùng, làm sau sẽ phải sửa lại mọi thứ xây trên chúng.
- **Đảo lại:** đổi thứ tự trong `backlog.md`.

### D-04. Dùng thuật toán ôn nào? (đã thay bằng `D-74`)

- **Chọn:** SRS tự viết theo `documents/srs-specification.md`. Sửa README bỏ `ts-fsrs`.
- **Vì sao:** code và dữ liệu tiến độ đã theo đặc tả này; `ts-fsrs` không được dùng ở đâu.
- **Đảo lại:** cần đặc tả mới và chuyển đổi dữ liệu tiến độ.

## Sửa lệch FE/BE

### D-05. Cập nhật hồ sơ dùng `PUT` hay `POST`?

- **Chọn:** `PUT`, sửa ở FE.
- **Vì sao:** đây là thao tác sửa và backend đã công bố `PUT`.
- **Đảo lại:** đổi decorator ở backend và lời gọi ở FE.

### D-06. Ô ảnh đại diện hoặc số điện thoại để trống nghĩa là gì?

- **Chọn:** gỡ giá trị; FE gửi `null`. Chuỗi rỗng là không hợp lệ.
- **Vì sao:** phân biệt rõ "không đổi" với "gỡ bỏ" và giữ kiểm tra URL.
- **Đảo lại:** cho DTO tự đổi chuỗi rỗng thành `null`.

### D-07. Có giữ số điện thoại không?

- **Chọn:** giữ, trả về trong API và cho sửa trong form hồ sơ.
- **Vì sao:** cột, DTO nhận vào và kiểu dữ liệu FE đã có. Commit backend `49835ba` (2026-09-20) đã chủ động bỏ `phone` khỏi phản hồi nhưng không ghi lý do. BA vẫn trả lại vì chỉ chủ tài khoản đọc được số của mình, và không trả thì form lưu xong sẽ hiện ô trống. Chủ nên xem lại nếu từng có lý do riêng.
- **Đảo lại:** bỏ ô nhập và trường trong phản hồi.

### D-08. Ai được sửa kho từ chung?

**Replaced** by `D-103` (permissions instead of the `ADMIN` role) and `D-123` (words are changed only through `/api/admin/vocabulary/words`). The text below applies until ADM-BE-01 ships.

- **Chọn:** chỉ `ADMIN`. Khi có RBAC thì đổi thành quyền theo hành động; `@Roles(ADMIN)` giữ nguyên tới lúc đó.
- **Vì sao:** một người dùng thường có thể xóa từ của mọi người.
- **Đảo lại:** gỡ `@Roles` ở ba API.

### D-09. Ai được thêm thẻ vào thư mục?

**Partly replaced** by `spec-admin.md`: staff with `folder.*` or `topic.*` edit system folders through the admin APIs, not only the seed. The learner APIs keep this rule for everyone, staff included.

- **Chọn:** chỉ người tạo thư mục. `ADMIN` không có ngoại lệ; thư mục hệ thống được cập nhật bằng seed.
- **Vì sao:** cùng quy tắc với gỡ thẻ, sửa và xóa thư mục.
- **Đảo lại:** thêm điều kiện vai trò trong handler.

### D-10. Thư mục riêng của người khác trả 403 hay 404?

- **Chọn:** 404. Thư mục hệ thống trả 403 khi cố sửa, vì ai cũng thấy nó.
- **Vì sao:** 403 cho biết thư mục đó có tồn tại. API chi tiết thư mục đã trả 404.
- **Đảo lại:** đổi mã lỗi trong handler.

### D-11. Xử lý hai đường dẫn không hoạt động thế nào?

- **Chọn:** bỏ `folders/:id/flashcards` và `flashcards/due`.
- **Vì sao:** chưa từng hoạt động, FE không gọi, và quy tắc dự án cấm bí danh tương thích.
- **Đảo lại:** dùng `@Get([...])` với nhiều đường dẫn.

### D-12. Một thẻ lỗi trong lô ôn thì sao? (đã thay bằng `D-82`)

- **Chọn:** không ghi cả lô.
- **Vì sao:** FE giữ được toàn bộ kết quả và gửi lại mà không ghi trùng.
- **Đảo lại:** trả danh sách thẻ lỗi và ghi phần còn lại.

### D-13. `limit` tối đa là bao nhiêu?

- **Chọn:** 500.
- **Vì sao:** đây là mức cao nhất FE đang dùng (`topic-detail-page.tsx:129`).
- **Đảo lại:** đổi hằng số. Muốn giảm thì FE phải tải theo trang trước.

### D-38. Mã không phải uuid thì trả gì?

- **Chọn:** 400 `VALIDATION_ERROR` ở mọi API vocabulary. FE hiện trang không tìm thấy khi mã nằm trên địa chỉ trang.
- **Vì sao:** hiện Postgres báo lỗi và API trả 500.
- **Đảo lại:** gỡ phần kiểm tra ở DTO và tham số đường dẫn.

### D-39. Người tạo thư mục hệ thống có được sửa không?

**Partly replaced**, same as `D-09`: kept in the learner APIs, while the admin APIs follow permissions.

- **Chọn:** không. Mọi người đều nhận `isSystem: true` và bị 403.
- **Vì sao:** đúng D-09. Người dùng không tự đặt được `category`, nên không ai mất quyền với thư mục riêng.
- **Đảo lại:** thêm ngoại lệ cho người tạo trong một hàm kiểm tra dùng chung.

### D-40. Thêm từ có tự lấy âm thanh từ mạng không?

- **Chọn:** không. Bỏ lời gọi tới dictionaryapi.dev; trường thiếu thì để trống.
- **Vì sao:** đúng D-19 và D-32. Việc thêm từ cũng không còn phụ thuộc dịch vụ ngoài.
- **Đảo lại:** khôi phục hàm trong `dictionary-audio.helper.ts` sau khi duyệt nguồn.

### D-41. Sửa thư mục nhận gì?

- **Chọn:** `name` 1–100 ký tự, `description` tối đa 500 ký tự, `null` để xóa mô tả. Tạo thư mục dùng cùng giới hạn.
- **Vì sao:** cùng quy tắc với D-06. Form tạo hiện bắt tên từ 3 ký tự, chặn các tên hợp lệ như "IT".
- **Đảo lại:** đổi giới hạn ở DTO và schema của form.

### D-58. BUG-01 sửa ở đâu?

- **Chọn:** chỉ sửa backend: bỏ đọc cookie `jwta` và `jwtr`. Frontend giữ nguyên cookie cờ `jwta`.
- **Vì sao:** đúng D-27. Backend không còn ghi hai cookie này nên việc đọc chúng là code thừa. Chỉ đổi thứ tự đọc thì chưa đủ, vì cookie rác vẫn được dùng khi thiếu Bearer. Đổi tên cookie ở frontend không sửa được gốc và làm người đang đăng nhập phải đăng nhập lại.
- **Đảo lại:** nếu sau này chuyển sang cookie HttpOnly thì làm trọn cả hai phía, kèm chống CSRF, và dùng tên khác với cookie cờ.

## Lõi học tập

### D-14. Ôn đúng trước hạn được tính thế nào? (đã thay bằng `D-74`)

- **Chọn:** vẫn tính là hoạt động và có XP, nhưng không đổi cấp, điểm hay hạn ôn. Trả lời sai thì luôn bị trừ.
- **Vì sao:** đặc tả SRS chỉ công nhận lần ôn khi đã đến hạn, nhưng không nói rõ trường hợp ôn sớm.
- **Đảo lại:** bỏ điều kiện trong `user-progress.aggregate.ts`.

### D-15. Ôn đúng hạn nhưng chưa đủ lần để lên cấp thì hẹn khi nào? (đã thay bằng `D-74`)

- **Chọn:** hiện tại cộng khoảng cách của cấp hiện tại.
- **Vì sao:** code hiện không dời hạn, nên từ vẫn báo cần ôn ngay sau khi vừa ôn đúng. Đặc tả không nêu.
- **Đảo lại:** sửa cùng chỗ với D-14.

### D-16. Khi nào một từ được tính là "đã học"? (đã thay bằng `D-77`)

- **Chọn:** từ cấp 1 trở lên.
- **Vì sao:** đặc tả cần 6 lần đúng để lên cấp 1, còn truy vấn đang tính từ 5 lần. Số "đã học" của một số người có thể giảm nhẹ.
- **Đảo lại:** trả lại điều kiện trong bốn truy vấn.

### D-17. Mức tối đa của lượt đóng băng chuỗi?

- **Chọn:** 5 lượt, giá 500 XP, áp dụng cả khi mua.
- **Vì sao:** theo tài liệu tính năng. Người đang có hơn 5 lượt được giữ nguyên.
- **Đảo lại:** đổi hằng số.

## Memory algorithm

Full rules: `spec-memory.md`.

### D-74. Which review algorithm? (replaces D-04, D-14, D-15)

- **Choice:** FSRS-7 through `ts-fsrs` 6.0.1, pinned, default parameters, desired retention 90%, one 10-minute learning step, longest interval 365 days, fuzz on. Calculated in the backend only.
- **Why:** the owner chose FSRS from an open-source library. FSRS-7 is the library default and models several reviews in one day, which every Lumen session has.
- **To reverse:** add a new configuration id. Moving to FSRS-6 means replaying the log, because the two store different states.

### D-75. Does progress belong to a flashcard or a word?

- **Choice:** to a word. One schedule per learner and word, across all folders.
- **Why:** people remember words, not cards. Today the same word in two folders is learned twice, and deleting a folder deletes the progress.
- **To reverse:** hard after release; states would have to be copied back to each flashcard.

### D-76. How do exercises become ratings?

- **Choice:** any wrong exercise is Again; passing typing is Good; passing with a hint is Hard in the review stage. "Already known" is Easy. "Learn this word" is Again. Flashcards let the learner choose among four. The backend decides, not the web app. "Temporary memory" is removed.
- **Why:** multiple choice can be guessed, and an exercise cannot show that a word was easy. Rating a word the learner has just been shown as Good would schedule it as if they already knew it.
- **To reverse:** change one mapping function. The log keeps the evidence, so past reviews can be graded again.

### D-77. What do levels and "learned" mean now? (replaces D-16)

- **Choice:** levels 0 to 5 come from the stage and the scheduled interval, with the old interval bounds. Learned means level 1 or higher.
- **Why:** plants and statistics keep working, and converted words keep their level.
- **Downside:** a wrong answer drops a word to level 1 at once, where the old rules dropped one level. After it is relearned, the level climbs with the interval.
- **To reverse:** change one domain function and recalculate the stored level.

### D-78. How is old progress converted?

- **Choice:** by a command, not in the SQL migration. Due times stay. The memory state is one the library produces after a fixed number of Good ratings per old level. The old table is kept as a backup, with a command to go back.
- **Why:** no review history exists, and the library's guide warns against inventing state values by formula.
- **To reverse:** `pnpm memory:restore-legacy`.

### D-79. Which day is "today"? (changes D-62 for everything except the leaderboard)

- **Choice:** midnight to midnight in the learner's time zone, updated from the device unless set by hand. The leaderboard week stays on the server's day.
- **Why:** a server in UTC would start the day at 07:00 in Vietnam.
- **To reverse:** force one time zone for all accounts.

### D-80. What are the daily limits?

- **Choice:** 10 new words and 100 reviews per day, editable by the learner. Limits control what is offered, never what is recorded. "Study more" adds up to 20 due words, or 10 new words when none is due, each time it is chosen.
- **Why:** 10 new words fill the default goal of 10 minutes for new accounts (`D-154`); unlimited reviews after a break make people quit. The numbers are a BA choice, not measured.
- **To reverse:** change two constants.

### D-81. What happens after a long break?

- **Choice:** spread overdue words by the daily limit, highest chance of recall first, and pause new words until the backlog is within the limit. Never reset progress.
- **Why:** it saves words that are still remembered. Not measured on Lumen learners.
- **To reverse:** change the sort order or the pause rule.

### D-82. How are repeats, late reviews and two devices handled? (replaces D-12 for reviews)

- **Choice:** the client gives each review an id, which counts once. Reviews apply in the order they happened, replaying later ones when needed. An item that cannot apply is skipped without rejecting the rest.
- **Why:** results wait on the device when offline. One deleted word must not block them for good.
- **To reverse:** apply in arrival order; simpler, but two devices can end with a wrong schedule.

### D-83. How much XP does a review give?

- **Choice:** 1 XP and 1 minute per word per day.
- **Why:** each word now makes several reviews in one session. Counting them all would reward answering wrong and undoing.
- **To reverse:** change the check in the review command.

### D-84. How long is the review log kept?

- **Choice:** until the account is deleted. Undone and reset rows are marked, not removed.
- **Why:** training parameters later needs the full history.
- **To reverse:** add a cleanup job.

## Seed and admin edits

### D-89. How does the seed avoid undoing an admin's work on one word?

- **Choice:** two rules added to `spec-admin.md`.
  1. When an admin deletes a definition or example that came from the seed, or rewrites its English, one row with kind `CONTENT` and the lower-cased term goes into `vocab_seed_exclusions`. The seed then adds no definition or example to that word. It may still update the ones left, by the status rules.
  2. When an admin created the word (`created_by` is set), the seed leaves the whole word alone.
- **Why:** the seed finds a definition by `sourceRef`. A deleted one is gone, and rewriting the English empties `sourceRef`, so the next seed would add the old text again. A word created by an admin has no sources, which looks the same as an old word the seed is meant to fix.
- **To reverse:** delete the row, then run the seed again.

## Learner experience

### D-86. How are learners reminded?

- **Choice:** in the app and by email, at an hour the learner picks, only when there is something to review. Email is off until the learner turns it on. No browser push in this phase.
- **Why:** email sending already exists. Push needs keys and a subscription store, and on iPhone it works only after installing the app.
- **To reverse:** add push as a third channel; the schedule is shared.

### D-87. What happens when a learner deletes the account?

- **Choice:** the learner confirms with a new email code. Personal data, private folders, memory states, review log, activity and sessions are deleted at once and cannot be restored. Words and system folders stay. Admin audit entries stay without personal data. The last active admin cannot delete their account.
- **Why:** the owner asked for deletion of personal data. A waiting period would keep data the person asked to remove.
- **To reverse:** add a waiting period before deletion.

### D-88. Who writes the terms and privacy pages? (owner must confirm)

- **Choice:** BA drafts them from what the app really stores and sends. They are marked as a draft until the owner approves.
- **Why:** they are legal commitments made in the owner's name.
- **To reverse:** replace the text.

## Dữ liệu mẫu

### D-18. Seed có được xóa dữ liệu cũ không?

- **Chọn:** không. Seed chỉ thêm hoặc cập nhật dữ liệu hệ thống và từ chối chạy ở production. Chạy lại không đổi người dùng, tiến độ hay flashcard. Cấm chạy bản seed hiện tại cho đến khi SEED-01 xong.
- **Vì sao:** `seed.ts` hiện xóa toàn bộ người dùng và tiến độ.
- **Đảo lại:** thêm lệnh xóa riêng chỉ cho local.

### D-19. Nội dung lấy từ đâu?

- **Chọn:** NGSL, CEFR-J, Octanove, Open English WordNet, CMUdict, Britfone, Tatoeba, và Wiktionary tiếng Anh cho phần nêu ở D-29. File nguồn được khóa phiên bản và checksum; seed đọc bộ dữ liệu trong repo, không gọi mạng.
- **Không dùng:** audio gstatic, Google `gtx`, MyMemory, Oxford, TFLAT, audio Tatoeba.
- **Vì sao:** các nguồn được chọn cho phép dùng thương mại; các nguồn bị loại không có giấy phép rõ hoặc cấm.
- **Đảo lại:** đổi nguồn trong pipeline rồi dựng lại bộ dữ liệu.

### D-29. Nghĩa tiếng Việt lấy từ đâu? (chờ chủ xác nhận)

- **Chọn:** bản dịch Việt trong Wiktionary tiếng Anh; phần thiếu do AI soạn và gắn nhãn "AI, chưa có người duyệt". Không nạp FVDP hay Wiktionary tiếng Việt.
- **Vì sao:** Wiktionary tiếng Việt phủ khoảng 98% nhưng lấy từ FVDP, nơi có ba tuyên bố giấy phép không khớp nhau. Wiktionary tiếng Anh chỉ phủ khoảng 61% trong mẫu 150 từ, nên phần AI soạn sẽ lớn.
- **Đảo lại:** mỗi nghĩa có ghi nguồn, nên lọc và thay được mà không đụng tiến độ học.

### D-30. Nhãn AI hiện ở đâu?

- **Chọn:** lưu trong dữ liệu và hiện một dòng nhỏ ở chi tiết từ. Kiểm mẫu bởi worker khác không làm mất nhãn; chỉ người thật duyệt mới đổi được.
- **Vì sao:** người học cần biết phần nào chưa được người duyệt.
- **Đảo lại:** ẩn dòng chữ ở FE, vẫn giữ nhãn trong dữ liệu.

### D-31. Bao nhiêu từ? (chờ chủ xác nhận)

- **Chọn:** 5.693 từ của 6 bộ NGSL trước. Đạt kiểm mẫu mới mở lên khoảng 10.000. Phần mở rộng không chặn việc báo hoàn thành.
- **Vì sao:** lỗi chính hiện nay là chất lượng, và công soạn nghĩa tăng theo số từ.
- **Đảo lại:** đưa SEED-11 vào định nghĩa hoàn thành.

### D-32. Khi thiếu dữ liệu thì làm gì?

- **Chọn:** để trống và ghi vào danh sách thiếu. Không đoán URL, không chép IPA Mỹ sang Anh, không dùng câu khuôn mẫu.
- **Vì sao:** đây là nguyên nhân của phần lớn nội dung sai hiện nay.
- **Đảo lại:** không nên đảo.

### D-33. Âm thanh lấy từ đâu?

- **Chọn:** tự sinh bằng Kokoro cho cả hai giọng, giữ ở local. Từ chưa có file thì dùng giọng đọc của trình duyệt, vốn đã có trong app. Chưa tải lên R2.
- **Vì sao:** giấy phép Apache 2.0 rõ ràng; tải lên dịch vụ ngoài vượt quá phạm vi local.
- **Ngoại lệ:** âm thanh của 30 bài nghe chép được đưa vào repo, xem `D-53`.
- **Đảo lại:** chủ duyệt thì tải lên R2 và đổi URL. Nếu giọng Anh-Anh không đạt khi nghe thử, chỉ dùng giọng trình duyệt.

### D-34. Ảnh minh họa lấy từ đâu?

- **Chọn:** đội tự tạo ảnh, theo cho phép của chủ ngày 2026-12-24. Làm chủ đề và thư mục trước, rồi 300 từ cụ thể, rồi trạng thái rỗng và ảnh cũ không rõ nguồn. Từ trừu tượng không cần ảnh.
- **Công cụ (chốt sau đợt thử, QA chấm 19/20 ảnh đạt, mức cần là 18):** SVG do Claude vẽ là cách chính cho mọi loại ảnh. Copilot không có công cụ tạo ảnh. Antigravity cho ảnh tốt nhưng hết hạn mức sau một ảnh.
- **Chưa xác minh:** điều khoản dùng ảnh của Antigravity. Phải kiểm trước khi phát hành ảnh tạo bằng công cụ này.
- **Dự phòng:** ảnh có giấy phép cho dùng lại.
- **Cách làm:** đợt thử 20 ảnh phải được QA duyệt trước khi chạy lô.
- **Nơi lưu:** trong `frontend/apps/web/public/images/`, tổng tối đa 40 MB, không cần dịch vụ ngoài.
- **Vì sao:** Pixabay cấm tải hàng loạt, Unsplash bắt buộc dùng URL gốc. Mức 300 từ là lựa chọn của BA để giữ repo nhẹ và đủ sức xem từng ảnh. Quyết định này thay mục tiêu "0 từ thiếu ảnh" trong tài liệu cũ.
- **Ghi rõ với người dùng:** trang "Nguồn dữ liệu" nêu ảnh do AI tạo.
- **Đảo lại:** xóa đường dẫn ảnh trong bộ dữ liệu; giao diện tự ẩn phần ảnh. Muốn nhiều ảnh hơn thì chuyển file sang nơi lưu riêng.

### D-35. API key Pixabay viết cứng xử lý thế nào?

- **Chọn:** chuyển sang biến môi trường. Không ghi giá trị ở bất kỳ đâu.
- **Cần chủ làm:** thu hồi key cũ trên Pixabay, vì key vẫn còn trong lịch sử git.
- **Đảo lại:** không nên đảo.

### D-36. Có trang ghi nguồn không?

- **Chọn:** có, mở từ Cài đặt. Đây là tính năng duy nhất không có trong tài liệu cũ.
- **Vì sao:** các giấy phép được chọn bắt buộc ghi nguồn.
- **Đảo lại:** chỉ bỏ được nếu bỏ các nguồn đó.

### D-42. Lưu và trả thông tin nguồn thế nào?

- **Chọn:** lưu nguồn cho từng trường theo bảng "Cột lưu trữ" trong `api-contract.md`. API chỉ trả ghi công của câu ví dụ, gồm cả tác giả câu dịch; các nguồn khác ghi chung ở trang "Nguồn dữ liệu".
- **Vì sao:** Tatoeba yêu cầu ghi tác giả từng câu; các nguồn còn lại ghi công theo bộ dữ liệu. DATA đã xác nhận cấu trúc đủ dùng.
- **Đảo lại:** cột đã có sẵn, chỉ cần thêm trường vào phản hồi.

### D-43. Cấp CEFR ước lượng có được dùng không?

- **Chọn:** được, nếu có đánh dấu trong dữ liệu và hiện dấu `~` cho người học. Đây là ngoại lệ của D-32.
- **Vì sao:** nếu chỉ đánh dấu trong DB thì người học sẽ hiểu nhầm là cấp chính thức.
- **Đảo lại:** đặt các cấp ước lượng về `null`.

### D-44. Danh sách từ cần ôn có trả ví dụ không?

- **Chọn:** có, trả đủ `examples` như API từ trong thư mục, làm trong SEED-02.
- **Vì sao:** flashcard ở UI-06 cần ví dụ. Chi tiết từ mở trong phiên học cũng dùng dữ liệu này và hiện đang thiếu ví dụ.
- **Đảo lại:** nếu phản hồi quá nặng, chỉ trả ví dụ đầu tiên của nghĩa đầu tiên.

## Cơ sở dữ liệu

### D-45. Chạy migration bằng gì?

- **Chọn:** file SQL và lệnh `pnpm db:migrate` dùng thư viện `pg` có sẵn. Thêm `0000_baseline_schema.sql`; mỗi file một transaction; có bảng ghi file đã chạy kèm checksum.
- **DB đã có bảng:** lệnh dừng. Dựng lại nếu là DB local, hoặc dùng `--baseline` nếu muốn giữ dữ liệu.
- **Vì sao:** `0001` lỗi trên DB trống vì chưa có bảng. Cách này giữ quy ước SQL của dự án và không thêm thư viện.
- **Đảo lại:** các file SQL vẫn chạy được bằng `psql`.

### D-46. App có tự đổi bảng khi chạy không?

- **Chọn:** không, tắt `synchronize` ở mọi môi trường.
- **Vì sao:** tự đổi bảng sẽ bỏ qua migration, không tạo index chống trùng hoa thường và có thể làm mất dữ liệu.
- **Ảnh hưởng:** ai kéo code mới đều phải chạy `pnpm db:migrate`. DB dev hiện có của chủ cần `--baseline` hoặc dựng lại sau khi gộp nhánh. Với `--baseline`, cần so bảng với entity trước vì DB cũ có thể thiếu cột.
- **Đảo lại:** bật lại một dòng trong `database.module.ts`.

## Giao diện

### D-37. Thứ tự nâng giao diện? (chờ chủ xác nhận)

- **Chọn:** theo `ui-direction.md`: tương phản trước, bố cục sau. Tách UI-01 thành a/b và UI-05 thành a/b. Màu nút chính (UI-01a) và màu trạng thái (UI-02) ở commit riêng, có ảnh trước và sau.
- **Khác với UI đề xuất:** đưa UI-08 lên ngay sau UI-01a.
- **Giá trị màu:** dùng bảng 3.1 của `ui-direction.md` thay cho màu trong báo cáo Research, vì UI tính lại thấy các màu đó chưa đủ đạt ở mép dưới nút và trên nền nhạt.
- **Vì sao:** chữ trắng trên nút chính chỉ đạt khoảng 2,4:1, chuẩn cần 4,5:1.
- **Đảo lại:** revert từ mục sau về trước.

### D-47. Có thêm UI-08 (điện thoại) và UI-09 (focus, ô nhập, chữ mờ) không?

- **Chọn:** có cả hai.
- **Vì sao:** ở 375 px, sidebar chiếm gần hết màn hình nên app gần như không dùng được trên điện thoại. BA đã đọc code và thấy sidebar không có class ẩn trên màn nhỏ; con số 47 px chưa được đo trên trình duyệt. UI-09 cần để dùng bàn phím và đọc được ô nhập. Đây là sửa khả năng dùng của phần đã có, không phải tính năng mới.
- **Đảo lại:** revert commit tương ứng.

### D-48. Giữ hay xóa 9 file giao diện không dùng?

- **Chọn:** xóa trong một commit riêng (UI-10), trước khi đổi màu để không tốn công sửa.
- **File:** `study-page`, `study-session-action-card`, `review-readiness-chart`, `daily-goal-widget`, `study-goal-consistency-chart`, `neon-gradient-card`, `highlighter`, `flashcard-review`, `flashcard-grade-buttons`.
- **Vì sao:** BA đã tìm toàn bộ `frontend/apps` và `frontend/packages`: 7 file không được import ở đâu. `flashcard-review` chỉ được `study-page` dùng, `flashcard-grade-buttons` chỉ được `flashcard-review` dùng. `locale-display-behavior-refinement.md` có nhắc `flashcard-review.tsx`; flashcard đang dùng (`study-flashcard.tsx`) chỉ hiện một nghĩa theo ngôn ngữ đang chọn nên không mất hành vi nào. BA cập nhật tài liệu đó trong FEAT-10.
- **Đảo lại:** `git revert` commit xóa.

### D-49. Thay logo thế nào?

- **Chọn:** hướng B, "Trang sáng": chữ L là gáy sách, ôm một phần tư mặt trời. BA chọn ngày 2026-12-24 sau khi xem ảnh so sánh của UI.
- **Theo tiêu chí:**

| Tiêu chí, theo thứ tự | A. Chim cánh cụt | B. Trang sáng | C. Lời nảy mầm |
| --- | --- | --- | --- |
| Đọc được ở 16 px | Còn mặt chim, mất quyển sách | Còn đủ hình | Mầm cây nhòe |
| Không giống bên khác | Có app học từ và bộ sách cũng dùng chim cánh cụt | Lumen Labs cũng dùng chữ L và ánh sáng, hình khác | Bong bóng lời nói rất phổ biến |
| Hợp với học từ và tên Lumen | Chỉ nói về đọc | Có cả sách và ánh sáng | Có học, không có ánh sáng |
| Một màu, hai nền | Nhiều chi tiết nhỏ | Rõ nhất | Nhận ra được |

- **Về việc giữ chú chim:** hướng A giữ được sự quen thuộc và thân thiện, nhưng thua ở hai tiêu chí đầu. Chủ đã yêu cầu bộ nhận diện mới nên chấp nhận bỏ. Phần thân thiện do ảnh minh họa và bộ cây đảm nhận.
- **Hạn chế:** khối vàng đứng riêng giống biểu đồ tròn, nên luôn đi cùng chữ L. UI chỉ so bằng mắt và tìm web, chưa tra cứu nhãn hiệu chính thức.
- **Đảo lại:** revert commit BRAND-02; bản cũ có trong `brand-old/`. Hướng A vẫn còn đủ file để dùng.

### D-69. Tên hiển thị là gì?

- **Chọn:** chỉ "Lumen", bỏ "Lumen Learning" ở bốn chỗ trong app. Làm trong BRAND-02.
- **Vì sao:** "Lumen Learning" trùng tên một công ty giáo dục đang hoạt động, và phần lớn app đã ghi "Lumen".
- **Chủ cần biết:** "Lumen" cũng là tên nhiều công ty khác dùng. Trước khi phát hành công khai nên tra cứu nhãn hiệu; đổi tên sản phẩm là việc của chủ.
- **Đảo lại:** sửa bốn chỗ đó.

### D-50. "Trang chủ" nào nhận banner?

- **Chọn:** trang đăng nhập và trang chọn ngôn ngữ. Không làm trang giới thiệu công khai. Trang tổng quan không có banner.
- **Vì sao:** app không có trang giới thiệu; khách mở `/` được chuyển tới trang chọn ngôn ngữ hoặc đăng nhập, nên đó là nơi đầu tiên họ thấy Lumen. Ở tổng quan, banner sẽ đẩy việc ôn hôm nay xuống, trái với UI-04.
- **Đảo lại:** nếu chủ muốn có trang giới thiệu, thêm mục mới ở route công khai và dùng lại banner này.

### D-73. Chữ trên banner và nền chuyển động Silk?

- **Chọn:** duyệt ba dòng chữ mới của UI, cả tiếng Việt và tiếng Anh: "Học từ mới mỗi ngày. / Ôn đúng lúc sắp quên. / Nhớ được lâu hơn." Bỏ nền Silk và các lớp hiệu ứng đi kèm ở trang đăng nhập; gỡ `three` và `@react-three/fiber` nếu không còn nơi nào dùng.
- **Vì sao:** "Làm Chủ Ngôn Ngữ" hứa nhiều hơn phạm vi học từ vựng; ba dòng mới nói đúng việc app làm. Silk nặng và chỉ để trang trí.
- **Đảo lại:** revert commit BRAND-03.

### D-51. Lỗi QA tìm thấy đi theo đường nào?

- **Chọn:** QA báo BA, BA phân loại và giao vai, Lead chuyển tới dev, QA kiểm lại. Theo yêu cầu của chủ. Chi tiết ở mục "Lỗi QA báo" trong `backlog.md`.
- **Vì sao:** một nơi quyết mức ưu tiên và sửa đặc tả, tránh dev tự đoán.
- **Đảo lại:** cho QA giao thẳng dev với lỗi có AC rõ ràng.

## Nghe chép

### D-52. Có giấu đáp án trước khi nộp không?

- **Chọn:** có, API chi tiết không trả lời câu. Ngoại lệ: bài chưa có file âm thanh phải gửi câu tiếng Anh để trình duyệt đọc.
- **Vì sao:** đáp án hiện đang nằm trong phản hồi công khai. Ở bài chưa có file, ai mở công cụ của trình duyệt vẫn xem được câu; chấp nhận vì chỉ là phương án dự phòng.
- **Đảo lại:** ẩn hẳn các bài chưa có file.

### D-53. Âm thanh nghe chép để ở đâu?

- **Chọn:** đưa 30 file MP3 vào repo, tối đa 15 MB.
- **Vì sao:** bản checkout sạch phải nghe chép được ngay mà không cần cài công cụ tạo giọng hay dịch vụ ngoài.
- **Đảo lại:** chuyển file ra nơi lưu riêng và đổi `mediaUrl`.

### D-54. Chấm thế nào?

- **Chọn:** chấm theo từng từ, có xét thứ tự. Bỏ qua chữ hoa, dấu câu, dấu nháy và khoảng trắng. Câu trống được 0 điểm.
- **Vì sao:** mục tiêu là nghe đúng từ. Bỏ dấu nháy nghĩa là `its` và `it's` được coi như nhau; chấp nhận vì hai từ đọc giống nhau. Mặt trái là `were` và `we're` cũng được coi như nhau.
- **Đảo lại:** sửa bước chuẩn hóa, một chỗ duy nhất.

### D-55. Nghe chép được bao nhiêu XP?

- **Chọn:** 1 XP mỗi câu đúng, 1 phút mỗi câu có trả lời, mỗi bài một lần mỗi ngày.
- **Vì sao:** cùng mức với ôn thẻ (1 XP, 1 phút mỗi thẻ). Giới hạn theo ngày để không nộp lại bài đã biết đáp án mà lấy XP.
- **Đảo lại:** đổi hằng số hoặc bỏ điều kiện theo ngày.

### D-56. Nộp từng câu hay cả bài?

- **Chọn:** làm từng câu, nộp cả bài một lần. Bài làm dở không được lưu khi đóng trang.
- **Vì sao:** khớp với API hiện có, và chỉ cần một lần ghi điểm.
- **Đảo lại:** thêm API chấm từng câu.

### D-57. Lời bài nghe chép lấy từ đâu?

- **Chọn:** AI soạn cả lời và bản dịch, gắn nhãn chưa có người duyệt.
- **Vì sao:** bài cần các câu nối thành một tình huống; Tatoeba chỉ có câu rời, còn dữ liệu cũ có bản dịch giả và âm thanh không khớp.
- **Đảo lại:** thay nội dung theo `slug`, điểm cũ vẫn giữ.

## Rà lại phần BE đã làm (backend `d19f5c4`)

### D-59. `ADMIN` sửa một trường đã có nguồn thì sao?

**Extended** by `spec-admin.md` to definitions, examples, folders and topics. The limit below is closed by `D-131`: the editor can confirm an estimated level.

- **Chọn:** đồng ý với BE. Đổi cấp CEFR, IPA hoặc âm thanh thì bỏ nguồn cũ của đúng trường đó, và cấp mới không còn là ước lượng. Gửi lại đúng giá trị cũ thì giữ nguyên nguồn. Seed nạp lại không ghi đè giá trị `ADMIN` đã sửa.
- **Vì sao:** giữ nguồn cũ là ghi công sai. Khi giá trị không đổi thì chưa có ai xác nhận lại nó.
- **Hạn chế:** muốn xác nhận một cấp ước lượng là đúng thì chưa có cách qua API. Chưa cần, vì chưa có màn hình quản trị.
- **Đảo lại:** ghi nguồn là `ADMIN` thay vì bỏ khóa.

### D-60. Các thay đổi khác của BE có được nhận không?

| Thay đổi | Kết luận |
| --- | --- |
| `/due` trả `cefrLevel` cùng `cefrLevelEstimated` | Đồng ý. Có nhãn ước lượng mà thiếu cấp thì không dùng được; hợp đồng trước đây ghi thiếu |
| Unique trên `term` thay bằng `uq_words_term_lower` | Đồng ý. Index mới chặn cả trùng y hệt lẫn trùng khác hoa thường, nên ràng buộc cũ thừa |
| Image Docker cần thư mục `migrations` | Đồng ý giao trong BASE-03, nhưng chỉ chép thư mục thì chưa chạy được: image không có `ts-node`. AC đã bổ sung |

- **Container có tự chạy migration không:** không. Nhiều bản chạy cùng lúc hoặc file lỗi sẽ làm app không lên; người deploy chạy một lệnh riêng trước.
- **Đảo lại:** thêm bước migration vào lệnh khởi động của container.

### D-67. BUG-04 lọc chủ đề ở đâu?

- **Chọn:** thêm `topic` vào `/due`, cùng cách nhận mã hoặc tên như API từ trong thư mục. FE bỏ bước lọc lại trong phiên học.
- **Vì sao:** chỉ thêm trường chủ đề rồi lọc ở FE thì vẫn thiếu từ khi thư mục có hơn 500 thẻ. Có hai nơi lọc bằng hai kiểu giá trị là nguyên nhân gốc.
- **Đảo lại:** `topic` là tham số tùy chọn, bỏ đi không ảnh hưởng nơi gọi khác.

## Bảng xếp hạng, huy hiệu, hoạt động

### D-61. Xếp hạng theo XP nào?

- **Chọn:** XP đã kiếm, không phải XP còn lại. Thêm cột `totalXpEarned`; huy hiệu XP cũng dùng cột này.
- **Vì sao:** mua lượt đóng băng tốn 500 XP. Xếp theo XP còn lại thì người mua bị tụt hạng và có thể không bao giờ đạt huy hiệu 1.000 XP dù đã kiếm đủ.
- **Đảo lại:** đổi cột dùng để xếp hạng; `totalPoints` không bị đụng tới.

### D-62. "Tuần" tính thế nào, bằng điểm thì sao?

- **Chọn:** từ 0 giờ thứ Hai, theo ngày của máy chủ như tổng quan. Bằng XP thì cùng hạng, hạng sau bị bỏ qua (1, 1, 3); không dùng chuỗi ngày để phân định. Người có 0 XP không có hạng.
- **Vì sao:** chuỗi ngày lưu trong DB có thể đã cũ, dùng để xếp hạng sẽ sai. Nếu máy chủ chạy giờ UTC thì tuần bắt đầu lúc 7 giờ sáng thứ Hai ở Việt Nam; chấp nhận để khớp với các số liệu khác.
- **Đảo lại:** sửa hàm tính ngày dùng chung.

### D-63. Người khác thấy gì của tôi trên bảng xếp hạng? (chờ chủ xác nhận)

- **Chọn:** tên, ảnh đại diện, hạng và XP. Không có email; chưa đặt tên thì hiện "Người học". Form hồ sơ có dòng báo trước điều này. Chưa có tùy chọn ẩn.
- **Vì sao:** bảng xếp hạng cần tên để có nghĩa, và người dùng tự đổi được tên. Tên của tài khoản Google được lấy tự động khi đăng ký, nên phải báo cho họ biết.
- **Đảo lại:** thêm tùy chọn ẩn, hoặc chỉ hiện "Người học" cho mọi người trừ chính mình.

### D-64. Hoạt động gần đây hiện từng dòng hay gộp?

- **Chọn:** gộp theo ngày và loại, gộp ở backend.
- **Vì sao:** mỗi thẻ ôn là một dòng, nên một phiên 20 thẻ chiếm hết trang đầu. Gộp ở FE thì phân trang sai.
- **Đảo lại:** thêm API chi tiết theo ngày; dữ liệu gốc vẫn còn.

### D-65. Đặt ba phần này ở đâu?

- **Chọn:** trang riêng "Thành tích" tại `/achievements`, ba tab.
- **Vì sao:** UI-04 đang rút tổng quan về một việc chính; thêm ba khối vào đó là đi ngược lại. Trang riêng cũng không phải chờ UI-04.
- **Đảo lại:** đưa từng tab vào tổng quan; hook và API dùng lại được.

### D-66. Huy hiệu nào được hiện?

- **Chọn:** sáu huy hiệu có điều kiện mở khóa trong code, kèm tiến độ. Đã đạt thì không mất. Bỏ `GRAMMAR_MASTER` và `VOCAB_NOVICE`.
- **Vì sao:** hai huy hiệu đó không ai đạt được; ngữ pháp không thuộc phạm vi đợt này. Chưa hiện ngày đạt vì chưa lưu.
- **Đảo lại:** thêm một điều kiện vào danh sách trong domain và một dòng dữ liệu huy hiệu.

## Đối chiếu lỗi QA

### D-68. Đăng nhập ở local khi không có dịch vụ email thì sao?

- **Chọn:** chỉ khi `NODE_ENV=development` và không đặt `RESEND_API_KEY`, mã đăng nhập được ghi ra log của server. Môi trường khác bắt buộc có key. Gửi lỗi thì API trả 503 thay cho báo thành công.
- **Vì sao:** sau khi sửa BUG-06, máy không có key sẽ không đăng nhập được, nên không ai làm trọn README.
- **Đảo lại:** bỏ nhánh ghi log; người chạy local phải tự có key.

### D-70. Đo "Hay sai" thế nào?

- **Chọn (đổi ngày 2026-12-24):** đếm từ nhật ký ôn của thuật toán mới, không thêm cột đếm.
- **Vì sao:** độ thuộc thấp có thể chỉ vì từ còn mới. Dữ liệu cũ không khôi phục được số lần sai.
- **Đảo lại:** bỏ thẻ "Hay sai".

### D-71. Ảnh bìa thư mục tự tạo lấy từ đâu?

- **Chọn:** app tự vẽ từ mã thư mục, không gọi dịch vụ ngoài (IMG-05).
- **Vì sao:** hiện mã thư mục bị gửi tới dicebear.com và mất ảnh khi ngắt mạng ngoài.
- **Đảo lại:** không nên đảo.

### D-72. Khi có hai BE hoặc hai FE thì chia thế nào?

- **Chọn:** BE chia theo context, FE chia theo loại việc. FE 1 giữ giao diện chung và uikit; FE 2 làm phần logic và trang mới. BE 1 giữ `vocabulary`; BE 2 giữ `iam`, `notification`, `progress`, `material` và phần nền. Chi tiết trong `backlog.md`.
- **Vì sao:** việc còn lại của BE 1 đều nằm trong `vocabulary`, nên hai người gần như không chung file. Xung đột còn lại là số migration, đã giữ trước. Các mục UI nối tiếp nhau trên cùng file nên không tách cho hai FE được.
- **Đảo lại:** giao lại các mục cho một người theo đúng thứ tự đó.

### D-85. Từ vựng nhập thế nào là hợp lệ? (BUG-13)

- **Chọn:** cắt khoảng trắng hai đầu, gộp nhiều khoảng trắng ở giữa thành một, rồi mới kiểm. Dài 1 đến 100 ký tự. Kiểm trùng trên giá trị đã làm sạch.
- **Vì sao:** `uq_words_term_lower` chỉ bỏ qua hoa thường nên không thấy khoảng trắng thừa. 100 ký tự đủ cho cụm từ, và đủ ngắn để không vỡ giao diện.
- **Đảo lại:** đổi hằng số trong DTO.

## Mặc định kỹ thuật

BA đồng ý với các mặc định ở cuối `projects/lumen.md`.

| Mã | Chọn | Vì sao | Đảo lại |
| --- | --- | --- | --- |
| D-20 | Hook trả dữ liệu đã bóc; service trả `BaseResponse` | Component không phải biết cấu trúc phản hồi | Đổi từng hook |
| D-21 | `useRouter` lấy từ `@/shared/i18n/routing` | Giữ đúng ngôn ngữ khi chuyển trang | Đổi import |
| D-22 | Mapper FE mới nhận `raw: any` như code đang có; không sửa hàng loạt. Ngoại lệ này không áp dụng cho backend | Theo mẫu sẵn có, giảm thay đổi ngoài phạm vi | Lập mục dọn kiểu riêng |
| D-23 | DTO phản hồi mới theo kiểu của context chứa nó | Mỗi context đang nhất quán nội bộ | Lập mục chuẩn hóa riêng |
| D-24 | Handler `progress` mới đi qua port và repository | Đúng DDD của dự án | Không nên đảo |
| D-25 | Local: FE 3000, BE 8080 | Khớp cả hai file env mẫu, tránh trùng cổng | Sửa env mẫu và README |
| D-26 | Thêm lệnh `db:up` | README đã hướng dẫn lệnh này nhưng chưa có | Sửa README thay cho thêm lệnh |
| D-27 | Token trả trong body, gửi bằng Bearer. Backend không đọc token từ cookie (`D-58`) | Đổi sang cookie ảnh hưởng toàn bộ đăng nhập | Lập mục bảo mật riêng |
| D-28 | Không chạy migration, seed hay deploy lên production | Chủ yêu cầu chỉ làm local | Chủ tự duyệt và chạy |
