# Backlog hoàn thiện Lumen

Mốc code: root `54168d1`, backend `0cebe0b`, frontend `e417bc4`. Cập nhật 2026-12-24.
Lead chạy theo thứ tự P0 → P4. Quyết định của BA nằm trong `decisions.md`.

Trạng thái: `sẵn sàng` (làm được ngay), `chờ` (chờ mục ở cột phụ thuộc), `khung` (chưa đủ thông tin để giao), `đang làm`, `xong`.

Viết tắt: `WEB/` = `frontend/apps/web/src/`, `API/` = `frontend/packages/shared-api/src/`, `BE/` = `backend/src/`, `CTX/` = `backend/src/contexts/`.

## Định nghĩa hoàn thành

Lumen hoàn thành khi tất cả điều dưới đây đúng, đo trên một bản checkout sạch và Postgres local:

1. Làm theo README từ đầu đến cuối thì cài được, chạy migration, build và mở được cả FE lẫn BE, không cần bước nào ngoài tài liệu.
2. Lint, format, typecheck và toàn bộ test của FE và BE đạt; không có test bị bỏ qua hoặc nới lỏng. Mốc ban đầu theo hồ sơ dự án: FE 168 test, BE 67 test.
3. Mọi mục P0 đến P3 ở trạng thái `xong` và QA xác nhận từng AC, gồm cả trường hợp lỗi và không có quyền.
4. Dữ liệu mẫu đạt các chỉ số ở `SEED-02`; chạy lại seed không tạo bản trùng và không xóa dữ liệu người dùng.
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
| Dữ liệu mẫu | Dở dang, seed chính xóa sạch dữ liệu cũ |

## P0. Nền chạy được

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| BASE-01 | Dựng môi trường local và ghi mốc | QA | Không | Không sửa code | đang làm |
| BASE-02 | Migration đủ để dựng DB trống | BE | BASE-01 | `backend/migrations`, `BE/shared/infrastructure/database`, `backend/package.json` | sẵn sàng |
| BASE-03 | README, cổng và biến môi trường khớp code | BE | BASE-02 | `README.md`, `backend/README.md`, `backend/.env.example`, `frontend/README.md`, `frontend/apps/web/README.md`, `frontend/apps/web/.env.example`, `documents/srs-specification.md` | chờ |
| BASE-04 | Lint và format sạch | BE, FE | Không | BE: `learning-profile.aggregate.ts`, `seed-word-relations.ts`; FE: 5 file Prettier báo | sẵn sàng |

**BASE-01**
- Khi chạy đúng các lệnh trong README trên máy local, thì mọi bước lỗi được ghi lại kèm lệnh và thông báo.
- Khi ghi mốc xong, thì có kết quả thật của lint, typecheck, test và build cho cả FE và BE.

**BASE-02**
- Khi chạy migration trên Postgres trống, thì có đủ bảng mà entity cần, gồm `vocab_topics`, `vocab_word_relations`, bảng lịch sử mục tiêu ngày, và extension `pg_trgm`.
- Khi chạy migration lần thứ hai, thì không có lỗi và không có thay đổi.
- Khi so sánh DB vừa dựng với entity, thì không có khác biệt.
- Khi tìm từ gần đúng trên DB vừa dựng, thì có kết quả và không có lỗi SQL.
- Khi chạy `pnpm run db:up`, thì Postgres và Redis trong docker-compose khởi động.

**BASE-03**
- Khi sao chép file env mẫu và chạy theo README, thì FE ở cổng 3000 gọi được BE ở cổng 8080.
- Khi đọc README, thì không còn nhắc `ts-fsrs`, Billing, Grammar, Reading, TOEIC, Quiz, `middleware.ts` hay CI đã gỡ như thể đang có; đường dẫn Swagger là `/api/docs`.

**BASE-04**
- Khi chạy lint và kiểm tra format, thì không có lỗi. Không tắt quy tắc nào.

