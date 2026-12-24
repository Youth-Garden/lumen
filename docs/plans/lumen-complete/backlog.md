# Backlog hoàn thiện Lumen

Mốc code: root `54168d1`, backend `0cebe0b`, frontend `e417bc4`. Cập nhật 2026-12-24.
Lead chạy theo thứ tự P0 → P4. Quyết định của BA nằm trong `decisions.md`.

Trạng thái: `sẵn sàng` (làm được ngay), `chờ` (chờ mục ở cột phụ thuộc), `khung` (chưa đủ thông tin để giao), `đang làm`, `xong`.

Viết tắt: `WEB/` = `frontend/apps/web/src/`, `API/` = `frontend/packages/shared-api/src/`, `BE/` = `backend/src/`, `CTX/` = `backend/src/contexts/`.

## Định nghĩa hoàn thành

Lumen hoàn thành khi tất cả điều dưới đây đúng, đo trên một bản checkout sạch và Postgres local:

1. Làm theo README từ đầu đến cuối thì cài được, chạy migration, build và mở được cả FE lẫn BE, không cần bước nào ngoài tài liệu.
2. Lint, format, typecheck và toàn bộ test của FE và BE đạt; không có test bị bỏ qua hoặc nới lỏng. Mốc ban đầu theo hồ sơ dự án: FE 168 test, BE 67 test.
3. Mọi mục P0 đến P3, trừ `SEED-11`, ở trạng thái `xong` và QA xác nhận từng AC, gồm cả trường hợp lỗi và không có quyền.
4. Dữ liệu mẫu đạt mọi AC từ `SEED-03` đến `SEED-08`, và mẫu kiểm ở `SEED-10` có tối đa 3% lỗi; chạy lại seed không tạo bản trùng và không đổi dữ liệu người dùng. `SEED-11` không chặn cổng này.
5. Các luồng chính chạy trọn trên trình duyệt, không có lỗi mới ở console và server: đăng nhập, chọn ngôn ngữ, xem tổng quan, học từ mới, ôn từ, quản lý thư mục, nghe chép, cài đặt.
6. Không còn dữ liệu giả, TODO hoặc lỗi chặn mà chưa ghi lại. Mục nào kẹt thì nêu rõ và dự án chưa được báo là hoàn thành.

## Hiện trạng so với tài liệu

| Tính năng trong README/documents | Tình trạng |
| --- | --- |
| Đăng nhập OTP, Google, phiên | Có. Lưu hồ sơ đang hỏng |
| Kho từ, thư mục, tìm kiếm nhanh | Có. Thiếu giao diện sửa thư mục và gỡ từ; lộ thư mục riêng |
| Học và ôn theo SRS | Có. Từ học dở không quay lại; quy tắc "đến hạn mới tính" chưa có |
| Chuỗi ngày, mục tiêu ngày, bản đồ hoạt động | Có. Ôn nhiều thẻ có thể mất XP; truy vấn bản đồ sai tên cột |
| Bảng xếp hạng, huy hiệu, hoạt động gần đây | Có API, chưa có giao diện |
| Mua lượt đóng băng chuỗi | Có API, chưa có giao diện, chưa chặn mức tối đa |
| Nghe chép (Daily Dictation) | Có API cơ bản, FE đã bị gỡ (`bfb964f`), chưa có trang |
| Từ đồng nghĩa, trái nghĩa | Có. Chưa có migration cho bảng quan hệ từ |
| Dữ liệu mẫu | Dở dang. Seed chính xóa sạch dữ liệu cũ; nhiều cấp CEFR, chủ đề, phiên âm và ví dụ sai |

## P0. Nền chạy được

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| BASE-01 | Dựng môi trường local và ghi mốc | QA | Không | Không sửa code | đang làm |
| BASE-02 | Migration đủ để dựng DB trống | BE | Postgres local từ BASE-01 | `backend/migrations`, `BE/shared/infrastructure/database`, `backend/package.json` | sẵn sàng |
| BASE-03 | README, cổng và biến môi trường khớp code | BE | BASE-02 | `README.md`, `backend/README.md`, `backend/.env.example`, `frontend/README.md`, `frontend/apps/web/README.md`, `frontend/apps/web/.env.example`, `documents/srs-specification.md` | chờ |
| BASE-04 | Lint và format sạch | BE, FE | Không | BE: `learning-profile.aggregate.ts`, `seed-word-relations.ts`; FE: 5 file Prettier báo | sẵn sàng |

