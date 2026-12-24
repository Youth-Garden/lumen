# Backlog hoàn thiện Lumen

Mốc code: root `54168d1`, backend `0cebe0b`, frontend `e417bc4`. Cập nhật 2026-12-24.
Quyết định của BA nằm trong `decisions.md`.

**Thứ tự từ 2026-12-24, sau khi chủ mở rộng phạm vi:**

1. RBAC (`RBAC-*`) và thuật toán ghi nhớ (`MEM-*`), ở mục "P1. Quyền và ghi nhớ".
2. Phần Content của trang quản trị (`ADMIN-01`, `ADMIN-02`, mục "Admin app"), để duyệt dữ liệu mẫu.
3. Các phần quản trị khác và trải nghiệm người học (`EXP-*`).

Sửa lỗi, dữ liệu mẫu, giao diện và các mục P2 đang dở vẫn chạy song song.

**Đã bị thay thế, không làm nữa:** cột đếm số lần sai của BUG-05; ENG-FE-01 bản cũ (gộp vào MEM-05); mọi sửa đổi thêm vào công thức cấp độ và hạn ôn hiện tại. ENG-BE-01 giữ nguyên làm mốc chuyển tiến độ và quay lại.

Trạng thái: `sẵn sàng` (làm được ngay), `chờ` (chờ mục ở cột phụ thuộc), `khung` (chưa đủ thông tin để giao), `đang làm`, `chờ QA` (đã có commit, QA chưa xác nhận), `xong` (QA đã xác nhận).
Mục ở `chờ QA` là đủ để mục phụ thuộc bắt đầu. QA tìm thấy lỗi thì lỗi đó đi theo bảng "Lỗi QA báo".

Viết tắt: `WEB/` = `frontend/apps/web/src/`, `API/` = `frontend/packages/shared-api/src/`, `BE/` = `backend/src/`, `CTX/` = `backend/src/contexts/`.

## Định nghĩa hoàn thành

Lumen hoàn thành khi tất cả điều dưới đây đúng, đo trên một bản checkout sạch và Postgres local:

1. Làm theo README từ đầu đến cuối thì cài được, chạy migration, build và mở được cả FE lẫn BE, không cần bước nào ngoài tài liệu.
2. Lint, format, typecheck và toàn bộ test của FE và BE đạt; không có test bị bỏ qua hoặc nới lỏng. Mốc ban đầu theo hồ sơ dự án: FE 168 test, BE 67 test.
3. Mọi mục P0 đến P3, gồm cả `MEM-*`, `RBAC-*`, `ADMIN-*`, `EXP-*`, trừ `SEED-11` và phần ảnh vượt 300 từ của `IMG-03`, ở trạng thái `xong` và QA xác nhận từng AC, gồm cả trường hợp lỗi và không có quyền.
4. Dữ liệu mẫu đạt mọi AC từ `SEED-03` đến `SEED-08`, và mẫu kiểm ở `SEED-10` có tối đa 3% lỗi; chạy lại seed không tạo bản trùng và không đổi dữ liệu người dùng. `SEED-11` không chặn cổng này.
5. Các luồng chính chạy trọn trên trình duyệt ở 375 px và 1440 px, tiếng Việt và tiếng Anh, không có lỗi mới ở console và server:
   - Người học: đăng ký, làm quen, chọn mục tiêu, học từ mới, ôn đúng lịch, xem tiến bộ, nhắc học, nghe chép, quản lý thư mục, hồ sơ, xuất và xóa dữ liệu cá nhân.
   - Quản trị: mỗi vai Admin, CS, Content, Marketing làm trọn việc của mình và bị chặn ở việc không có quyền, kiểm cả khi gọi thẳng API.
6. Không còn dữ liệu giả hoặc TODO chưa ghi lại. Mọi lỗi mức Chặn, Nặng và Vừa đã đóng; lỗi Nhẹ còn lại được liệt kê. Mục nào kẹt thì nêu rõ và dự án chưa được báo là hoàn thành.
7. Lịch ôn khớp từng bước với thư viện `ts-fsrs` gốc; chuyển tiến độ cũ không làm mất tiến độ và đã thử quay lại được; kiểm mốc nửa đêm và đổi múi giờ đạt.
8. Mọi endpoint có khai báo quyền; không ai tự nâng quyền hay xóa được quản trị viên cuối cùng; mọi thao tác ghi của quản trị có nhật ký.
9. Có hướng dẫn cho người học và cho từng vai quản trị.

## Hiện trạng so với tài liệu

| Tính năng trong README/documents | Tình trạng |
| --- | --- |
| Đăng nhập OTP, Google, phiên | Có. Lưu hồ sơ đang hỏng |
| Kho từ, thư mục, tìm kiếm nhanh | Có. Thiếu giao diện sửa thư mục và gỡ từ; lộ thư mục riêng |
| Học và ôn theo SRS | Có, theo quy tắc cấp độ tự viết. Sẽ thay bằng FSRS (`MEM-*`) |
| Trang quản trị, phân quyền chi tiết | Chưa có. Chỉ có vai `USER` và `ADMIN` |
| Chuỗi ngày, mục tiêu ngày, bản đồ hoạt động | Có. Ôn nhiều thẻ có thể mất XP; truy vấn bản đồ sai tên cột |
| Bảng xếp hạng, huy hiệu, hoạt động gần đây | Có API, chưa có giao diện |
| Mua lượt đóng băng chuỗi | Có API, chưa có giao diện, chưa chặn mức tối đa |
| Nghe chép (Daily Dictation) | Có API cơ bản, FE đã bị gỡ (`bfb964f`), chưa có trang |
| Từ đồng nghĩa, trái nghĩa | Có. Chưa có migration cho bảng quan hệ từ |
| Dữ liệu mẫu | Dở dang. Seed chính xóa sạch dữ liệu cũ; nhiều cấp CEFR, chủ đề, phiên âm và ví dụ sai |

## P0. Nền chạy được

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| BASE-01 | Dựng môi trường local và ghi mốc | QA | Không | Không sửa code | xong (`ca8fa59`) |
| BASE-02 | Migration đủ để dựng DB trống | BE | Postgres local từ BASE-01 | `backend/migrations`, `BE/shared/infrastructure/database`, `backend/package.json` | xong (`1d0a064`) |
| BASE-03 | README, cổng và biến môi trường khớp code | BE | BASE-02 | `README.md`, `backend/README.md`, `backend/.env.example`, `frontend/README.md`, `frontend/apps/web/README.md`, `frontend/apps/web/.env.example`, `documents/srs-specification.md`, `backend/Dockerfile`, `backend/package.json`, `validation.schema.ts` | sẵn sàng · BE 2 |
| BASE-04 | Lint và format sạch | BE, FE | Không | BE: `learning-profile.aggregate.ts`, `seed-word-relations.ts`; FE: 5 file Prettier báo | chờ QA (BE `bbf2b5c`, FE `5d579bf`) |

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
- Khi đọc README, thì phần đăng nhập ghi đúng là token trả trong body và gửi bằng header Bearer, không còn nói máy chủ đặt cookie.
- Khi đọc README, thì bước `pnpm db:migrate` nằm trước bước khởi động, kèm lưu ý chạy lại sau mỗi migration mới và cách xử lý DB local cũ.
- Khi sao chép file env mẫu và chạy theo README, thì FE ở cổng 3000 gọi được BE ở cổng 8080.
- Khi đọc README, thì phần thuật toán ôn ghi FSRS qua `ts-fsrs`; không còn nhắc Billing, Grammar, Reading, TOEIC, Quiz, `middleware.ts` hay CI đã gỡ như thể đang có; đường dẫn Swagger là `/api/docs`.
- Khi build image từ `backend/Dockerfile`, thì trong image có đủ thư mục `migrations`, và chạy được migration trên DB trống bằng một lệnh ghi trong README, không cần cài thêm gì. Chép thư mục thôi chưa đủ: `db:migrate` dùng `ts-node`, gói này bị `pnpm prune --prod` gỡ, nên image phải chạy bản đã biên dịch trong `dist`.
- Khi container khởi động, thì không tự chạy migration.
- Khi build image, thì cả hai giai đoạn dùng Node 24, và `package.json` có `engines.node` là `>=24`. `ts-fsrs` 6.0.1 bắt buộc Node 24 trở lên; Dockerfile hiện dùng Node 20.
- Khi không đặt `PORT`, thì app chạy ở 8080; giá trị mặc định trong `validation.schema.ts` (hiện là 3000) và `EXPOSE` trong Dockerfile đều là 8080.
- Khi làm theo README từ checkout sạch, thì có bước build `shared-api` và bước tạo file môi trường cho web trước khi chạy hoặc kiểm tra FE.
- Khi làm theo README mà không có tài khoản Resend, thì vẫn đăng nhập được ở local theo AC-126.

**BASE-04**
- Khi chạy lint và kiểm tra format, thì không có lỗi. Không tắt quy tắc nào.

## P1. Dữ liệu mẫu và sửa lỗi

Dữ liệu mẫu và sửa lỗi chạy song song.

### Dữ liệu mẫu

Nguồn, số đo và luật kiểm tra: báo cáo `lumen-seed-and-style.md` của Research, gọi tắt là "báo cáo". Quyết định liên quan: `D-18`, `D-19`, `D-29` đến `D-36`.

