# Mốc ban đầu của Lumen

QA đo ngày 24/12/2026 trên Windows 11, Node 24, pnpm 9.4.0, Docker 29.5.2. Mọi kết quả chỉ đúng cho ba commit sau:

| Repo | Commit |
| --- | --- |
| root | `54168d1` |
| backend | `0cebe0b` |
| frontend | `e417bc4` |

Kết luận: app build và chạy được, nhưng có ba lỗi chặn. Lệnh seed hỏng, API trả 401 khi web và API cùng host `localhost`, và tìm từ luôn trả 500. Các lỗi này đã báo BA; BUG-01 có bản sửa ở backend `428856b`, kết quả kiểm lại ghi ở báo cáo riêng, không nằm trong mốc này.

## Môi trường

| Thành phần | Địa chỉ | Ghi chú |
| --- | --- | --- |
| Postgres 15 | `127.0.0.1:55432`, user `lumen` | container `lumen_complete_postgres` |
| Redis 7 | `127.0.0.1:56379` | container `lumen_complete_redis`; DB QA dùng số 1 |
| Web bản mốc | `http://localhost:13000` | bản clone QA |
| API bản mốc | `http://127.0.0.1:18080` | bản clone QA, Swagger ở `/api/docs` |
| App của đội | web 3000, API 8080 | dành cho dev |

| Database | Dùng cho |
| --- | --- |
| `lumen_complete` | dev của đội; còn dữ liệu dở của lần seed hỏng |
| `lumen_qa` | bản mốc của QA, UI đang dùng để chụp ảnh |
| `lumen_data` | DATA dùng riêng |

App bản mốc chạy từ `C:/Users/Tran Hoang Quan/orca/lumen-qa`, tách khỏi worktree của đội. File `.env` đã được git bỏ qua, chỉ trỏ tới Postgres và Redis local. Khóa của dịch vụ ngoài là giá trị giả.

Web bản mốc gọi API qua `127.0.0.1` thay vì `localhost` để tránh QA-B02. Không có cách tránh này thì không kiểm được các màn cần đăng nhập.

## Khởi động lại

1. Bật database: `docker start lumen_complete_postgres lumen_complete_redis`
2. Bật API: vào `C:/Users/Tran Hoang Quan/orca/lumen-qa/backend`, chạy `node dist/main`.
3. Bật web: vào `C:/Users/Tran Hoang Quan/orca/lumen-qa/frontend`, chạy `pnpm --filter web dev -p 13000`.
4. Kiểm: mở `http://127.0.0.1:18080/api/docs` và `http://localhost:13000/en/login`.

Mỗi lệnh ở bước 2 và 3 giữ một cửa sổ terminal riêng. Lần mở đầu tiên của mỗi trang mất khoảng 7–14 giây để biên dịch. Tài khoản test ghi ở `lumen-qa-tools/ACCOUNTS.md`, ngoài git.

Dựng từ đầu:

1. Backend: `pnpm install --frozen-lockfile`, tạo `.env` từ `.env.example`, rồi `pnpm build`.
2. Frontend: đặt `npm_config_virtual_store_dir_max_length=40` nếu đường dẫn dài, rồi `pnpm install --frozen-lockfile`.
3. Chạy `pnpm build` trong `frontend/packages/shared-api` trước khi typecheck, test hoặc chạy web.
4. Tạo `frontend/apps/web/.env.local` từ `apps/web/.env.example`.

## Kết quả từng lệnh