**BASE-01**
- Khi chạy đúng các lệnh trong README trên máy local, thì mọi bước lỗi được ghi lại kèm lệnh và thông báo.
- Khi ghi mốc xong, thì có kết quả thật của lint, typecheck, test và build cho cả FE và BE.

**BASE-02**
- Khi chạy `pnpm db:migrate` trên Postgres trống, thì có đủ bảng mà entity cần, gồm `vocab_topics`, `vocab_word_relations`, bảng lịch sử mục tiêu ngày, và extension `pg_trgm`.
- Khi chạy lần thứ hai, thì không file nào chạy lại và không có thay đổi.
- Khi một file lỗi, thì thay đổi của file đó được hoàn tác, lệnh dừng với mã lỗi khác 0 và các file trước vẫn được ghi là đã chạy.
- Khi một file đã chạy bị sửa nội dung, thì lệnh dừng và nêu tên file.
- Khi DB đã có bảng nhưng chưa có bảng ghi migration, thì lệnh dừng, không sửa gì và hướng dẫn hai cách: dựng lại DB local, hoặc dùng `--baseline` để đánh dấu `0000` đã chạy.
- Khi so sánh DB vừa dựng với entity, thì không có khác biệt.
- Khi khởi động app ở bất kỳ `NODE_ENV` nào, thì app không tự đổi bảng.
- Khi tìm từ gần đúng trên DB vừa dựng, thì có kết quả và không có lỗi SQL.
- Khi chạy `pnpm run db:up`, thì Postgres và Redis trong docker-compose khởi động.
- Không thêm thư viện mới.

**BASE-03**
- Khi đọc README, thì bước `pnpm db:migrate` nằm trước bước khởi động, kèm lưu ý chạy lại sau mỗi migration mới và cách xử lý DB local cũ.
- Khi sao chép file env mẫu và chạy theo README, thì FE ở cổng 3000 gọi được BE ở cổng 8080.
- Khi đọc README, thì không còn nhắc `ts-fsrs`, Billing, Grammar, Reading, TOEIC, Quiz, `middleware.ts` hay CI đã gỡ như thể đang có; đường dẫn Swagger là `/api/docs`.

**BASE-04**
- Khi chạy lint và kiểm tra format, thì không có lỗi. Không tắt quy tắc nào.

## P1. Dữ liệu mẫu và sửa lỗi

Dữ liệu mẫu và sửa lỗi chạy song song.

### Dữ liệu mẫu

Nguồn, số đo và luật kiểm tra: báo cáo `lumen-seed-and-style.md` của Research, gọi tắt là "báo cáo". Quyết định liên quan: `D-18`, `D-19`, `D-29` đến `D-36`.

> **Không ai chạy `pnpm seed`, `seed:ngsl` hay `seed:enrich` của bản hiện tại, kể cả ở local, cho đến khi SEED-01 xong.** `seed` xóa người dùng và tiến độ rồi mới lỗi; `seed:ngsl` có thể xóa thư mục hệ thống kèm tiến độ.

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| SEED-01 | Gỡ phần nguy hiểm của seed cũ và khóa API key | DATA | Không | `BE/seed.ts`, `BE/scripts/`, `BE/shared/infrastructure/enrichment`, `backend/package.json`, `backend/.env.example` | sẵn sàng |
| SEED-02 | Cột mới cho nghĩa, ví dụ, nguồn | BE | BASE-02, FIX-BE-03 | `backend/migrations`, `CTX/vocabulary` | chờ |
| SEED-03 | Bộ dữ liệu 5.693 từ, chưa có tiếng Việt | DATA | SEED-01 | `BE/seed/`, `BE/scripts/` | chờ |
| SEED-04 | Nghĩa Việt và câu ví dụ có dịch | DATA | SEED-03 | `BE/seed/` | chờ |
| SEED-05 | Nạp bộ dữ liệu vào DB, chạy lại an toàn | DATA | SEED-02, SEED-03 | `BE/seed.ts`, `BE/seed/`, `CTX/vocabulary/infrastructure/seed` | chờ |
| SEED-06 | Âm thanh US và UK | DATA | SEED-03 | `BE/seed/`, `BE/scripts/` | chờ |
| SEED-07 | 30 bài nghe chép | DATA | SEED-05, SEED-06 | `BE/seed/` | chờ |
| SEED-08 | Huy hiệu và dữ liệu demo hợp lệ | DATA | SEED-05 | `BE/seed/` | chờ |
| SEED-09 | Trang "Nguồn dữ liệu" và ghi công trên từng từ | FE | SEED-02, SEED-03 | `WEB/app`, `WEB/features/settings`, `WEB/features/vocabulary`, `WEB/services`, `WEB/shared` | chờ |
| SEED-10 | Kiểm mẫu độc lập | QA | SEED-04, SEED-06 | Báo cáo QA | chờ |
| SEED-11 | Mở rộng lên khoảng 10.000 từ | DATA | SEED-10 đạt | `BE/seed/` | chờ |