> **Không ai chạy `pnpm seed`, `seed:ngsl` hay `seed:enrich` của bản hiện tại, kể cả ở local, cho đến khi SEED-01 xong.** `seed` xóa người dùng và tiến độ rồi mới lỗi; `seed:ngsl` có thể xóa thư mục hệ thống kèm tiến độ.

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| SEED-01 | Gỡ phần nguy hiểm của seed cũ và khóa API key | DATA | Không | `BE/seed.ts`, `BE/scripts/`, `BE/shared/infrastructure/enrichment`, `backend/package.json`, `backend/.env.example` | xong (`70d5686`) |
| SEED-02 | Cột mới cho nghĩa, ví dụ, nguồn | BE | BASE-02, FIX-BE-03 | `backend/migrations`, `CTX/vocabulary` | xong (`ac7116b`) |
| SEED-03 | Bộ dữ liệu 5.693 từ, chưa có tiếng Việt | DATA | SEED-01 | `BE/seed/`, `BE/scripts/` | đang làm |
| SEED-04 | Nghĩa Việt và câu ví dụ có dịch | DATA | SEED-03 | `BE/seed/` | chờ |
| SEED-05 | Nạp bộ dữ liệu vào DB, chạy lại an toàn | DATA | SEED-02, SEED-03, FEAT-09 | `BE/seed.ts`, `BE/seed/`, `CTX/vocabulary/infrastructure/seed` | chờ |
| SEED-06 | Âm thanh US và UK | DATA | SEED-03 | `BE/seed/`, `BE/scripts/` | chờ |
| SEED-07 | 30 bài nghe chép | DATA | SEED-01 và SEED-06 (nghe thử giọng) để soạn; FEAT-02 để nạp | `BE/seed/`, `frontend/apps/web/public/audio/dictation` | chờ |
| SEED-08 | Huy hiệu và dữ liệu demo hợp lệ | DATA | SEED-05, FEAT-04 | `BE/seed/` | chờ |
| SEED-09 | Trang "Nguồn dữ liệu" và ghi công trên từng từ | FE | SEED-02, SEED-03 | `WEB/app`, `WEB/features/settings`, `WEB/features/vocabulary`, `WEB/services`, `WEB/shared` | chờ · FE 2 |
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
- Khi nạp, thì tìm từ theo `lower(term)`, nghĩa theo từ và `sourceRef`, flashcard theo thư mục và từ; không tìm theo vị trí hay mã tự sinh.
- Khi nạp lại, thì `id` của từ không đổi và không từ nào bị xóa, vì trạng thái ghi nhớ gắn với từ và bị xóa theo từ. Seed không đọc hay ghi bảng tiến độ và nhật ký ôn nào (danh sách ở mục "Seed data" của `spec-memory.md`).
- Khi nạp hai lần liên tiếp trên DB có người dùng, tiến độ và thư mục riêng, thì số bản ghi, `id` và nội dung của người dùng, tiến độ và flashcard không đổi giữa hai lần.
- Khi một flashcard đã có tiến độ mà từ không còn trong bộ mới, thì flashcard và tiến độ vẫn được giữ.
- Khi từ cũ bị hỏng chữ được sửa lại, thì giữ nguyên `id`.
- Khi `ADMIN` đã sửa cấp, IPA hoặc âm thanh của một từ sau lần nạp trước, thì nạp lại không ghi đè. Nhận biết bằng: `sources` khác `null`, trường có giá trị nhưng không có khóa nguồn (`D-59`).
- Khi lỗi giữa chừng, thì DB trở về trạng thái trước khi nạp.
- Khi dùng `--dry-run`, thì in số bản ghi sẽ thêm, sửa, giữ và không ghi gì.
- Khi nạp, thì không gọi mạng; phiên bản và checksum được ghi vào `vocab_seed_versions`.
- Khi chạy trên DB vừa migrate, thì nạp xong không lỗi.
- When loading, folders and topics have fixed ids that never change between versions of the data.
- Seed rules for admin edits, reviews and deletions: ADM-DATA-01 (AC-300 to AC-302, AC-192, AC-193). They need `vocab_seed_exclusions` and `reviewReason` from migration `0011`.

**SEED-06**
- Khi nghe thử 100 từ đầu, thì có ước tính dung lượng cho cả bộ và nhận xét giọng Anh-Anh trước khi sinh tiếp.
- Khi từ có URL âm thanh, thì file tồn tại, không rỗng và phát được. Khi chưa có file, thì URL để trống và giao diện dùng giọng đọc của trình duyệt như hiện nay.
- Khi dựng từ checkout sạch, thì tài liệu chỉ đủ lệnh để tạo lại âm thanh. Không tải file lên dịch vụ ngoài.

**SEED-07:** AC-70 đến AC-74 trong `spec-dictation.md`; cấu trúc file ở mục "Nghe chép" của `api-contract.md`. Bỏ 12 URL ảnh Unsplash trong `material-data.ts`; bài nghe chép không cần ảnh.

**SEED-08**
- Khi xem huy hiệu ở tiếng Việt, thì tên và mô tả là tiếng Việt.
- Khi đối chiếu với enum và điều kiện mở khóa, thì không có huy hiệu không thể đạt được và không có mã không tồn tại.
- Khi xem dữ liệu demo, thì hoạt động chỉ có loại `flashcard_reviewed` và `dictation_completed`, và `totalXpEarned` bằng tổng XP của các hoạt động đó.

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
| FIX-BE-01 | Hồ sơ: gỡ giá trị bằng `null`, trả `phone`, giới hạn | BE | 02–03, 05–06, 36 | Không | `CTX/iam` | xong (`cb5ac08`) |
| FIX-BE-02 | Thêm thẻ và sửa kho từ đúng quyền | BE | 20–22, 30, 32, 34–35, 37 | Không | `CTX/vocabulary/application/commands`, `CTX/vocabulary/presentation` | xong (`d1011b3`) |
| FIX-BE-03 | Không lộ thư mục riêng, giới hạn `limit` | BE | 23–25, 30–31, 33 | FIX-BE-02 | `CTX/vocabulary`, `BE/shared/presentation/dtos` | xong (`a488366`) |
| FIX-BE-04 | `createdBy`, `updatedBy`; bỏ đường dẫn trùng | BE | 26–29 | FIX-BE-02 | `BE/shared`, `CTX/vocabulary/presentation` | xong (`d19f5c4`); AC-28 mới có unit test, QA kiểm trên DB khi chạy SEED-05 |
| FIX-FE-01 | Lưu hồ sơ | FE | 01–07 | FIX-BE-01 để kiểm trọn luồng | `WEB/services/auth`, `WEB/features/settings`, `WEB/features/auth/hooks` | chờ QA (`ec6b473`) |
| FIX-FE-02 | Đặt lại, đánh dấu và làm mới khi ôn | FE | 08–13 | Không | `WEB/services/study`, `WEB/services/vocabulary`, `WEB/features/study/hooks`, `word-detail-sheet.tsx` | chờ QA (`3fd9de2`) |
| FIX-FE-03 | Xóa thư mục | FE | 14–16 | FIX-FE-02 (chung khóa bộ nhớ đệm) | `WEB/features/vocabulary` | chờ QA (`91b2de0`) |
| FIX-FE-04 | Quy tắc thử lại; bỏ endpoint không dùng | FE | 17–19, 29 | Không | `API/`, `WEB/shared/components/providers`, `WEB/shared/constants` | chờ QA (`336cb12`) |

### Sửa lõi học tập

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| ENG-BE-01 | SRS chạy đúng `documents/srs-specification.md` | BE | FIX-BE-03 | `CTX/vocabulary` | chờ QA (`2bdd07e`) |
| ENG-BE-02 | Không mất XP; bản đồ hoạt động; mức tối đa | BE | BASE-02 | `CTX/progress`, `batch-review-flashcards.handler.ts` | xong (`3c0a0cd`) |
| ENG-FE-01 | Không mất kết quả học khi mất mạng | FE | FIX-FE-02 | `WEB/features/study` | thay bằng MEM-05 |
| ENG-BE-03 | Chặn các lỗ hổng còn lại | BE | FIX-BE-03 | `CTX/iam`, `CTX/notification`, `CTX/vocabulary` | a: sẵn sàng · BE 2; b: chờ QA (`a2b05b1`) |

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

**ENG-FE-01** (nay kiểm trong MEM-05)
- Khi gửi kết quả cuối phiên bị lỗi, thì kết quả còn nguyên và có nút gửi lại; gửi lại thành công thì không ghi trùng.

**ENG-BE-03**
Tách hai phần để hai BE không đụng file.

ENG-BE-03a, `CTX/iam` và `CTX/notification`:
- Khi `USER` gọi `POST /notifications/debug`, thì trả 403.
- Khi đánh dấu đã đọc với mã không phải uuid, thì trả 400 `VALIDATION_ERROR`.
- Khi tạo mã OTP, thì dùng bộ sinh số ngẫu nhiên an toàn.
- Khi nhập sai 5 lần, thì mã hết hiệu lực dù các lần thử đến từ nhiều IP hoặc cùng lúc; mã đúng ở lần thứ 6 vẫn bị từ chối. Gửi mã mới thì đếm lại từ đầu.