| Lệnh | Kết quả | Chi tiết |
| --- | --- | --- |
| BE `pnpm install --frozen-lockfile` | Đạt | 27 giây |
| FE `pnpm install --frozen-lockfile` | Đạt | 44 giây |
| BE `format:check` | Lỗi | 321 file, gần như toàn bộ do git đổi sang CRLF. Bỏ qua kiểu xuống dòng thì còn 1 file: `seed-word-relations.ts` |
| FE `format:check` | Lỗi | 515 file, cùng lý do. Còn 5 file lỗi thật: `topic-detail-page.tsx`, `page-title.tsx`, `use-session-storage.spec.ts`, `use-continuous-retry.ts`, `card.tsx` |
| BE eslint, không `--fix` | Lỗi | 1 lỗi `prefer-const` ở `learning-profile.aggregate.ts:124` |
| FE lint | Đạt | |
| BE `tsc` | Đạt | |
| FE `tsc` ngay sau khi cài | Lỗi | 68 lỗi vì `@lumen/shared-api` chưa build |
| FE `tsc` sau khi build shared-api | Đạt | |
| BE `pnpm test` | Đạt | 17 bộ, 67 test |
| FE `pnpm test` | Đạt | 43 file, 168 test; đo sau khi build shared-api |
| BE `pnpm build` | Đạt | |
| FE `pnpm build` trong worktree | Lỗi | không tìm thấy `@radix-ui/react-dismissable-layer`; đường dẫn thật dài 257–272 ký tự |
| FE `pnpm build` sau khi rút ngắn đường dẫn | Đạt | có cảnh báo chưa đặt `metadataBase` |
| BE `test:e2e` | Lỗi | jest không đọc được `uuid@14` dạng ESM; file test là mẫu mặc định của Nest |
| `pnpm seed` | Lỗi | mã thoát 1, SQL 22P02. Chỉ chạy một lần, trên `lumen_complete` |
| `pnpm seed:ngsl` | Lỗi | cùng lỗi SQL, tiến trình treo và phải dừng tay |
| `seed:relations` | Chưa chạy | bị cấm chạy sau khi thấy seed xóa dữ liệu |
| Migration `0001`, `0002` | Chưa chạy | bảng của bản mốc do `synchronize` tạo, 19 bảng |

## Số liệu dữ liệu

Seed hỏng giữa chừng nên không đo được số từ và tỉ lệ thiếu trường.

| Bảng trong `lumen_complete` sau seed | Số dòng |
| --- | --- |
| Từ, bộ từ, chủ đề, thẻ, hồ sơ học | 0 |
| Người dùng | 11 |
| Huy hiệu | 8 |
| Bài nghe / đoạn lời | 12 / 48 |

`lumen_qa` chỉ có dữ liệu nhỏ QA chèn bằng SQL: 1 bộ hệ thống, 2 chủ đề, 12 từ. Không dùng số này để đánh giá nội dung.

Đọc code seeder còn thấy: nghĩa được ghi bằng chính từ đó, từ loại luôn là "n.", file `toeic-600.json` không có trong repo và danh sách từ tải từ trang ngoài lúc chạy.

## Lỗi chặn

| Mã | Lỗi | Cách tái hiện và bằng chứng | Vai |
| --- | --- | --- | --- |
| QA-B01 | Seed hỏng sau khi đã xóa người dùng và tiến độ | Chạy `pnpm seed`: bước 2 của `ngsl-seeder.service.ts` so `fc.topic = ''` trên cột jsonb, lỗi 22P02. `seed:ngsl` còn treo | DATA |
| QA-B02 (BUG-01) | API trả 401 khi web và API cùng host `localhost` | Gọi `/api/iam/me` với Bearer đúng: 200. Thêm cookie `jwta=true`: 401. Trên web: 27 lần 401 và 5 lần làm mới phiên trong 9 giây; tổng quan hiện toàn số 0, không báo lỗi | BE |
| QA-B03 | Tìm từ luôn trả 500 | `GET /api/vocabulary/words?search=app` trên DB do `synchronize` tạo: thiếu extension `pg_trgm`. Ô tìm kiếm nhanh hỏng theo | BE |

## Lỗi nặng