**SEED-01**
- Khi `NODE_ENV=production`, thì mọi lệnh seed dừng trước khi kết nối DB.
- Khi chạy `seed` không kèm cờ, thì không bản ghi nào bị xóa. Phần xóa dữ liệu nằm ở lệnh riêng, chỉ chạy ở local và cần cờ xác nhận.
- Khi tìm trong code, thì không còn API key Pixabay viết cứng; key đọc từ biến môi trường, `.env.example` chỉ có tên biến. Không in giá trị key ra log, báo cáo hay tài liệu.
- Khi tìm trong code, thì không còn lời gọi tới audio gstatic, Google `gtx`/`clients5`, MyMemory, Oxford hay dữ liệu TFLAT; các lệnh `seed:enrich` và `seed:toeic` được gỡ.

**SEED-02**
- Khi chạy migration, thì có đủ các cột ở mục "Cột lưu trữ" của `api-contract.md`.
- Khi thêm `Apple` trong lúc đã có `apple`, thì bị từ chối.
- Khi DB đang có hai từ chỉ khác hoa thường, thì migration dừng và nêu các từ đó, không tự xóa.
- Khi gọi các API từ, gồm cả `/due`, thì nghĩa và ví dụ theo `orderIndex` và có các trường mới trong `api-contract.md`.
- Khi ví dụ không có nguồn, thì `attribution` là `null`.
- Khi gọi `/due` với `limit=500`, thì số truy vấn DB không tăng theo số thẻ.

**SEED-03**
- Khi dựng bộ dữ liệu hai lần từ cùng nguồn đã khóa, thì hai file kết quả giống hệt nhau.
- Khi tải lỗi, sai checksum hoặc số dòng lệch quá 2%, thì lệnh dừng và không dùng danh sách dự phòng.
- Khi đếm kết quả, thì có đủ 6 bộ NGSL và 5.693 từ; bộ NDL nạp từ CSV thật; có `a`, `I`, `café`, `résumé`, `ice cream` đúng chính tả nếu có trong nguồn.
- Khi một từ có trong CEFR-J hoặc Octanove, thì cấp khớp nguồn. Khi không có, thì cấp để trống, hoặc là ước lượng và có `sources.cefrLevel.estimated = true`. Không ước lượng theo thứ hạng trong từng danh sách như bản cũ.
- Khi từ không khớp chủ đề nào, thì nằm trong "Từ thông dụng". Không chia chủ đề bằng hash.
- Khi thiếu IPA Anh-Anh, thì để trống, không chép từ Anh-Mỹ. Dấu nhấn đứng trước âm tiết được nhấn.
- Khi xem một từ, thì có 1–3 nghĩa, mỗi nghĩa có loại từ; đồng nghĩa và trái nghĩa gắn đúng nghĩa.
- Khi xem bất kỳ trường nào, thì truy được nguồn và giấy phép.