ENG-BE-03b, `CTX/vocabulary`:
- Khi `sortBy` không nằm trong danh sách cho phép, thì trả 400.

### Quyền và ghi nhớ

Đặc tả: `spec-memory.md` (BA), `spec-rbac.md` (BA-2). Làm trước mọi tính năng mới. App quản trị ở mục "Admin app" bên dưới.

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| MEM-01 | Thêm `ts-fsrs`, bảng trạng thái và nhật ký, lớp tính lịch, bộ so với thư viện gốc | BE | Không | `CTX/vocabulary/domain`, `CTX/vocabulary/infrastructure/entities`, `backend/migrations`, `backend/package.json` | sẵn sàng · BE 1 |
| MEM-02 | API hàng đợi ôn, ghi kết quả, hoàn tác, đặt lại, giới hạn ngày; thay mọi truy vấn cấp độ cũ | BE | MEM-01, MEM-04, FEAT-09 | `CTX/vocabulary` | chờ · BE 1 |
| MEM-03 | Lệnh chuyển tiến độ cũ và lệnh quay lại | BE | MEM-01 | `CTX/vocabulary`, `BE/scripts` | chờ · BE 1 |
| MEM-04 | Múi giờ của người dùng; ngày học, chuỗi ngày, bản đồ theo múi giờ đó | BE | FEAT-04, RBAC-BE-02 (cùng sửa `iam_users`) | `CTX/iam`, `CTX/progress`, `BE/shared/utils`, `backend/migrations` | chờ · BE 2 |
| MEM-05 | Phiên học theo mức đánh giá, gửi lại khi mất mạng, hoàn tác, cài đặt giới hạn ngày; bỏ phần tính cấp độ ở FE | UI, FE | MEM-02 | `WEB/features/study`, `WEB/services/study`, `WEB/features/vocabulary`, `WEB/features/settings` | chờ · FE 2 |
| MEM-06 | Kiểm độc lập thuật toán, chuyển dữ liệu, nửa đêm, múi giờ | QA | MEM-02, MEM-03 | Báo cáo QA | chờ |
| RBAC-01 | Đặc tả quyền, vai, nhật ký thao tác | BA-2 | Không | `spec-rbac.md` | xong (`0217859`) |
| RBAC-BE-01 | Kiểm token Google cấp cho Lumen và loại token | BE | Không | `google-auth.service.ts`, `google-login.handler.ts`, `jwt.strategy.ts` | sẵn sàng · BE 2 |
| RBAC-BE-02 | Bảng vai và quyền, chặn quyền ở mọi endpoint, `GET /iam/me/access`, lệnh cấp admin đầu tiên | BE | RBAC-BE-01 | `backend/migrations`, `CTX/iam`, `BE/shared`, `app.module.ts`, mọi controller, `BE/scripts`, `BE/seed` | chờ · BE 2 |
| RBAC-BE-03 | Nhật ký thao tác, gắn vào ba API từ | BE | RBAC-BE-02 | `CTX/iam`, `BE/shared`, `CTX/vocabulary` | chờ · BE 2 |
| RBAC-BE-04 | API vai và gán vai | BE | RBAC-BE-03 | `CTX/iam` | chờ · BE 2 |
| RBAC-FE-01 | Bỏ `role` khỏi web, thông báo tài khoản bị khóa | FE | RBAC-BE-02 | `WEB/services/auth`, `profile-card.tsx` | chờ · FE 2 |

AC theo mục:

| Mục | AC |
| --- | --- |
| MEM-01 | AC-141 đến AC-147 |
| MEM-02 | AC-148 đến AC-172, AC-194, AC-122, AC-123; the backend part of AC-195, AC-197 and AC-198 |
| MEM-03 | AC-179 đến AC-185 |
| MEM-04 | AC-173 đến AC-178 |
| MEM-05 | AC-186 đến AC-191, AC-195 đến AC-198, AC-124; screens in `study-ui.md` |
| MEM-06 | Mọi AC trên, theo mục "How QA checks the algorithm" |
| RBAC-BE-01 đến RBAC-FE-01 | AC-200 đến AC-246 trong `spec-rbac.md` |

MEM-02 và MEM-05 gộp cùng lúc, vì API cũ bị bỏ không giữ bí danh. MEM-02 thêm endpoint mới nên phải khai quyền theo `spec-rbac.md` nếu RBAC-BE-02 đã gộp trước.

### Admin app

Spec: `spec-admin.md` (work, APIs, tables, AC). Screens: `admin-ui.md` and `admin-mockup/`; the spec wins where they differ. Three groups, used by other items as dependencies:

- `ADMIN-01` shell = ADM-FE-01 to 03
- `ADMIN-02` Content = ADM-BE-01, 02, 03, 05, 07, ADM-DATA-01, ADM-FE-04 to 07 and 10
- `ADMIN-03` the rest = ADM-BE-04, 06, 08, 09, ADM-FE-08, 09, 11 to 13, ADM-DOC-01

| Id | Work | Role | Depends on | Folders | AC | Status |
| --- | --- | --- | --- | --- | --- | --- |
| ADM-UI-01 | Mockups: shell, table, states, word editor, review queue, folders, media | UI | None | `admin-mockup/` | | in progress |
| ADM-UI-02 | Mockups: users, marketing, overview, settings, import | UI | ADM-UI-01 | `admin-mockup/` | | waiting |
| ADM-BE-01 | Migration `0011`; shared list, selection and version check; words API; remove the three old word write APIs | BE | RBAC-BE-03, FEAT-02 (`0011` changes its tables), FEAT-09, MEM-02 | `CTX/vocabulary`, `BE/shared`, `backend/migrations` | 260–286, 192 | waiting · BE 1 |
| ADM-BE-02 | Review API; hide rejected text from learners; content summary | BE | ADM-BE-01 | `CTX/vocabulary` | 287–291, 294 | waiting · BE 1 |
| ADM-BE-03 | Folders and topics API; record what the seed must not restore | BE | ADM-BE-01 | `CTX/vocabulary` | 295–299 | waiting · BE 1 |
| ADM-BE-04 | Import and export of words | BE | ADM-BE-01, ADM-BE-05 | `CTX/vocabulary` | 344–352 | waiting · BE 1 |
| ADM-BE-05 | Media API and storage, `local` provider for development | BE | Migration `0011`, RBAC-BE-03 | `CTX/media`, `BE/shared/infrastructure/storage`, `main.ts` | 303–310 | waiting · BE 2 |
| ADM-BE-06 | Users API, lock, sign out everywhere | BE | Migration `0011`, RBAC-BE-04, MEM-02 | `CTX/iam`, `CTX/progress` | 313–322 | waiting · BE 2 |
| ADM-BE-07 | Dictation lessons admin API | BE | FEAT-02, ADM-BE-01 | `CTX/material` | 311–312 | waiting · BE 2 |
| ADM-BE-08 | Migration `0012`; campaigns, banners, scheduled notifications | BE | ADM-BE-05, ADM-BE-06 | `CTX/marketing`, `CTX/notification` | 327–337 | waiting · BE 2 |
| ADM-BE-09 | Migration `0013`; settings, learner numbers | BE | MEM-02, RBAC-BE-03 | `CTX/setting`, `CTX/iam`, `CTX/progress` | 338–343 | waiting · BE 2 |
| ADM-DATA-01 | Seed rules that respect admin edits, reviews and deletions | DATA | ADM-BE-01; done with SEED-05 | `BE/seed/`, `CTX/vocabulary/infrastructure/seed` | 300–302, 192, 193 | waiting |
| ADM-FE-01 | Move shared frontend code into packages | FE | None; agree a time with FE 1 | `frontend/packages`, `WEB/services/core`, imports in `WEB/` | 250–259, for all of ADM-FE-01 and 02 | ready · FE 2 |
| ADM-FE-02 | App shell, sign-in, menu by permission, CI | FE | ADM-FE-01, RBAC-BE-02 | `frontend/apps/admin`, root `package.json`, `ci.yml` | 250–259 | waiting · FE 2 |
| ADM-FE-03 | Data table, filters, bulk bar, conflict and confirm dialogs | FE | ADM-FE-02, ADM-UI-01 | `ADM/shared` | 260–274 | waiting · FE 2 |
| ADM-FE-04 | Words and word editor | FE | ADM-FE-03, ADM-BE-01 | `ADM/features/vocabulary` | 275–286 | waiting |
| ADM-FE-05 | Review queue | FE | ADM-FE-03, ADM-BE-02 | `ADM/features/review` | 287–293 | waiting |
| ADM-FE-06 | Folders and topics | FE | ADM-FE-03, ADM-BE-03 | `ADM/features/folder` | 295–299 | waiting |
| ADM-FE-07 | Media library and file picker | FE | ADM-FE-03, ADM-BE-05 | `ADM/features/media` | 303–310 | waiting |
| ADM-FE-08 | Roles, staff, audit log | FE | ADM-FE-03, RBAC-BE-04 | `ADM/features/access` | 323–326 | waiting |
| ADM-FE-09 | Users | FE | ADM-FE-03, ADM-BE-06 | `ADM/features/user` | 313–322 | waiting |
| ADM-FE-10 | Dictation lessons | FE | ADM-FE-03, ADM-BE-07 | `ADM/features/material` | 311–312 | waiting |
| ADM-FE-11 | Import and export | FE | ADM-FE-04, ADM-BE-04 | `ADM/features/vocabulary-import` | 344–352 | waiting |
| ADM-FE-12 | Marketing screens; banner in the learner app | FE | ADM-FE-07, ADM-BE-08 | `ADM/features/marketing`, `WEB/features/dashboard` | 327–337 | waiting |
| ADM-FE-13 | Overview, settings; notice strip and closed registration in the learner app | FE | ADM-BE-09 | `ADM/features/overview`, `ADM/features/setting`, `WEB/` | 338–343 | waiting |
| ADM-DOC-01 | One guide per admin role | BA | The screens they describe | `documents/` | 353–354 | waiting |