| Mã | Lỗi | Cách tái hiện và bằng chứng | Vai |
| --- | --- | --- | --- |
| QA-H01 | Không lưu được hồ sơ | Cài đặt → sửa tên → Lưu: `POST /api/iam/profile` trả 404, toast hiện "Cannot POST /api/iam/profile". `PUT` thì chạy | FE |
| QA-H02 | Đặt lại từ không về 0 | Gửi đúng payload của web: cấp 5 thành 4. Thêm cờ đặt lại thì về 0 | FE |
| QA-H03 | Ghi được vào bộ từ riêng của người khác | A thêm thẻ vào bộ riêng của B: 201 | BE |
| QA-H04 | Người dùng thường sửa được từ dùng chung | Tài khoản USER tạo, sửa, xóa từ: 201, 200, 200 | BE |
| QA-H05 | Lộ nội dung bộ từ riêng | A đọc danh sách từ của bộ thuộc B: 200. `/due?includeNew=true` trả cả bộ của B. A ôn được thẻ của B: 201 | BE |
| QA-H06 | Tạo từ làm mất nghĩa và ví dụ | `POST /api/vocabulary/words` có nghĩa, ví dụ: trả 201 nhưng DB không có dòng nào; trường phát âm US, UK cũng bị bỏ | BE |
| QA-H07 | Không dùng được trên điện thoại | Rộng 375 px: thanh bên mở sẵn, nội dung còn 95 px, ở mọi màn đã xem. Thu thanh bên lại, khung `main-layout` vẫn bị cắt 125 px | FE, UI |
| QA-H08 | Mất XP khi nộp nhiều thẻ | Nộp 8 thẻ đúng một lượt: có 8 hoạt động nhưng hồ sơ chỉ tăng 5 XP | BE |
| QA-H09 | Từ học dở không quay lại | Từ mới học tới bước 1, hoặc từ vừa đặt lại, không còn trong hàng đợi học | BE |
| QA-H10 | Bản đồ hoạt động lệch một ngày | Học ngày 24/12, máy chủ ở múi giờ +07: API trả ngày 23/12 | BE |
| QA-H11 | Dữ liệu sai trả 500 thay vì 400 | id không phải UUID, `sortBy` lạ, thẻ trùng trong một lượt nộp, body nghe chép trống. Bốn yêu cầu tạo cùng một thẻ: 1 lần 201, 3 lần 500 | BE |
| QA-H12 | Web gọi API không tồn tại | `folders/:id/flashcards` và `flashcards/due` trả 404 | FE |
| QA-H13 | Nộp kết quả thiếu `isCorrect` vẫn được nhận | `review-batch` trả 201 | BE |

## Lỗi nhẹ

| Mã | Lỗi | Vai |
| --- | --- | --- |
| QA-L01 | `created_by`, `updated_by` luôn trống; `/iam/me` không trả số điện thoại; gửi avatar trống trả 400 | BE |
| QA-L02 | Nhận họ tên trống hoặc 5000 ký tự, tên bộ từ trống hoặc 3000 ký tự, `limit=100000` | BE |
| QA-L03 | A xóa bộ của B trả 403; hợp đồng API ghi 404 | BE |
| QA-L04 | Từ trả lời đúng một lần vẫn nằm trong "Hay sai" với tỉ lệ lỗi 95–96%, vì tỉ lệ được tính từ độ thuộc | BE |
| QA-L05 | Người dùng thường gọi tới được `POST /notifications/debug` | BE |
| QA-L06 | Gửi email lỗi nhưng API vẫn trả 201 và báo đã gửi mã; thiếu 4 mẫu email | BE |
| QA-L07 | Mã OTP sinh bằng `Math.random`; chỉ giới hạn theo IP, không giới hạn số lần thử. Phần sinh mã là đọc code | BE |
| QA-L08 | Tài khoản chưa học gì vẫn hiện "Practice completed today" | FE |
| QA-L09 | Chủ đề không tồn tại hiện trang trống, không báo không tìm thấy | FE |
| QA-L10 | Tiêu đề tab và lỗi tên bộ từ luôn là tiếng Anh | FE |
| QA-L11 | Nút chuông, nút đóng không có tên cho trình đọc màn hình; thẻ bộ từ và chủ đề bấm được nhưng không phải nút hay liên kết | FE |
| QA-L12 | Console ghi "API Error: [object Object]", không có nội dung lỗi | FE |
| QA-L13 | Ảnh bìa và avatar tải từ dicebear.com | FE, UI |
| QA-L14 | `callbackUrl` được chuyển tiếp không kiểm tra; mới đọc code, chưa thử | FE |