**SEED-04**
- Khi kiểm toàn bộ, thì nghĩa Việt không rỗng, không trùng tiếng Anh hay chính từ đó, dài tối đa 60 ký tự.
- Khi nghĩa hoặc câu dịch do AI soạn, thì `translationStatus` là `AI_UNREVIEWED`. Chỉ người thật duyệt mới được đổi thành `HUMAN_REVIEWED`.
- Khi kiểm nguồn, thì không có dữ liệu FVDP hay Wiktionary tiếng Việt.
- Khi đếm ví dụ, thì mỗi từ có 2 câu, dài 4–14 từ, chứa từ đó hoặc biến thể, có bản dịch, không trùng và không phải câu khuôn mẫu. Từ không đủ câu thật thì ghi vào danh sách thiếu, không bịa cho đủ.
- Khi câu lấy từ Tatoeba, thì có mã câu và tên tác giả; câu không rõ tác giả bị loại.

**SEED-05**
- Khi nạp hai lần liên tiếp trên DB có người dùng, tiến độ và thư mục riêng, thì số bản ghi, `id` và nội dung của người dùng, tiến độ và flashcard không đổi giữa hai lần.
- Khi một flashcard đã có tiến độ mà từ không còn trong bộ mới, thì flashcard và tiến độ vẫn được giữ.
- Khi từ cũ bị hỏng chữ được sửa lại, thì giữ nguyên `id`.
- Khi lỗi giữa chừng, thì DB trở về trạng thái trước khi nạp.
- Khi dùng `--dry-run`, thì in số bản ghi sẽ thêm, sửa, giữ và không ghi gì.
- Khi nạp, thì không gọi mạng; phiên bản và checksum được ghi vào `vocab_seed_versions`.
- Khi chạy trên DB vừa migrate, thì nạp xong không lỗi.

**SEED-06**
- Khi nghe thử 100 từ đầu, thì có ước tính dung lượng cho cả bộ và nhận xét giọng Anh-Anh trước khi sinh tiếp.
- Khi từ có URL âm thanh, thì file tồn tại, không rỗng và phát được. Khi chưa có file, thì URL để trống và giao diện dùng giọng đọc của trình duyệt như hiện nay.
- Khi dựng từ checkout sạch, thì tài liệu chỉ đủ lệnh để tạo lại âm thanh. Không tải file lên dịch vụ ngoài.

**SEED-07**
- Khi đếm bài, thì có 30 bài, 5 bài mỗi cấp CEFR.
- Khi nghe một câu bất kỳ, thì lời đọc khớp bản chép và mốc thời gian; bản dịch là tiếng Việt thật.

**SEED-08**
- Khi xem huy hiệu ở tiếng Việt, thì tên và mô tả là tiếng Việt.
- Khi đối chiếu với enum và điều kiện mở khóa, thì không có huy hiệu không thể đạt được và không có mã không tồn tại.

**SEED-09**
- Khi mở trang từ Cài đặt, thì thấy tên nguồn, giấy phép, đường dẫn và câu trích dẫn bắt buộc của mọi nguồn trong bộ dữ liệu, ở cả hai ngôn ngữ.
- Khi mở chi tiết từ có nội dung `AI_UNREVIEWED`, thì có dòng nhỏ cho biết bản dịch do AI soạn, chưa có người duyệt. Ví dụ Tatoeba hiện tác giả câu gốc, tác giả câu dịch và giấy phép.
- Khi cấp CEFR là ước lượng, thì hiện dấu `~` trước cấp độ ở mọi nơi có nhãn CEFR.

**SEED-10**
- Khi kiểm mẫu, thì người kiểm không phải người soạn, lấy ngẫu nhiên 200 từ mỗi đợt, xem nghĩa, loại từ, chủ đề, IPA, ví dụ và âm thanh.
- Khi tỉ lệ từ có lỗi trên 3%, thì trả lại cả đợt, sửa rồi lấy mẫu mới.
- Kết quả này không đổi nhãn "chưa có người duyệt".

**SEED-11**
- Khi mở rộng xong, thì có khoảng 10.000 từ và đạt lại mọi AC của SEED-03 đến SEED-06.

### Sửa lỗi FE/BE

AC đầy đủ ở `spec.md`; hợp đồng ở `api-contract.md`.