`ADM/` = `frontend/apps/admin/src/`.

- **Fastest way to review the seed data:** ADM-BE-01 → 02 on one side, ADM-FE-01 → 02 → 03 → 05 on the other, with SEED-05. The review queue does not need the word editor.
- Migration `0011` is its own first commit of ADM-BE-01, so ADM-BE-05 and 06 can start. It does not need MEM-02.
- If MEM-02 is late, ship ADM-BE-01 without the delete and impact APIs, and keep the old `DELETE` API until they are in.
- If SEED-05 is ready before ADM-BE-01, load the data first and do ADM-DATA-01 as a second step. Nobody may delete or edit content in the admin app before ADM-DATA-01 is in.
- RBAC-BE-03 also logs the three old word APIs, which ADM-BE-01 removes. Keep that part small.

Two criteria added by BA (`D-89`):

- AC-192: When an admin deletes a definition or example that came from the seed, or rewrites its English, then running the seed again does not bring the old text back and does not add other definitions or examples to that word.
- AC-193: When an admin adds a word that is also in the seed data, then running the seed changes nothing in that word.

### Learner experience

The loop the owner asked for: sign up, get started, choose a goal, study, review on time, see progress, get reminded, manage the profile, export and delete personal data. Checked against the code at frontend `ed15d75` and backend `41218bf`:

| Step | Today | Missing | Item |
| --- | --- | --- | --- |
| Sign up | Works; the first sign-in creates the account | Terms and privacy pages. Only the labels exist | EXP-06 |
| Get started | Only a language choice | Level, word set, daily goal, first session | EXP-01 |
| Choose a goal | Daily minutes, in the overview and settings | Daily word limits, time zone | MEM-05 |
| Study and review | Works with the old rules | FSRS, undo, no loss when offline | MEM-05 |
| See progress | Overview, streak, heatmap | Leaderboard and badges; upcoming reviews | FEAT-05, EXP-05 |
| Get reminded | Nothing sends reminders. A message key promises browser notifications | Reminder settings, scheduler, email | EXP-02 |
| Profile | Name, photo, phone | Signed-in devices: the API exists, no screen | EXP-04 |
| Personal data | Nothing | Export and account deletion | EXP-03 |
| Get help | A short dialog about plants, with the old intervals | Learner guide, guides for each admin role, a way to report a wrong word or ask for help | EXP-07, EXP-08 |
| Phone | Broken at 375 px | UI-08, then a full check of the loop | UI-08, EXP-09 |

| Id | Work | Role | Depends on | Status |
| --- | --- | --- | --- | --- |
| EXP-01 | Getting started: language, level, word set, daily goal, then the first session. Every step after language can be skipped | UI, FE, BE | MEM-05, SEED-05, UI-08 | outline |
| EXP-02 | Study reminders: learner's hour and days, in the app and by email, one-click unsubscribe (`D-86`) | BE, FE | MEM-04, BUG-06 | outline |
| EXP-03 | Export personal data; delete the account (`D-87`) | BE, FE | MEM-02, RBAC-BE-02 | outline |
| EXP-04 | Signed-in devices: view and sign out | BE, FE | RBAC-BE-02 | outline |
| EXP-05 | Upcoming reviews for the next 7 days in the overview | BE, FE | MEM-02, UI-04 | outline |
| EXP-06 | Terms and privacy pages in both languages, linked from sign-in and settings (`D-88`) | BA, FE | EXP-03 | outline |
| EXP-07 | Report a wrong word; contact support. Received in the admin app | BE, FE | `spec-admin.md` | outline |
| EXP-08 | Guides: one for learners inside the app, one per admin role | BA, FE | MEM-05, ADMIN-03 | outline |
| EXP-09 | QA runs the whole loop with a new account, 375 px and 1440 px, both languages | QA | All above | waiting |

"Outline" means the spec is not written yet, so developers do not start. BA-2 is writing `spec-experience.md` for all nine items (AC-400 to AC-499, D-150 to D-179). Order: EXP-03, EXP-01, EXP-02, then the rest.

## P2. Tính năng dở dang

| Mã | Việc | Nguồn | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-01 | Sửa thư mục, gỡ từ khỏi thư mục | `vocabulary-and-folder-management.md`, `delete-custom-folder-and-empty-state.md` | BE, FE | FIX-FE-03, FIX-BE-03 | `CTX/vocabulary`, `WEB/features/vocabulary`, `WEB/services/vocabulary` | sẵn sàng · BE 1; phần FE: FE 2 |
| FEAT-02 | Nghe chép: API | README mục 3 | BE | FEAT-04 (cùng sửa `CTX/progress`) | `CTX/material`, `CTX/progress`, `BE/shared/domain/events`, `backend/migrations` | sẵn sàng · BE 2 |
| FEAT-03 | Nghe chép: danh sách và làm bài | README mục 3 | UI, FE | FEAT-02, UI-08 để bắt đầu; SEED-07 để kiểm trọn | `WEB/features/dictation`, `WEB/services/material`, `WEB/app`, `sidebar-nav.tsx` | chờ · FE 2 |
| FEAT-04 | API xếp hạng theo kỳ, huy hiệu có tiến độ, hoạt động gộp theo ngày | README mục 4 | BE | ENG-BE-02 | `CTX/progress`, `backend/migrations` | xong (`41218bf`) |
| FEAT-05 | Trang "Thành tích": bảng xếp hạng, huy hiệu, hoạt động | README mục 4, `gamification-and-progress-tracking.md` | UI, FE | FEAT-04, UI-08 để bắt đầu; SEED-08 để kiểm trọn | `WEB/features/achievements`, `WEB/services/progress`, `WEB/features/settings`, `WEB/app`, `WEB/shared`, `sidebar-nav.tsx` | chờ · FE 2 |
| FEAT-06 | Mua lượt đóng băng chuỗi | `gamification-and-progress-tracking.md` | FE | ENG-BE-02 | `WEB/features/settings`, `WEB/services/progress` | sẵn sàng · FE 2 |
| FEAT-07 | Các form còn lại dùng `useZodForm` | `form-management-and-zod-integration.md` | FE | FIX-FE-01 | `WEB/features/*/components` | chờ · FE 2 |
| FEAT-08 | Focus đúng khi mở và đóng hộp thoại | `modal-auto-focus-management.md` | FE | FEAT-01 | `frontend/packages/uikit`, `WEB/features` | chờ |
| FEAT-09 | Một nguồn chủ đề cho từ và thẻ | `vocabulary-topic-deduplication-and-enrichment.md` | BE | Không; làm trước SEED-05 và MEM-02 | `CTX/vocabulary`, `backend/migrations` | sẵn sàng · BE 1 |
| FEAT-10 | Đối chiếu và chốt trạng thái tài liệu tính năng | `documents/features/` | BA | Các mục trên | `documents/features` | chờ |

FEAT-02 và FEAT-03 đã có đặc tả ở `spec-dictation.md`; FEAT-04 và FEAT-05 ở `spec-progress.md`.

FEAT-04 và FEAT-02 cùng sửa cách ghi XP nên một người làm lần lượt: BE 2 nếu có, nếu không thì BE 1 làm sau BUG-04. FEAT-03 và FEAT-05 cùng sửa `sidebar-nav.tsx`, làm lần lượt.

**FEAT-01**
- Khi xóa trống mô tả rồi lưu, thì mô tả bị xóa. Khi chỉ đổi tên, thì mô tả giữ nguyên.
- Khi tên trống hoặc quá 100 ký tự, hoặc mô tả quá 500 ký tự, thì lỗi hiện dưới ô theo ngôn ngữ đang chọn; form tạo và form sửa dùng chung quy tắc.
- Khi đổi tên hoặc mô tả thư mục của mình, thì giá trị mới hiện ngay và còn sau khi tải lại trang.
- Khi gỡ một từ, thì từ rời thư mục, số từ giảm một và từ vẫn còn trong kho chung.
- Khi mở thư mục hệ thống, thì không có nút sửa hoặc gỡ.
- Khi thư mục của mình trống, thì có nút "Thêm từ vựng".

**FEAT-02:** AC-38 đến AC-52 trong `spec-dictation.md`.

**FEAT-03:** AC-53 đến AC-69 trong `spec-dictation.md`.

**FEAT-04:** AC-84 đến AC-103 trong `spec-progress.md`.

**FEAT-05:** AC-104 đến AC-116 trong `spec-progress.md`.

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

### Ảnh minh họa