## P1. Dữ liệu mẫu và sửa lỗi

Hai nhóm này chạy song song.

### Dữ liệu mẫu

Nguồn, số lượng và giấy phép chờ `research/lumen-seed-and-style.md`. Các AC dưới đây không phụ thuộc báo cáo đó.

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| SEED-01 | Seed chạy lại được, không phá dữ liệu | DATA | BASE-02 | `BE/seed.ts`, `BE/seed/`, `BE/scripts/`, seeder NGSL | chờ |
| SEED-02 | Kho từ đúng, đủ và nhiều hơn | DATA | SEED-01, báo cáo | Như trên | khung |
| SEED-03 | Bài nghe chép có âm thanh khớp lời | DATA | SEED-01, báo cáo | `BE/seed/`, `BE/scripts/` | khung |
| SEED-04 | Huy hiệu và dữ liệu demo hợp lệ | DATA | SEED-01 | `BE/seed.ts`, `BE/seed/` | chờ |

**SEED-01**
- Khi chạy seed trên DB đã có người dùng và tiến độ, thì các bản ghi đó còn nguyên.
- Khi chạy seed hai lần, thì số bản ghi lần hai bằng lần một.
- Khi chạy trên DB vừa migrate, thì seed xong không lỗi, gồm cả bước NGSL hiện dùng cột `topicVi` không tồn tại.
- Khi không có cấu hình R2 hoặc Cloudinary, thì seed vẫn chạy bằng dữ liệu đã lưu trong repo.
- Khi `NODE_ENV=production`, thì seed dừng ngay và không ghi gì.
- Khi `seed:toeic` không có dữ liệu thật để nạp, thì lệnh đó được gỡ khỏi `package.json`.

**SEED-02** (khung)
- Khi đếm trong DB, thì số từ thiếu nghĩa tiếng Việt, phiên âm US/UK, âm thanh US/UK hoặc ảnh đều bằng 0; số câu ví dụ trùng bằng 0; không có nghĩa nào chỉ lặp lại từ gốc.
- Khi kiểm tra bất kỳ nguồn nào, thì nguồn, giấy phép và cách ghi công có trong tài liệu.
- Khi QA lấy ngẫu nhiên 50 từ, thì nghĩa, từ loại và ví dụ đều đúng.
- Số từ mục tiêu: chờ báo cáo.

**SEED-03** (khung)
- Khi nghe một câu bất kỳ, thì lời đọc khớp bản chép; bản dịch là tiếng Việt, không phải bản tiếng Anh lặp lại.

**SEED-04**
- Khi xem huy hiệu ở tiếng Việt, thì tên và mô tả là tiếng Việt.
- Khi đối chiếu dữ liệu demo với enum, thì không có mã huy hiệu hoặc loại hoạt động không tồn tại.

### Sửa lỗi FE/BE

AC đầy đủ ở `spec.md`; hợp đồng ở `api-contract.md`.