| Mã | Việc | Vai | AC | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| FIX-BE-01 | Hồ sơ: gỡ giá trị bằng `null`, trả `phone`, giới hạn | BE | 02–03, 05–06, 36 | Không | `CTX/iam` | sẵn sàng |
| FIX-BE-02 | Thêm thẻ và sửa kho từ đúng quyền | BE | 20–22, 30, 32, 34–35, 37 | Không | `CTX/vocabulary/application/commands`, `CTX/vocabulary/presentation` | sẵn sàng |
| FIX-BE-03 | Không lộ thư mục riêng, giới hạn `limit` | BE | 23–25, 30–31, 33 | FIX-BE-02 | `CTX/vocabulary`, `BE/shared/presentation/dtos` | chờ |
| FIX-BE-04 | `createdBy`, `updatedBy`; bỏ đường dẫn trùng | BE | 26–29 | FIX-BE-02 | `BE/shared`, `CTX/vocabulary/presentation` | chờ |
| FIX-FE-01 | Lưu hồ sơ | FE | 01–07 | FIX-BE-01 để kiểm trọn luồng | `WEB/services/auth`, `WEB/features/settings`, `WEB/features/auth/hooks` | sẵn sàng |
| FIX-FE-02 | Đặt lại, đánh dấu và làm mới khi ôn | FE | 08–13 | Không | `WEB/services/study`, `WEB/services/vocabulary`, `WEB/features/study/hooks`, `word-detail-sheet.tsx` | sẵn sàng |
| FIX-FE-03 | Xóa thư mục | FE | 14–16 | FIX-FE-02 (chung khóa bộ nhớ đệm) | `WEB/features/vocabulary` | chờ |
| FIX-FE-04 | Quy tắc thử lại; bỏ endpoint không dùng | FE | 17–19, 29 | Không | `API/`, `WEB/shared/components/providers`, `WEB/shared/constants` | sẵn sàng |

### Sửa lõi học tập

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| ENG-BE-01 | SRS chạy đúng `documents/srs-specification.md` | BE | FIX-BE-03 | `CTX/vocabulary` | chờ |
| ENG-BE-02 | Không mất XP; bản đồ hoạt động; mức tối đa | BE | BASE-02 | `CTX/progress`, `batch-review-flashcards.handler.ts` | chờ |
| ENG-FE-01 | Không mất kết quả học khi mất mạng | FE | FIX-FE-02 | `WEB/features/study` | chờ |
| ENG-BE-03 | Chặn các lỗ hổng còn lại | BE | FIX-BE-03 | `CTX/iam`, `CTX/notification`, `CTX/vocabulary` | chờ |

**ENG-BE-01**
- Khi một từ mới đúng 1–5 lần rồi thoát, thì lần "Học từ mới" sau vẫn có từ đó, giữ số bước đã đạt.
- Khi một từ được đặt lại, thì từ đó xuất hiện lại như từ mới.
- Khi trả lời đúng một từ cấp 1–5 trước hạn, thì cấp, điểm và hạn ôn không đổi.
- Khi trả lời đúng đúng hạn nhưng chưa đủ số lần lên cấp, thì hạn ôn kế tiếp bằng hiện tại cộng khoảng cách của cấp đó.
- Khi trả lời sai, thì luôn bị trừ và hẹn lại sau 4 giờ, kể cả trước hạn.
- Khi đánh dấu "đã biết" hoặc "nhớ tạm", thì số lần ôn ở cấp hiện tại về 0.
- Khi `nextReviewAt` đã qua, thì từ được tính là cần ôn ở mọi API.
- Khi đếm từ đã học, thì chỉ tính từ cấp 1 trở lên.

**ENG-BE-02**
- Khi gửi 20 thẻ trong một lô, thì XP bằng tổng khi gửi riêng từng thẻ; hai lô gửi cùng lúc cũng không mất XP.
- Khi người dùng mới gửi lô đầu tiên, thì chỉ có một hồ sơ học tập được tạo.
- Khi đặt lại một từ, thì không được cộng XP.
- Khi có hoạt động trong ngày, thì bản đồ hoạt động hiện đúng ngày đó; lỗi truy vấn không bị nuốt.
- Khi đã có 5 lượt đóng băng, thì mua thêm trả 400 và không trừ XP.

**ENG-FE-01**
- Khi gửi kết quả cuối phiên bị lỗi, thì kết quả còn nguyên và có nút gửi lại; gửi lại thành công thì không ghi trùng.