Chủ cho phép tự tạo ảnh. Quyết định: `D-34`.

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| IMG-01 | Kiểm kê ảnh cũ, chốt phong cách, đợt thử 20 ảnh | UI | Không | `docs/plans/lumen-complete` | xong (QA: 19/20 ảnh đạt) |
| IMG-02 | Ảnh chủ đề và ảnh bìa thư mục hệ thống | ẢNH vẽ, DATA gắn vào bộ dữ liệu | IMG-01, SEED-03 | `frontend/apps/web/public/images/vocabulary`, `BE/seed/` | sẵn sàng |
| IMG-03 | Ảnh cho 300 từ cụ thể | ẢNH vẽ, DATA gắn vào bộ dữ liệu | IMG-02 | Như trên | chờ |
| IMG-05 | Ảnh bìa thư mục tự tạo, không gọi dicebear.com | UI, FE | Không | `WEB/features/vocabulary/utils/folder-cover.utils.ts`, `folder-card.tsx`, `save-to-folder-sheet.tsx`, `frontend/packages/utils/src/avatar.ts` | sẵn sàng · FE 2 |
| IMG-04 | Trạng thái rỗng và ảnh cũ không rõ nguồn | UI, FE | IMG-01 | `frontend/apps/web/public/images/common`, `frontend/apps/web/public/images/plants`, nơi dùng ảnh trong `WEB/` | chờ |

**Chung cho mọi ảnh**
- Khi mở `BE/seed/images/manifest.json`, thì mỗi ảnh mới có: đường dẫn, công cụ, prompt đầy đủ, ngày tạo, SHA-256 và người đã xem. Ảnh lấy từ nguồn mở thì thay prompt bằng địa chỉ gốc, tác giả và giấy phép. Ảnh giao diện do UI, FE làm thì ghi ở `docs/plans/lumen-complete/ui-images.json` với cùng các trường.
- Khi kiểm file, thì là WebP, đúng kích thước và không vượt dung lượng: từ 512×512, 40 KB; chủ đề 512×512, 60 KB; bìa thư mục 1200×675, 120 KB; trạng thái rỗng cạnh dài tối đa 800 px, 80 KB. Tổng ảnh mới trong repo tối đa 40 MB.
- Khi ngắt mạng ngoài, thì ảnh vẫn hiện. File nằm trong `frontend/apps/web/public/images/`, DB lưu đường dẫn tương đối như `/images/vocabulary/words/apple.webp`.
- Khi xem từng ảnh, thì không có chữ, logo thương hiệu, người thật, nội dung bạo lực hay nhạy cảm.
- Khi thiếu ảnh, thì giao diện không có khung vỡ hay khoảng trống.
- Khi dùng nhiều công cụ khác nhau, thì ảnh cùng loại vẫn theo chung một phong cách và một mẫu prompt trong `image-style.md`.
- Khi một công cụ hết hạn mức hoặc chưa đăng nhập, thì dừng lô, giữ phần đã xong và chuyển sang cách khác trong `D-34`. Không tạo tài khoản hay trả tiền.
- Khi viết prompt, thì không đưa tên, email hay thông tin riêng của chủ và người dùng.

**IMG-01**
- Khi chọn công cụ, thì đã so ảnh thử cùng một prompt từ các công cụ dùng được; kết quả và lý do ghi trong `image-style.md`.
- Khi đọc bảng kiểm kê, thì mỗi ảnh đang dùng trong app và trong cấu hình seed có nguồn, giấy phép và kết luận giữ hay thay. Không xác định được nguồn thì thay.
- Khi xem đợt thử, thì có 8 chủ đề, 10 từ cụ thể và 2 trạng thái rỗng, cùng một phong cách, rõ hình ở 64 px và hợp cả nền sáng và tối.
- Khi QA xem 20 ảnh, thì ít nhất 18 ảnh đạt; từng ảnh lỗi có lý do. Chưa đạt thì chỉnh prompt và làm lại, chưa chạy lô.

**IMG-02** (6 bìa thư mục: QA đã chấm đạt; ảnh chủ đề chưa kiểm)
- Khi mở lưới chủ đề và lưới thư mục hệ thống, thì mọi ô có ảnh đúng nội dung.
- Khi tìm trong cấu hình seed từ vựng, thì không còn URL Unsplash, Pixabay hay Cloudinary: 98 URL trong `ngsl-datasets.config.ts` và 4 URL trong `ngsl-seeder.service.ts`.

**IMG-03**
- Khi chọn từ, thì chỉ lấy từ gọi tên vật, người, nơi chốn hoặc hành động dễ hình dung, ưu tiên A1 và A2. Từ trừu tượng để trống.
- Khi QA lấy ngẫu nhiên 30 ảnh, thì ít nhất 29 ảnh khớp nghĩa đầu tiên của từ.
- Khi đủ 300 từ mà còn hạn mức và dung lượng, thì được làm tiếp theo cùng quy tắc. Phần làm thêm không chặn cổng hoàn thành.

**IMG-04**
- Khi mở danh sách từ cần ôn, thư mục, thông báo và biểu đồ lúc chưa có dữ liệu, thì có ảnh hoặc biểu tượng cùng phong cách và một câu hướng dẫn việc tiếp theo.
- Khi đối chiếu bảng kiểm kê, thì không còn ảnh nào bị kết luận "thay" mà vẫn được dùng.
- Khi giao, thì đã thay sáu ảnh trong `images/common` (`completed`, `empty-state`, `error-state`, `streak`, `streak-freeze`, `longest-streak`) và cả bảy ảnh trong `images/plants` cùng lúc, giữ ý hạt lớn thành cây.
- Khi tìm trong repo, thì không còn `home/how-it-works/step1.svg` đến `step4.svg`, vì không nơi nào dùng.

**IMG-05**
- Khi xem thẻ thư mục ở 375 px (thẻ khoảng 165×144), thì hình chính của bìa hệ thống còn nhận ra được, không bị cắt mất nửa (QA thấy ở chồng xu, cặp sách, thẻ từ).
- Khi tên thư mục dài, gồm `nawl`, `ndl`, `ngsl`, thì chữ trên bìa vẫn đạt 4,5:1 ở mọi chỗ chữ đè lên hình, sáng và tối (QA đo được 2,5 đến 3,8:1 trên bản mô phỏng).
- Khi thư mục chưa có ảnh bìa, thì bìa được tạo ngay trong app từ mã thư mục; cùng một thư mục luôn ra cùng một bìa.
- Khi mở danh sách thư mục và bảng lưu từ, thì trình duyệt và máy chủ web không gửi yêu cầu nào tới `dicebear.com`; ngắt mạng ngoài thì bìa vẫn hiện.
- Khi xem tên thư mục trên bìa ở chế độ sáng và tối, thì chữ đạt tương phản 4,5:1.
- Khi người dùng chưa có ảnh đại diện, thì hiện chữ cái đầu hoặc biểu tượng có sẵn, không tải từ ngoài.
- Khi tìm trong code, thì không còn `getAvatarUrl`, `getAvatarDataUri`. Không thêm thư viện.

## P3. Nâng giao diện

UI đề xuất, FE thi công. **Cách làm, danh sách file và AC chi tiết của từng mục nằm ở mục 4 của `ui-direction.md`.** Quyết định: `D-37`, `D-47`, `D-48`.

Bảng xếp theo thứ tự làm. Một FE làm lần lượt, mỗi mục một commit.

| Mã | Việc | Gói | Vai | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| UI-01a | Màu chữ nút chính, commit riêng | 1 | FE | Ảnh trước | chờ QA (`5337930`) |
| UI-08 | Dùng được trên điện thoại | 6 | FE | UI-01a (chung `sidebar.tsx`) | sẵn sàng · FE 1 |
| UI-10 | Xóa 9 file giao diện không dùng | 11 | FE | Không | sẵn sàng |
| UI-01b | Chữ màu chính trên nền sáng | 2 | FE | UI-01a, UI-10, FIX-FE-02 (chung `word-detail-sheet.tsx`) | chờ |
| UI-02 | Token trạng thái, commit riêng | 3 | FE | UI-01b, ảnh trước | chờ |
| UI-03 | Khung phản hồi đúng/sai | 4 | FE | UI-02 | chờ |
| UI-09 | Focus, ô nhập và chữ mờ | 5 | FE | UI-02, UI-08 | chờ |
| UI-04 | Tổng quan một việc chính | 7 | FE | UI-08, UI-09 | chờ |
| UI-05a | Giảm chuyển động | 8 | FE | UI-02 | chờ |
| UI-05b | Thang chữ | 9 | FE | UI-04 | chờ |
| UI-06 | Flashcard và lộ trình chủ đề | 10 | FE | UI-05b, SEED-05, MEM-05 | chờ |
| UI-07 | Màu thô còn lại | 11 | FE | UI-06 | chờ |

**Chung cho mọi mục**
- Khi đo ở chế độ sáng và tối, thì chữ thường đạt ít nhất 4,5:1; chữ lớn, viền điều khiển và biểu tượng có nghĩa đạt 3:1.
- Khi xem ở 375 px và 1440 px, tiếng Anh và tiếng Việt, thì không tràn hay cắt chữ. Trước khi UI-08 xong, chỉ kiểm ở 1440 px.
- Khi đọc code, thì không có thẻ lồng thẻ, viền thừa hay lớp CSS ghi đè nút.
- Khi giao UI-01a và UI-02, thì có ảnh trước và sau theo mục 7 của `ui-direction.md`; revert commit đó thì giao diện trở lại như cũ.