## README và tài liệu sai

- Không có lệnh `db:up`.
- README ghi API ở cổng 3000, `.env.example` là 8080; cổng 3000 trùng với web.
- Swagger ở `/api/docs`, không phải `/docs`.
- Thiếu bước build `shared-api` và bước tạo file môi trường cho web.
- Tài liệu còn nói token nằm trong cookie, dùng `ts-fsrs`, có thanh toán và CI ở repo gốc; code không như vậy.

## Các luồng đã đi qua trên trình duyệt

| Luồng | Kết quả |
| --- | --- |
| Chọn ngôn ngữ, đăng nhập bằng OTP, email sai, mã sai | Đạt |
| Tổng quan, từ vựng, bộ từ, chủ đề, chi tiết từ | Mở được, có dữ liệu |
| Flashcard: lật, chấm, Escape, lưu và thoát | Đạt, `review-batch` 201 |
| Học từ mới | Mở và lật được; chưa đi hết một phiên |
| Tạo bộ từ, bấm lưu hai lần liên tiếp | Đạt, chỉ tạo một bộ |
| Sửa hồ sơ | Lỗi QA-H01 |
| Tìm nhanh | Mở được, tìm từ lỗi QA-B03 |
| Bộ từ không tồn tại, trang không tồn tại | Hiện trang không tìm thấy |
| Giao diện vi/en, sáng/tối, rộng/hẹp | 64 ảnh; màn rộng không tràn, màn hẹp lỗi QA-H07 |

Trình duyệt dùng để kiểm có tiện ích Dark Reader. Tiện ích này làm giao diện sáng thành tối và sinh lỗi hydration trong console; hai hiện tượng đó không tính là lỗi app. Ai chụp ảnh bằng trình duyệt này cần khóa Dark Reader trên trang trước.

## Thử phá tự do

- Đầu vào: chuỗi rỗng, chuỗi rất dài, emoji, tiếng Việt, UUID sai, `sortBy` chứa SQL, `limit` rất lớn.
- Quyền: tài khoản A đọc, sửa, xóa, ôn dữ liệu của B; USER gọi API của quản trị.
- Lặp và đồng thời: bốn yêu cầu tạo cùng thẻ, thẻ trùng trong một lượt, bấm lưu hai lần.
- OTP: sáu lần sai liên tiếp trả 401, sau đó 429.

Lỗi tìm được đã ghi ở các bảng trên.

## Chưa kiểm

- Gửi email thật, đăng nhập Google, R2, Cloudinary: chưa kiểm với dịch vụ thật.
- Mất mạng khi đang học, token hết hạn, mở hai tab: kịch bản chạy chưa ra kết luận.
- Đổi ngôn ngữ và giao diện ngay trong Cài đặt, hộp thoại mục tiêu ngày, xóa bộ từ trên web, nội dung thông báo.
- Hai nghi vấn mục 9 chưa có bằng chứng trên trình duyệt: thao tác xóa bộ từ hiện kết quả trước khi máy chủ trả lời, và số lần web gọi lại khi gặp lỗi 4xx.
- Âm thanh phát âm: yêu cầu tới dictionaryapi.dev lỗi trên trình duyệt kiểm, chưa rõ do mạng hay do nguồn.
- Bản mốc chạy web ở chế độ dev, chưa kiểm bản production.