**ENG-BE-03**
- Khi `USER` gọi `POST /notifications/debug`, thì trả 403.
- Khi `sortBy` không nằm trong danh sách cho phép, thì trả 400.
- Khi tạo mã OTP, thì dùng bộ sinh số ngẫu nhiên an toàn; nhập sai 5 lần thì mã hết hiệu lực.

## P2. Tính năng dở dang

| Mã | Việc | Nguồn | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-01 | Sửa thư mục, gỡ từ khỏi thư mục | `vocabulary-and-folder-management.md`, `delete-custom-folder-and-empty-state.md` | BE, FE | FIX-FE-03, FIX-BE-03 | `CTX/vocabulary`, `WEB/features/vocabulary`, `WEB/services/vocabulary` | chờ |
| FEAT-02 | Nghe chép: API | README mục 3 | BE | BASE-02 | `CTX/material`, `CTX/progress` | chờ |
| FEAT-03 | Nghe chép: danh sách và làm bài | README mục 3 | UI, FE | FEAT-02, SEED-07 | `WEB/features/dictation`, `WEB/services/material`, `WEB/app` | chờ |
| FEAT-04 | Bảng xếp hạng: API theo kỳ và phân trang | README mục 4 | BE | ENG-BE-02 | `CTX/progress` | chờ |
| FEAT-05 | Bảng xếp hạng, huy hiệu, hoạt động gần đây: giao diện | README mục 4, `gamification-and-progress-tracking.md` | UI, FE | FEAT-04, SEED-08, UI-04 | `WEB/features/dashboard`, `WEB/services/progress` | chờ |
| FEAT-06 | Mua lượt đóng băng chuỗi | `gamification-and-progress-tracking.md` | FE | ENG-BE-02 | `WEB/features/settings`, `WEB/services/progress` | chờ |
| FEAT-07 | Các form còn lại dùng `useZodForm` | `form-management-and-zod-integration.md` | FE | FIX-FE-01 | `WEB/features/*/components` | chờ |
| FEAT-08 | Focus đúng khi mở và đóng hộp thoại | `modal-auto-focus-management.md` | FE | FEAT-01 | `frontend/packages/uikit`, `WEB/features` | chờ |
| FEAT-09 | Một nguồn chủ đề cho từ và thẻ | `vocabulary-topic-deduplication-and-enrichment.md` | BE | SEED-05, ENG-BE-01 | `CTX/vocabulary`, `backend/migrations` | chờ |
| FEAT-10 | Đối chiếu và chốt trạng thái tài liệu tính năng | `documents/features/` | BA | Các mục trên | `documents/features` | chờ |

BA viết đặc tả và hợp đồng riêng cho FEAT-02 đến FEAT-05 trước khi giao.

**FEAT-01**
- Khi xóa trống mô tả rồi lưu, thì mô tả bị xóa. Khi chỉ đổi tên, thì mô tả giữ nguyên.
- Khi tên trống hoặc quá 100 ký tự, hoặc mô tả quá 500 ký tự, thì lỗi hiện dưới ô theo ngôn ngữ đang chọn; form tạo và form sửa dùng chung quy tắc.
- Khi đổi tên hoặc mô tả thư mục của mình, thì giá trị mới hiện ngay và còn sau khi tải lại trang.
- Khi gỡ một từ, thì từ rời thư mục, số từ giảm một và từ vẫn còn trong kho chung.
- Khi mở thư mục hệ thống, thì không có nút sửa hoặc gỡ.
- Khi thư mục của mình trống, thì có nút "Thêm từ vựng".

**FEAT-02**
- Khi xem bài chưa nộp, thì phản hồi không chứa đáp án.
- Khi nộp bài, thì trả điểm và chỗ sai từng câu; khác biệt chữ hoa, dấu câu và khoảng trắng thừa không bị tính sai.
- Khi thiếu hoặc sai kiểu câu trả lời, thì trả 400.
- Khi hoàn thành bài, thì có XP và một hoạt động trong ngày.

**FEAT-03**
- Khi vào mục Nghe chép, thì thấy danh sách bài; chọn bài thì nghe lại được từng câu, nhập, nộp và xem chỗ sai.
- Khi âm thanh không tải được, thì có thông báo và nút thử lại.

**FEAT-04**
- Khi chọn kỳ, thì thứ hạng chỉ tính XP trong kỳ đó; người dùng ngoài trang hiện tại vẫn thấy hạng của mình.
- Khi hai người bằng điểm, thì thứ tự không đổi giữa các lần tải.