**UI-08**
- Khi mở mọi trang chính ở 375 px, tiếng Anh và tiếng Việt, thì trang không cuộn ngang và nội dung rộng ít nhất 340 px.
- Khi mở menu, thì thấy đủ mục như sidebar và mục đang ở được đánh dấu; chọn mục, bấm ra ngoài hoặc nhấn Escape thì menu đóng và focus về nút mở.
- Khi vào phiên học ở 375 px, thì làm trọn được một phiên; nút trả lời không bị che.
- Khi xem ở 768 px trở lên, thì sidebar như trước, gồm cả trạng thái thu gọn đã lưu.
- Trước khi sửa, QA chụp trang tổng quan ở 375 px để xác nhận lỗi, vì con số 47 px được tính từ code.

**UI-09**
- Khi đi bằng Tab qua đăng nhập, sidebar, tổng quan, thư mục và phiên học, thì mọi điểm dừng có viền focus nhìn thấy ở hai chế độ, đạt ít nhất 3:1.
- Khi xem ô nhập, checkbox và công tắc đang tắt, thì viền hoặc nền đạt ít nhất 3:1; chữ gợi ý trong ô nhập đạt 4,5:1.
- Khi ô nhập có lỗi, bị khóa hoặc đang focus, thì ba trạng thái phân biệt được ở hai chế độ.

**UI-10**
- Khi xóa, thì commit chỉ gồm 9 file nêu ở `D-48` và các khóa dịch mà chỉ những file đó dùng.
- Khi chạy lint, typecheck, test và build, thì đều đạt.

### Bộ nhận diện

UI vẽ, BA chọn, FE nối vào app, QA xem từng ảnh. Quyết định: `D-49`, `D-50`. Ảnh màn hình trống nằm ở IMG-04.

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| BRAND-01 | Ba hướng logo để BA chọn | UI | Không | `docs/plans/lumen-complete` | xong (`580ea13`, chọn hướng B) |
| BRAND-02 | Logo, favicon và icon app, commit riêng | UI, FE | UI-01a | `frontend/packages/uikit/src/components/ui/logo.tsx`, `frontend/apps/web/public`, file icon và `manifest.ts`, `opengraph-image.tsx` trong `WEB/app` | chờ |
| BRAND-03 | Banner trang đăng nhập và chọn ngôn ngữ, commit riêng | UI, FE | BRAND-02, UI-05a | `WEB/features/auth`, `frontend/apps/web/public/images` | chờ |
| BRAND-04 | Ảnh chia sẻ mạng xã hội | UI, FE | BRAND-02 | `WEB/app/opengraph-image.tsx`, metadata | chờ |

**BRAND-01**
- Khi xem ba hướng, thì chúng khác nhau về ý tưởng, không chỉ khác màu; mỗi hướng có một câu giải thích.
- Khi mở file, thì mỗi hướng là SVG tự vẽ, có bản đầy đủ và biểu tượng, hiện trên nền sáng và tối, ở 16, 32 và 192 px, đặt cạnh logo hiện tại.
- Khi xem ở 16 px và ở một màu, thì vẫn nhận ra hình.
- Khi so với ứng dụng học ngôn ngữ và thương hiệu tên Lumen đã biết, thì không giống tới mức nhầm lẫn; UI ghi đã so với những bên nào.
- Khi đọc `ui-direction.md`, thì có phần ngắn về tính cách, màu, kiểu hình và điều nên tránh.

**BRAND-02:** dựng theo hướng B (`D-49`).
- Khi tìm trong app, thì tên hiển thị chỉ là "Lumen", không còn "Lumen Learning" ở `manifest.ts`, `opengraph-image.tsx`, `en.json` và `vi.json`.
- Khi dùng biểu tượng, thì chữ L và khối vàng luôn đi cùng nhau, vì riêng khối vàng dễ bị đọc thành biểu đồ tròn.
- Khi thay xong, thì không còn dùng `logo.png` và hai file icon cũ không rõ nguồn.
- Khi kiểm bộ file, thì có bản đầy đủ, biểu tượng, bản cho nền sáng, nền tối và bản một màu, đều là SVG.
- Khi đổi chế độ sáng hoặc tối, thì logo ở sidebar, đăng nhập và chọn ngôn ngữ vẫn rõ.
- Khi mở tab trình duyệt, thì favicon đọc được ở 16 px; mỗi loại icon chỉ có một nguồn, không còn cả file tĩnh và file sinh cùng tên.
- Khi kiểm icon app, thì kích thước thật đúng với kích thước khai báo (icon 192 hiện đang là ảnh 672 px); bản `maskable` riêng, hình nằm trong vùng an toàn.
- Khi mở manifest, thì chỉ có một manifest, mọi icon tải được và `theme_color` khớp màu thương hiệu. `site.webmanifest` hiện trỏ tới file không tồn tại.
- Khi giao, thì có ảnh trước và sau; bản cũ được giữ trong `docs/plans/lumen-complete/brand-old/`; revert commit thì trở lại logo cũ.

**BRAND-03**
- Khi mở trang đăng nhập và trang chọn ngôn ngữ, thì thấy banner cùng phong cách với logo. Ở 375 px, banner là dải ngắn và form thấy được không cần cuộn ở chiều cao 812 px.
- Khi đổi ngôn ngữ, thì chữ trên banner đổi theo. Chữ là chữ thật, không nằm trong ảnh, và đạt tương phản 4,5:1.
- Khi đo dung lượng, thì bản lớn tối đa 200 KB, bản nhỏ tối đa 80 KB; trình duyệt chỉ tải bản cần dùng.
- Khi đọc nội dung, thì không có số liệu, đánh giá hay lời khen bịa.

**BRAND-04**
- Khi mở ảnh chia sẻ, thì là 1200×630, tối đa 300 KB, có logo mới, tên và một câu mô tả đúng với phạm vi học từ vựng.
- Khi xem mã nguồn trang tiếng Anh và tiếng Việt, thì thẻ Open Graph và Twitter có tiêu đề, mô tả và ảnh đúng ngôn ngữ.

## P4. Cổng hoàn thành

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| GATE-01 | Test e2e backend cho đăng nhập, quyền và ôn từ | BE | a: không; b: MEM-02 | `backend/test` | phần a sẵn sàng · BE 2; phần b chờ |
| GATE-02 | Kiểm tra toàn bộ trên checkout sạch | QA | P0–P3, GATE-01 | Báo cáo QA | chờ |

- **GATE-01a:** e2e cho đăng nhập và quyền. **GATE-01b:** e2e cho học và ôn từ.
- **GATE-01:** Khi chạy `pnpm test:e2e` với DB local, thì đạt và không còn test mẫu của Nest.
- **GATE-02:** Khi QA chạy đủ định nghĩa hoàn thành, thì mỗi mục có kết quả thật kèm lệnh hoặc ảnh chụp.

## Lỗi QA báo

Mọi lỗi đi qua BA trước khi tới dev (`D-51`).

1. QA báo cho BA: bước làm lại, kết quả thật, kết quả mong đợi, commit đang kiểm, bằng chứng. Che thông tin riêng trong ảnh và log.
2. BA kết luận là lỗi, thiếu đặc tả, trùng hay không phải lỗi. Nếu đặc tả thiếu hoặc sai thì sửa đặc tả trước.
3. BA thêm dòng vào bảng dưới, ghi mức, vai sửa, AC và thứ tự. Lead chuyển tới đúng dev.
4. Dev sửa, thêm test bắt được lỗi, báo commit. QA kiểm lại đúng AC và phần liên quan.
5. Đạt thì đóng. Chưa đạt thì mở lại cùng mã. Mở lại lần thứ ba thì BA xem lại đặc tả và cách sửa trước khi giao tiếp.

| Mức | Nghĩa | Thứ tự |
| --- | --- | --- |
| Chặn | Mất dữ liệu, lộ dữ liệu, sai quyền, hoặc không chạy được luồng chính | Làm ngay, dừng việc đang làm của vai đó |
| Nặng | Chức năng sai, không có cách khác | Trước mục mới tiếp theo của vai đó |
| Vừa | Sai nhưng có cách khác, hoặc sai giao diện rõ | Gộp vào mục đang đụng cùng file |
| Nhẹ | Sai nhỏ về hình thức | Trước cổng hoàn thành |