| Mã | Việc | Vai | AC | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| FIX-BE-01 | Hồ sơ: gỡ giá trị bằng `null`, trả `phone`, giới hạn | BE | 02–03, 05–06 | Không | `CTX/iam` | sẵn sàng |
| FIX-BE-02 | Thêm thẻ và sửa kho từ đúng quyền | BE | 20–22 | Không | `CTX/vocabulary/application/commands`, `CTX/vocabulary/presentation` | sẵn sàng |
| FIX-BE-03 | Không lộ thư mục riêng, giới hạn `limit` | BE | 23–25 | FIX-BE-02 | `CTX/vocabulary`, `BE/shared/presentation/dtos` | chờ |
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
| FEAT-01 | Sửa thư mục, gỡ từ khỏi thư mục | `vocabulary-and-folder-management.md`, `delete-custom-folder-and-empty-state.md` | FE | FIX-FE-03, FIX-BE-03 | `WEB/features/vocabulary`, `WEB/services/vocabulary` | chờ |
| FEAT-02 | Nghe chép: API | README mục 3 | BE | BASE-02 | `CTX/material`, `CTX/progress` | chờ |
| FEAT-03 | Nghe chép: danh sách và làm bài | README mục 3 | UI, FE | FEAT-02, SEED-03 | `WEB/features/dictation`, `WEB/services/material`, `WEB/app` | chờ |
| FEAT-04 | Bảng xếp hạng: API theo kỳ và phân trang | README mục 4 | BE | ENG-BE-02 | `CTX/progress` | chờ |
| FEAT-05 | Bảng xếp hạng, huy hiệu, hoạt động gần đây: giao diện | README mục 4, `gamification-and-progress-tracking.md` | UI, FE | FEAT-04, SEED-04 | `WEB/features/dashboard`, `WEB/services/progress` | chờ |
| FEAT-06 | Mua lượt đóng băng chuỗi | `gamification-and-progress-tracking.md` | FE | ENG-BE-02 | `WEB/features/settings`, `WEB/services/progress` | chờ |
| FEAT-07 | Các form còn lại dùng `useZodForm` | `form-management-and-zod-integration.md` | FE | FIX-FE-01 | `WEB/features/*/components` | chờ |
| FEAT-08 | Focus đúng khi mở và đóng hộp thoại | `modal-auto-focus-management.md` | FE | FEAT-01 | `frontend/packages/uikit`, `WEB/features` | chờ |
| FEAT-09 | Một nguồn chủ đề cho từ và thẻ | `vocabulary-topic-deduplication-and-enrichment.md` | BE | SEED-01, ENG-BE-01 | `CTX/vocabulary`, `backend/migrations` | chờ |
| FEAT-10 | Đối chiếu và chốt trạng thái tài liệu tính năng | `documents/features/` | BA | Các mục trên | `documents/features` | chờ |

BA viết đặc tả và hợp đồng riêng cho FEAT-02 đến FEAT-05 trước khi giao.

**FEAT-01**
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

Khung, chờ `research/lumen-seed-and-style.md` và đề xuất của UI.

| Mã | Việc | Vai | Phụ thuộc | Thư mục đụng tới | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| UI-01 | Đề xuất hướng giao diện và token | UI | Báo cáo | `docs/plans/lumen-complete` | khung |
| UI-02 | Áp dụng qua token và variant của uikit | FE | UI-01, FEAT-08 | `frontend/packages/uikit` | khung |
| UI-03 | Áp dụng trên từng trang | FE | UI-02, FEAT-03, FEAT-05 | `WEB/features` | khung |

- Khi đổi giao diện, thì không có thẻ lồng thẻ, viền thừa, hay lớp CSS ghi đè nút.
- Khi xem ở 375 px và 1440 px, chế độ sáng và tối, tiếng Anh và tiếng Việt, thì không tràn chữ và độ tương phản đạt WCAG AA.
- Khi bật giảm chuyển động, thì hiệu ứng trang trí dừng.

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
| DATA | Chuẩn bị SEED-01 | `BE/seed.ts`, `BE/seed/`, `BE/scripts/`, seeder NGSL |

BASE-02 làm ngay khi QA có Postgres local, trước khi DATA chạy seed. Nếu chỉ có một BE, chen BASE-02 lên trước FIX-BE-03.

Lưu ý khi chia việc:

- Chỉ BE tạo file trong `backend/migrations`. DATA cần đổi bảng thì gửi yêu cầu cho BE.
- `CTX/vocabulary` chỉ có một người sửa tại một thời điểm.
- `en.json` và `vi.json` chỉ FE sửa.

## Để lại sau

Không thuộc đợt này, lý do ở `D-01`: kiểm tra đầu vào, ngữ pháp, đọc hiểu, đề thi thử, trắc nghiệm riêng, nói và viết với AI, thanh toán, ứng dụng di động, trang quản trị.