**FEAT-05**
- Khi mở trang, thì thấy thứ hạng, huy hiệu đã và chưa đạt, và hoạt động gần đây đúng loại, theo ngôn ngữ đang chọn.
- Khi chưa có dữ liệu, thì có trạng thái rỗng.

**FEAT-06**
- Khi đủ 500 XP và dưới 5 lượt, thì mua được, số XP và số lượt cập nhật ngay.
- Khi thiếu XP hoặc đã đủ 5 lượt, thì nút bị khóa kèm lý do.

**FEAT-07**
- Khi tìm trong `WEB/features`, thì không còn form nào gọi `useForm` trực tiếp; lỗi nhập hiện theo ngôn ngữ đang chọn.

**FEAT-08**
- Khi mở hộp thoại có ô nhập, thì con trỏ ở ô đầu tiên; khi đóng, thì focus về nút đã mở.

**FEAT-09**
- Khi đổi tên một chủ đề, thì mọi nơi hiện tên mới; không còn cột chủ đề lưu trùng và không mất liên kết nào sau migration.

**FEAT-10**
- Khi đọc một tài liệu tính năng, thì trạng thái và ô kiểm khớp với code.

## P3. Nâng giao diện

Nguồn: mục 6 của báo cáo. UI đề xuất cụ thể, FE thi công. Làm UI-01 đến UI-03 sớm được vì không chung file với nhóm sửa lỗi.

| Mã | Việc | Mục báo cáo | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| UI-01 | Tương phản nút chính và chữ màu chính | 1, 2 | UI, FE | Không | `frontend/packages/uikit/src/styles/globals.css`, `badge.tsx`, `vocabulary-word-card.tsx` | sẵn sàng |
| UI-02 | Màu trạng thái dùng token | 3 | UI, FE | UI-01 | `globals.css`, `badge.tsx`, `study-rating-button.tsx` | chờ |
| UI-03 | Khung phản hồi đúng/sai theo theme | 4 | UI, FE | UI-02 | `study-feedback-drawer.tsx` | chờ |
| UI-04 | Tổng quan tập trung một việc chính | 5, 6 | UI, FE | UI-02 | `WEB/features/dashboard` | chờ |
| UI-05 | Thang chữ, `font-heading`, giảm chuyển động | 7, 10 | UI, FE | UI-02 | `frontend/packages/uikit`, `WEB/features/dashboard/components`, `WEB/app/[locale]/layout.tsx` | chờ |
| UI-06 | Flashcard và lộ trình chủ đề | 8, 9 | UI, FE | UI-02, SEED-05, FIX-FE-02 | `study-flashcard.tsx`, `folder-topic-grid.tsx` | chờ |
| UI-07 | Thay màu Tailwind thô còn lại bằng token | 6.1 | FE | UI-04, UI-05, UI-06 | `WEB/features`, `WEB/shared` | chờ |

**Chung cho mọi mục**
- Khi đo ở chế độ sáng và tối, thì chữ thường đạt ít nhất 4,5:1, chữ lớn và biểu tượng có nghĩa đạt 3:1.
- Khi xem ở 375 px và 1440 px, tiếng Anh và tiếng Việt, thì không tràn hay cắt chữ.
- Khi đọc code, thì không có thẻ lồng thẻ, viền thừa hay lớp CSS ghi đè nút.

**UI-01**
- Khi đo chữ trên nút chính ở chế độ sáng, thì đạt ít nhất 4,5:1 và màu nền `--primary` không đổi.
- Khi xem tên từ trong lưới và Badge mặc định ở chế độ sáng, thì chữ đạt ít nhất 4,5:1.
- Khi giao, thì thay đổi màu nút nằm trong commit riêng, có ảnh trước và sau của trang tổng quan, danh sách từ và phiên học ở hai chế độ.

**UI-02**
- Khi đo chữ trắng trên `--success`, `--warning`, `--destructive` ở chế độ sáng, thì đạt ít nhất 4,5:1.
- Khi xem nút đánh giá, thì không có viền và không dùng màu ngoài token.
- Khi giao, thì nằm trong commit riêng, có ảnh trước và sau như UI-01.