| Mã | Lỗi | Mức | Vai sửa | AC | Mục liên quan | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| BUG-01 (QA-B02) | Web và API cùng host: cookie cờ `jwta=true` làm mọi API cần đăng nhập trả 401 | Chặn | BE | AC-75 đến AC-79 trong `spec.md` | GATE-01, BASE-03 | đóng (`428856b`, QA đạt) |
| BUG-02 (QA-N01) | `db:migrate --baseline` báo thành công nhưng DB thiếu `pg_trgm`, tìm từ trả 500 | Vừa | BE | AC-80, AC-81 trong `spec.md` | Làm trước BASE-03 | mới |
| BUG-03 (QA-H06) | Thêm hoặc sửa từ làm mất nghĩa và ví dụ | Nặng | BE | AC-82 trong `spec.md` | FIX-BE-02 | đóng (`9aa892f`, QA đạt AC-82) |
| BUG-04 | Học từ trang chủ đề báo "Đã hoàn thành phiên học" ngay, chưa học từ nào | Nặng | BE trước, FE sau | BE: AC-117; FE: AC-118 đến AC-120; cả hai: AC-121, trong `spec.md` | FIX-FE-03, ENG-BE-02 | BE đạt AC-117 (`44a2451`); FE chờ kiểm (`ed15d75`) |
| BUG-05 (QA-L04) | "Hay sai" liệt kê từ chưa từng sai; tỉ lệ lỗi được suy từ độ thuộc | Vừa | BE 1 trước, FE sau | AC-122 đến AC-124 | Làm trong MEM-02 và MEM-05, không làm riêng | chờ MEM-02 |
| BUG-06 (QA-L06) | Gửi email mã đăng nhập lỗi mà vẫn báo đã gửi | Vừa | BE 2 | AC-125 đến AC-127 | Cùng ENG-BE-03a | mới |
| BUG-07 (QA-L08) | Tài khoản chưa học gì vẫn hiện "Đã hoàn thành luyện tập hôm nay" | Nhẹ | FE | AC-128 | Cùng phần FE của BUG-05 | mới |
| BUG-08 (QA-L09) | Chủ đề không tồn tại hiện trang trống | Vừa | FE | AC-129 | Cùng BUG-04, chung `topic-detail-page.tsx` | mới |
| BUG-09 (QA-L10) | Tiêu đề tab luôn là tiếng Anh | Nhẹ | FE 2 | AC-130 | Trước BRAND-04, chung metadata | mới |
| BUG-10 (QA-L11) | Nút chuông thiếu tên; thẻ bộ từ, chủ đề không dùng được bằng bàn phím | Vừa | FE | AC-131, AC-132 | Cùng UI-09 | mới |
| BUG-11 (QA-L12) | Console ghi nội dung gửi lên API, gồm email và mã đăng nhập | Vừa | FE 2 | AC-133 | Cùng BUG-12 | mới |
| BUG-12 (QA-L14) | Sau đăng nhập, trang chuyển tới bất kỳ địa chỉ nào trong `callbackUrl` | Vừa | FE 2 | AC-134, AC-135 | Việc đầu tiên của FE 2; chỉ có một FE thì làm ngay sau BUG-04 | mới |
| BUG-13 (QA-N02) | Thêm được từ toàn khoảng trắng, từ 300 ký tự, và từ trùng chỉ khác khoảng trắng | Vừa | BE 1 | AC-136 đến AC-138 | Cùng ENG-BE-03b | mới |
| BUG-14 (QA-N03) | Ký tự NUL trong họ tên, tên thư mục hoặc ô tìm từ trả 500 | Nhẹ | BE 1 | AC-139 | Cùng ENG-BE-03b; sửa `BE/shared/presentation/pipes`, commit riêng | mới |
| BUG-15 (QA-N04) | Xóa thư mục cùng lúc thêm thẻ thì yêu cầu thêm thẻ trả 500 | Nhẹ | BE 1 | AC-140 | Cùng phần BE của FEAT-01 | mới |
| BUG-16 (QA-N05) | 5 lần ôn cùng một thẻ đến cùng lúc chỉ tính 2 bước | Vừa | BE 1 | Kiểm lại trên `2bdd07e`; gửi trùng: AC trong `spec-memory.md` | MEM-02 | QA đạt phần ôn cùng lúc (`3c0a0cd`: 2, 5, 10 yêu cầu song song và 4 lô ngược thứ tự); phần gửi trùng (AC-162, AC-163) chờ MEM-02 |

AC của mọi BUG nằm trong `spec.md`.

**Known and not fixed:** a review batch holding the same card id twice, once in upper case and once in lower case, answers 404 instead of 400 and writes nothing. MEM-02 removes that API; the new one must meet AC-194.

Thứ tự BUG-04: BE làm ngay sau khi commit ENG-BE-02, trước mục khác. FE làm sau FIX-FE-03, trước UI-08; nếu phần BE chưa có thì FE làm UI-01a trong lúc chờ. QA thử lại bước lỗi trên trình duyệt với cả ba nút.

Trạng thái là `mới`, `đang sửa`, `chờ kiểm`, `đóng` hoặc `mở lại`.

### Đối chiếu lỗi trong `baseline.md`

"Chờ kiểm" nghĩa là đã có commit, QA chưa kiểm lại trên code mới.

| Lỗi | Mức | Vai | Mục và AC | Tình trạng |
| --- | --- | --- | --- | --- |
| QA-B01 seed xóa dữ liệu rồi hỏng | Chặn | DATA | SEED-01; nạp dữ liệu mới ở SEED-05 | Phần nguy hiểm: đóng; chưa có dữ liệu mới |
| QA-B02 401 khi cùng host | Chặn | BE | BUG-01 | Đóng |
| QA-B03 tìm từ trả 500 | Chặn | BE | BASE-02; DB cũ ở BUG-02 | DB trống: đóng. DB cũ: chưa sửa |
| QA-H01 không lưu được hồ sơ | Nặng | FE | FIX-FE-01, AC-01 | Chờ kiểm |
| QA-H02 đặt lại từ không về 0 | Nặng | FE | FIX-FE-02, AC-08, AC-09 | Chờ kiểm |
| QA-H03 thêm thẻ vào bộ của người khác | Chặn | BE | FIX-BE-02, AC-20 | Đóng |
| QA-H04 người thường sửa từ chung | Chặn | BE | FIX-BE-02, AC-22 | Đóng |
| QA-H05 lộ bộ từ riêng | Chặn | BE | FIX-BE-03, AC-23 đến AC-25 | Đóng |
| QA-H06 thêm từ mất nghĩa, ví dụ | Nặng | BE | BUG-03, AC-82; trường US, UK ở AC-35 | Đóng |
| QA-H07 không dùng được trên điện thoại | Nặng | FE | UI-08, gồm cả khung `main-layout` bị cắt khi thu sidebar | Chưa sửa |
| QA-H08 mất XP khi nộp nhiều thẻ | Chặn | BE | ENG-BE-02 | Đóng |
| QA-H09 từ học dở không quay lại | Nặng | BE | ENG-BE-01 | Chờ kiểm |
| QA-H10 bản đồ hoạt động lệch ngày | Nặng | BE | ENG-BE-02 | Đóng |
| QA-H11 dữ liệu sai trả 500 | Vừa | BE | Mã sai dạng: AC-30. Thẻ trùng trong lô: hợp đồng ôn nhiều thẻ. Thêm thẻ cùng lúc: AC-37. `sortBy`: ENG-BE-03b. Mã thông báo sai dạng: ENG-BE-03a. Nghe chép: AC-47 | Mã sai dạng, thẻ trùng trong lô, thêm thẻ cùng lúc: đóng. Ba phần sau chưa sửa |
| QA-H12 web gọi API không tồn tại | Vừa | FE | FIX-FE-04, AC-29 | Chờ kiểm |
| QA-H13 thiếu `isCorrect` vẫn nhận | Nặng | BE | FIX-BE-03, AC-31 | Đóng |
| QA-L01 thiếu người tạo, số điện thoại, avatar trống | Vừa | BE | FIX-BE-04, AC-26; FIX-BE-01, AC-02, AC-03, AC-05 | Đóng |
| QA-L02 thiếu giới hạn độ dài | Vừa | BE | Họ tên: AC-06. `limit`: FIX-BE-03. Tên bộ từ: FEAT-01 | Tên bộ từ chưa sửa; còn lại đóng |
| QA-L03 xóa bộ của người khác trả 403 | Nhẹ | BE | FIX-BE-02, `D-10` | Đóng |
| QA-L04 "Hay sai" sai số liệu | Vừa | BE, FE | BUG-05 | Mới |
| QA-L05 người thường gọi được API debug | Chặn | BE | ENG-BE-03a | Chưa sửa; chỉ tạo thông báo cho chính mình nên không cần dừng việc khác |
| QA-L06 gửi email lỗi vẫn báo thành công | Vừa | BE | BUG-06 | Mới |
| QA-L07 mã đăng nhập yếu, không giới hạn lần thử | Nặng | BE | ENG-BE-03a | Chưa sửa |
| QA-L08 báo đã luyện tập khi chưa học | Nhẹ | FE | BUG-07 | Mới |
| QA-L09 chủ đề không tồn tại | Vừa | FE | BUG-08 | Mới |
| QA-L10 chữ luôn là tiếng Anh | Nhẹ | FE | Tiêu đề tab: BUG-09. Lỗi tên bộ từ: FEAT-01 | Mới |
| QA-L11 trình đọc màn hình và bàn phím | Vừa | FE | BUG-10 | Mới |
| QA-L12 log lỗi | Vừa | FE | BUG-11 | Mới. `[object Object]` do công cụ ghi log của QA hay do app thì chưa rõ; đọc code thấy vấn đề khác, nặng hơn |
| QA-L13 ảnh từ dicebear.com | Vừa | UI, FE | IMG-05 | Mới |
| QA-L14 `callbackUrl` không kiểm tra | Vừa | FE | BUG-12 | Mới, chưa thử trên trình duyệt |
| README và tài liệu sai | Vừa | BE | BASE-03 | Chưa sửa |

## Làm song song

### Giao cho BE thứ hai

Chủ cho phép thêm người khi máy đủ tài nguyên. BE 2 làm ở worktree riêng, không sửa `CTX/vocabulary` và không cần chờ BE 1.