**UI-03**
- Khi trả lời đúng hoặc sai, thì khung phản hồi theo chế độ sáng hoặc tối, không còn mã màu cứng, và đúng/sai phân biệt được cả khi không nhìn màu.
- Khi nhìn khung, thì không còn biểu tượng cờ vì không có hành động nào gắn với nó.

**UI-04**
- Khi mở tổng quan, thì việc ôn hôm nay đứng đầu; số từ đến hạn và tổng số từ mỗi số chỉ hiện một lần.
- Khi không có từ đến hạn, thì thẻ chính dẫn sang học từ mới.

**UI-05**
- Khi tìm trong code, thì không còn chữ dưới 12 px và `font-heading` hoặc có token hoặc không còn dùng.
- Khi hệ điều hành bật giảm chuyển động, thì hiệu ứng trang trí dừng và mọi thao tác vẫn dùng được.

**UI-06**
- Khi lật thẻ, thì mặt sau có tối đa một câu ví dụ, là ví dụ đầu tiên của nghĩa đầu tiên trong dữ liệu `/due`; từ không có ví dụ thì không để khoảng trống.
- Khi dùng bàn phím, thì chọn được chủ đề và thấy rõ focus; chủ đề nên học tiếp có nhãn.

**UI-07**
- Khi tìm màu Tailwind thô trong `WEB/`, thì không còn kết quả, trừ màu thương hiệu của bên thứ ba.

## P4. Cổng hoàn thành

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| GATE-01 | Test e2e backend cho đăng nhập, quyền và ôn từ | BE | P1 | `backend/test` | chờ |
| GATE-02 | Kiểm tra toàn bộ trên checkout sạch | QA | P0–P3, GATE-01 | Báo cáo QA | chờ |

- **GATE-01:** Khi chạy `pnpm test:e2e` với DB local, thì đạt và không còn test mẫu của Nest.
- **GATE-02:** Khi QA chạy đủ định nghĩa hoàn thành, thì mỗi mục có kết quả thật kèm lệnh hoặc ảnh chụp.

## Làm song song

**Nhóm đầu tiên**, các vai không sửa chung file:

| Vai | Việc | Vùng giữ riêng |
| --- | --- | --- |
| QA | BASE-01, viết kế hoạch kiểm thử từ `spec.md` | Không sửa code |
| BE | FIX-BE-01 → FIX-BE-02 → FIX-BE-03 → FIX-BE-04 | `CTX/iam`, `CTX/vocabulary`, `BE/shared` |
| FE | FIX-FE-04 → FIX-FE-01 → FIX-FE-02 → FIX-FE-03 | `frontend/` |
| DATA | SEED-01 → SEED-03 → SEED-04 | `BE/seed.ts`, `BE/seed/`, `BE/scripts/`, `BE/shared/infrastructure/enrichment`, seeder NGSL |
| UI | UI-01 → UI-02 → UI-03: đề xuất, ảnh trước/sau | Tài liệu; code giao diện do FE sửa |

Nếu chỉ có một BE, chen BASE-02 lên trước FIX-BE-03, rồi SEED-02 ngay sau FIX-BE-03. SEED-03 và SEED-04 dựng file, không cần DB, nên DATA không phải chờ.

Lưu ý khi chia việc:

- Sau BASE-02, QA và DATA chạy `pnpm db:migrate` mỗi khi có migration mới. DB local dựng bằng cách cũ phải dựng lại.
- Chỉ BE tạo file trong `backend/migrations`. DATA cần đổi bảng thì gửi yêu cầu cho BE.
- `CTX/vocabulary` chỉ BE sửa, trừ `infrastructure/seed` thuộc DATA.
- `en.json` và `vi.json` chỉ FE sửa.
- `globals.css` và `badge.tsx` của uikit chỉ một người sửa tại một thời điểm.
- `backend/package.json` có cả BE (BASE-02) và DATA (SEED-01) sửa: commit riêng từng thay đổi nhỏ.

## Để lại sau

Không thuộc đợt này, lý do ở `D-01`: kiểm tra đầu vào, ngữ pháp, đọc hiểu, đề thi thử, trắc nghiệm riêng, nói và viết với AI, thanh toán, ứng dụng di động, trang quản trị.