| Thứ tự | Việc của BE 2 | File được sửa | Lưu ý |
| --- | --- | --- | --- |
| 1 | ENG-BE-03a, BUG-06. Sau đó RBAC-BE-01 → RBAC-BE-02 → MEM-04 → RBAC-BE-03 → RBAC-BE-04, chen trước các dòng dưới | `CTX/iam`, `CTX/notification`, `BE/shared/infrastructure/mail`, `BE/shared/infrastructure/config` | Cùng luồng gửi mã nên một người làm |
| 2 | BUG-02 | `BE/shared/infrastructure/database/migrations` | Không sửa file SQL đã có |
| 3 | BASE-03 | README, file env mẫu, `backend/Dockerfile`, `validation.schema.ts` | Sửa cả repo gốc và README của `frontend` |
| 4 | MEM-04 | `CTX/iam`, `CTX/progress`, `BE/shared/utils/date.util.ts`, migration `0005` | Múi giờ của người dùng; MEM-02 cần |
| 5 | FEAT-02 | `CTX/material`, `CTX/progress`, `BE/shared/domain/events`, migration `0007` | Chỉ thêm sự kiện mới, không sửa `flashcards-reviewed.event.ts` |
| 6 | ADM-BE-05 → ADM-BE-06 → ADM-BE-07, rồi ADM-BE-08 → ADM-BE-09 | `CTX/media`, `CTX/iam`, `CTX/material`, `CTX/marketing`, `CTX/setting`, migrations `0012`, `0013` | Bắt đầu khi migration `0011` đã gộp. FEAT-02 phải xong trước migration `0011` |
| 7 | GATE-01a | `backend/test/*.e2e-spec.ts`, `jest-e2e.json` | Dùng lại, không sửa `test/integration/support` |

**BE 1 giữ:** `CTX/vocabulary`, `test/integration` và các việc ENG-BE-03b cùng BUG-13, BUG-14 → phần BE của FEAT-01 cùng BUG-15 → FEAT-09 → MEM-01 → MEM-02 → MEM-03 → ADM-BE-01 → ADM-BE-02 → ADM-BE-03 → GATE-01b → ADM-BE-04. MEM-01 được chen lên ngay sau mục đang làm.

Quy tắc chung cho hai BE:

- Số migration giữ trước: `0005` MEM-04 (múi giờ; trước đây giữ cho BUG-05 nhưng chưa dùng), `0006` FEAT-04 (đã có), `0007` FEAT-02, `0008` FEAT-09, `0009` RBAC và nhật ký thao tác, `0010` MEM-01, `0011` đến `0013` cho quản trị (`spec-admin.md`). Mục `EXP` cần migration trước thì lấy số trống kế tiếp và các file quản trị chưa chạy lùi lại. Không đổi tên file đã chạy ở đâu đó, vì lệnh migrate nhận file theo tên. Mỗi file không được dựa vào file số nhỏ hơn mà chưa gộp.
- `backend/package.json`, `pnpm-lock.yaml`, `app.module.ts` và `BE/shared/utils`: ai cần sửa thì commit riêng, nhỏ, và báo Lead trước.
- Mỗi worktree có DB, Redis DB số riêng và cổng API riêng.
- BE 2 làm trên nhánh local riêng của submodule, tách từ `lumen-complete`. Gộp từng mục sau khi xong, không để dồn; Lead quyết định lúc gộp. Không push.

### Giao cho FE thứ hai

FE 2 làm ở worktree riêng: phần logic và trang mới. FE 1 giữ phần giao diện chung, vì các mục UI nối tiếp nhau trên cùng file.

| Thứ tự | Việc của FE 2 | File được sửa | Bắt đầu khi |
| --- | --- | --- | --- |
| 1 | BUG-12, BUG-11 | `login-page.tsx`, `proxy.ts`, `API/base-api.service.ts` | Ngay |
| 2 | FEAT-06 | `WEB/features/settings`, `WEB/services/progress` | Ngay; ENG-BE-02 đã có commit |
| 3 | IMG-05 | `folder-cover.utils.ts`, `folder-card.tsx`, `save-to-folder-sheet.tsx`, `frontend/packages/utils/src/avatar.ts` | Ngay |
| 4 | BUG-09 | `WEB/shared/constants/metadata.ts`, `page.tsx` trong `WEB/app` | Ngay |
| 5 | ADM-FE-01 → ADM-FE-02 → ADM-FE-03 | `frontend/packages`, `frontend/apps/admin` | ADM-FE-01: ngay, hẹn giờ với FE 1; ADM-FE-02: RBAC-BE-02 xong |
| 6 | MEM-05 | `WEB/features/study`, `WEB/services/study`, phần dùng cấp độ trong `WEB/features/vocabulary` | MEM-02 xong |
| 7 | Phần FE của FEAT-01, rồi FEAT-07 | Hộp thoại và hook trong `WEB/features/vocabulary` | Phần BE của FEAT-01 xong; FEAT-07 theo sau |
| 8 | Màn hình phần Content: ADM-FE-05, rồi 04, 06, 07, 10 | `frontend/apps/admin` | API tương ứng đã có |
| 9 | FEAT-05, FEAT-03 | `WEB/features/achievements`, `WEB/features/dictation` và service tương ứng | UI-08 đã gộp và API đã có |
| 10 | SEED-09 | Trang nguồn dữ liệu, chi tiết từ | SEED-03 xong |

**FE 1 giữ:** UI-08 cùng BUG-08 → UI-10 → UI-01b → UI-02 → UI-03 → UI-09 và BUG-10 → UI-04, phần FE của BUG-05 và BUG-07 → UI-05a → UI-05b → UI-06 → UI-07, cùng BRAND-02 đến BRAND-04, IMG-04 và FEAT-08. Vùng riêng: `frontend/packages/uikit`, `sidebar.tsx`, `sidebar-nav.tsx`, `header.tsx`, `layout.tsx`, trang tổng quan.

Quy tắc chung cho hai FE:

- `en.json` và `vi.json`: mỗi người chỉ thêm hoặc sửa khóa của mục mình, không sắp xếp lại file. UI-10 chỉ xóa khóa của 9 file được xóa.
- Các mục sửa màu hàng loạt (UI-01b, UI-02, UI-07) chỉ bắt đầu khi việc của FE 2 trong cùng thư mục đã gộp. Lead báo FE 2 gộp trước đó.
- Mục 9 cần thêm mục vào `sidebar-nav.tsx`: FE 2 báo Lead, commit riêng một dòng.
- Đặt worktree ở đường dẫn ngắn. QA đã gặp lỗi build FE khi đường dẫn thật dài 257–272 ký tự; cách xử lý ghi trong `baseline.md`.
- Mỗi worktree có cổng web riêng. Nhánh riêng tách từ `lumen-complete`, gộp từng mục, không push.

### Nhóm đầu tiên

Các vai không sửa chung file:

| Vai | Việc | Vùng giữ riêng |
| --- | --- | --- |
| QA | BASE-01, viết kế hoạch kiểm thử từ `spec.md` | Không sửa code |
| BE | FIX-BE-01 → FIX-BE-02 → FIX-BE-03 → FIX-BE-04 | `CTX/iam`, `CTX/vocabulary`, `BE/shared` |
| FE | FIX-FE-04 → FIX-FE-01 → FIX-FE-02 → FIX-FE-03 → UI-01a → BUG-04 và BUG-08 → UI-08. Các mục sau: xem "Giao cho FE thứ hai" | `frontend/` |
| DATA | SEED-01 → SEED-03 → SEED-04 | `BE/seed.ts`, `BE/seed/`, `BE/scripts/`, `BE/shared/infrastructure/enrichment`, seeder NGSL |
| UI | BRAND-01, IMG-01, chụp ảnh trước cho UI-01a, UI-02 và BRAND-02 | Tài liệu; code giao diện do FE sửa |

Nếu chỉ có một BE, chen BASE-02 lên trước FIX-BE-03, rồi SEED-02 ngay sau FIX-BE-03. SEED-03 và SEED-04 dựng file, không cần DB, nên DATA không phải chờ.

Lưu ý khi chia việc:

- Sau BASE-02, QA và DATA chạy `pnpm db:migrate` mỗi khi có migration mới. DB local dựng bằng cách cũ phải dựng lại.
- Chỉ BE tạo file trong `backend/migrations`. DATA cần đổi bảng thì gửi yêu cầu cho BE.
- `CTX/vocabulary` chỉ BE sửa, trừ `infrastructure/seed` thuộc DATA.
- `en.json` và `vi.json` chỉ FE sửa, theo quy tắc ở "Giao cho FE thứ hai".
- `globals.css` và `badge.tsx` của uikit chỉ một người sửa tại một thời điểm.
- DATA chỉ thêm file vào `frontend/apps/web/public/images/vocabulary` và `frontend/apps/web/public/audio/dictation`, không sửa phần khác của `frontend/`.
- `backend/package.json` có cả BE (BASE-02) và DATA (SEED-01) sửa: commit riêng từng thay đổi nhỏ.

## Để lại sau

Không thuộc đợt này, lý do ở `D-01`: kiểm tra đầu vào, ngữ pháp, đọc hiểu, đề thi thử, trắc nghiệm riêng, nói và viết với AI, thanh toán, ứng dụng di động.
