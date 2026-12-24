# Đặc tả: sửa các chỗ frontend và backend lệch nhau

Nhóm việc: `FIX-BE-01..04`, `FIX-FE-01..04` trong `backlog.md`. Hợp đồng API: `api-contract.md`.
Mốc code đã đọc: root `54168d1`, backend `0cebe0b`, frontend `e417bc4`.

Viết tắt đường dẫn:

- `WEB/` = `frontend/apps/web/src/`
- `API/` = `frontend/packages/shared-api/src/`
- `BE/` = `backend/src/`
- `CTX/` = `backend/src/contexts/`

## Mục tiêu

Mọi thao tác đã có trên giao diện phải lưu đúng ở backend và hiện đúng ngay sau khi lưu. Người dùng không đọc hay sửa được dữ liệu riêng của người khác.

## Phạm vi

- Cập nhật hồ sơ: họ tên, ảnh đại diện, số điện thoại.
- Đặt một từ về trạng thái chưa học.
- Xóa thư mục và làm mới dữ liệu sau khi xóa.
- Quy tắc thử lại khi gọi API lỗi.
- Làm mới danh sách từ cần ôn sau khi ôn.
- Quyền thêm thẻ vào thư mục, đọc thư mục riêng, sửa kho từ chung.
- Ghi `createdBy`, `updatedBy`.
- Bỏ các đường dẫn trùng không có tác dụng.

## Ngoài phạm vi

- Công thức SRS và danh sách từ đang học dở: `ENG-BE-01`.
- Mất XP khi gửi nhiều kết quả ôn: `ENG-BE-02`.
- Màn hình sửa thư mục, gỡ từ khỏi thư mục: `FEAT-01`.
- Trang quản trị kho từ. Đợt này chỉ khóa quyền ở API.
- Đổi giao diện. Dùng component và variant đang có.

## Vai người dùng và quyền

| Việc | Khách | Người dùng (`USER`) | Quản trị (`ADMIN`) |
| --- | --- | --- | --- |
| Xem kho từ chung | Có | Có | Có |
| Thêm, sửa, xóa từ trong kho chung | Không (401) | Không (403) | Có |
| Xem thư mục hệ thống | Không (401) | Có | Có |
| Xem thư mục riêng | Không (401) | Chỉ của mình; của người khác trả 404 | Như người dùng |
| Thêm thẻ vào thư mục | Không (401) | Chỉ thư mục mình tạo; thư mục hệ thống trả 403 | Như người dùng |
| Ôn thẻ | Không (401) | Thẻ trong thư mục hệ thống hoặc thư mục của mình | Như người dùng |
| Sửa hồ sơ | Không (401) | Chỉ của mình | Chỉ của mình |

"Thư mục hệ thống" là thư mục có `isSystem = true` hoặc có `category`, giống điều kiện đang dùng trong `findFolderByIdAndUserId`. Định nghĩa này đúng với mọi người, kể cả tài khoản đã tạo thư mục. Mọi API trong bảng dùng chung một định nghĩa này.

## Hiện trạng

Cả 7 lỗi nghi ngờ ở mục 9 của hồ sơ dự án đều đúng.

| # | Lỗi | Bằng chứng | Hậu quả |
| --- | --- | --- | --- |
| 1 | Cập nhật hồ sơ sai phương thức | `WEB/services/auth/auth.service.ts` hàm `updateProfile` gọi `_post`; `CTX/iam/presentation/http/iam.controller.ts:200` là `@Put('profile')` | Lưu hồ sơ luôn trả 404 |
| 1b | Ảnh đại diện trống bị từ chối | `WEB/features/settings/components/profile-card.tsx` gửi `avatarUrl: ''`; `CTX/iam/application/dtos/update-profile.dto.ts` có `@IsUrl`. Đã chạy class-validator: `''` lỗi, `null` hợp lệ | Sửa phương thức xong vẫn lỗi 400 với người chưa có ảnh |
| 1c | Số điện thoại không được trả về | `CTX/iam/application/responses/user.response.dto.ts` thiếu `phone`; FE đọc ở `WEB/services/auth/auth.mappers.ts:13,25` | Số đã lưu không bao giờ hiện lại |
| 2 | Không gửi cờ đặt lại | `WEB/services/study/study.service.ts` không đưa `isResetToUnlearned` vào body; nơi gọi `WEB/features/vocabulary/components/folder-detail/word-detail-sheet.tsx:151` | "Đặt về chưa học" bị tính là trả lời sai |
| 3 | Đọc sai kiểu bộ nhớ đệm | `WEB/features/vocabulary/hooks/use-vocabulary.ts:36-43` coi dữ liệu là `Folder[]`, trong khi dòng 107-114 lưu `BaseResponse<Folder[]>` | Thư mục không biến mất ngay khi xóa |
| 4 | Không thấy mã HTTP khi quyết định thử lại | `WEB/shared/components/providers/query-provider.tsx:15-21` đọc `error.response.status`; `API/types.ts:44-54` không có trường này | Lỗi 4xx vẫn bị gọi lại |
| 5a | Thêm thẻ không kiểm tra chủ thư mục | `CTX/vocabulary/application/commands/create-flashcard.handler.ts:28-53`; controller không truyền `userId` | Ai đăng nhập cũng thêm được thẻ vào thư mục người khác |
| 5b | Sửa kho từ không kiểm tra vai trò | `CTX/vocabulary/presentation/http/vocabulary.controller.ts:74,112,133`; `RolesGuard` có sẵn nhưng chưa dùng | Người dùng thường xóa được từ của cả hệ thống |
| 6 | `createdBy`, `updatedBy` luôn trống | `BE/shared/infrastructure/database/request-context.middleware.ts:12-17` đọc `req.user` trước khi guard chạy | Không biết ai tạo, ai sửa |
| 7 | Hai `@Get` chồng nhau | `vocabulary.controller.ts:211-212` và `329-330`. Đã chạy thử với Nest: chỉ đường dẫn phía trên có hiệu lực | `folders/:id/flashcards` và `flashcards/due` không tồn tại |

Lỗi cùng luồng, phát hiện thêm khi kiểm tra:

| # | Lỗi | Bằng chứng | Hậu quả |
| --- | --- | --- | --- |
| 8 | Khóa làm mới không khớp | `WEB/services/study/study.keys.ts` tạo khóa có `undefined` ở cuối. Đã chạy với TanStack Query: không khớp khóa có `{limit:100}` | Trang từ cần ôn giữ dữ liệu cũ tới 5 phút |
| 9 | Hiện trước kết quả ôn bị sai | `WEB/features/study/hooks/use-study.ts:22-73` đặt "đã biết" thành cấp 6 (đúng là 5), "nhớ tạm" thành cấp 3 (đúng là 2); đọc sai kiểu; không trả lại khi lỗi | Cấp độ nhảy sai rồi đổi lại |
| 10 | Gửi mã từ thay cho mã thẻ | `word-detail-sheet.tsx` dùng `flashcardId ?? id` với từ mở qua từ đồng nghĩa; `wordMapper` trong `WEB/services/vocabulary/vocabulary.mappers.ts` cũng gán `flashcardId` bằng `id` | Bấm "đã biết" trả 404 |
| 11 | Lộ thư mục riêng | `CTX/vocabulary/infrastructure/repositories/vocabulary-query.repository.ts`: `findFolderTopics`, `findAllTopics`, `findFlashcardsByFolderAndTopic`, `findDueWords` không lọc chủ sở hữu | Đọc được từ và tên thư mục riêng của người khác |

## Yêu cầu

### Hồ sơ (FIX-BE-01, FIX-FE-01)

- AC-01: Khi người dùng đổi họ tên và bấm Lưu, thì yêu cầu là `PUT /api/iam/profile`, có thông báo thành công, tên mới hiện ngay ở trang Cài đặt và menu tài khoản, và vẫn còn sau khi tải lại trang.
- AC-02: Khi người dùng chưa có ảnh đại diện và chỉ đổi họ tên, thì lưu thành công.
- AC-03: Khi người dùng xóa trống ô ảnh đại diện rồi lưu, thì ảnh cũ bị gỡ và hiện ảnh thay thế.
- AC-04: Khi địa chỉ ảnh không phải URL `http` hoặc `https`, thì lỗi hiện ngay dưới ô nhập và không gọi API.
- AC-05: Khi người dùng lưu số điện thoại hợp lệ, thì số đó hiện lại sau khi tải lại trang. Khi xóa trống rồi lưu, thì số bị gỡ.
- AC-06: Khi họ tên trống, chỉ có khoảng trắng hoặc dài quá 100 ký tự, thì form báo lỗi dưới ô nhập; gọi thẳng API trả 400 `VALIDATION_ERROR`.
- AC-07: Khi API lỗi lúc lưu, thì form vẫn mở, giữ nguyên nội dung đã nhập và chỉ có một thông báo lỗi.

### Đặt lại và ôn từ (FIX-FE-02)

- AC-08: Khi bấm "Đặt về chưa học", thì body có `isResetToUnlearned: true`, và sau khi tải lại trang từ đó ở cấp 0, bước 0, 0%.
- AC-09: Khi gửi nhiều kết quả một lần và có thẻ mang cờ đặt lại, thì cờ đó cũng có trong body.
- AC-10: Khi bấm "Đã biết", thì giao diện hiện cấp 5 ngay. Khi bấm "Nhớ tạm", thì hiện cấp 2. Tải lại trang vẫn ra đúng cấp đó.
- AC-11: Khi API ôn từ lỗi, thì cấp độ trên giao diện trở về giá trị trước khi bấm.
- AC-12: Khi ôn xong rồi mở trang từ cần ôn, thì danh sách được tải lại và không còn từ vừa ôn đúng.
- AC-13: Khi mở một từ qua từ đồng nghĩa hoặc trái nghĩa mà không có mã thẻ, thì các nút đánh dấu học không hiện và không có yêu cầu ôn nào được gửi.

### Xóa thư mục (FIX-FE-03)

- AC-14: Khi xác nhận xóa thư mục của mình, thì thư mục biến mất khỏi danh sách trước khi API trả lời.
- AC-15: Khi API xóa lỗi, thì thư mục hiện lại đúng vị trí, chỉ có một thông báo lỗi và console không có lỗi `unhandled rejection`.
- AC-16: Khi xóa thành công, thì số liệu tổng quan và danh sách từ cần ôn được tải lại, không còn tính từ của thư mục đã xóa.

### Thử lại khi lỗi (FIX-FE-04)

- AC-17: Khi truy vấn đọc trả mã 400–499, thì trình duyệt chỉ gửi đúng một yêu cầu, trừ luồng làm mới phiên khi gặp 401.
- AC-18: Khi truy vấn đọc trả 5xx hoặc mất mạng, thì số lần thử lại giữ như cấu hình hiện tại rồi mới báo lỗi.
- AC-19: Khi dùng tùy chọn tắt thông báo lỗi, thì quy tắc AC-17 và AC-18 vẫn đúng.

### Quyền (FIX-BE-02, FIX-BE-03)

- AC-20: Khi người dùng A thêm thẻ vào thư mục của B, thì trả 404 `VOCAB_FOLDER_NOT_FOUND` và không có thẻ mới.
- AC-21: Khi người dùng thêm thẻ vào thư mục hệ thống, thì trả 403 `VOCAB_NOT_FOLDER_OWNER`.
- AC-22: Khi `USER` gọi API thêm, sửa hoặc xóa từ, thì trả 403 `FORBIDDEN` và dữ liệu không đổi. Khi `ADMIN` gọi, thì thành công.
- AC-23: Khi A đọc chi tiết, chủ đề hoặc danh sách từ của thư mục riêng của B, thì trả 404 `VOCAB_FOLDER_NOT_FOUND`.
- AC-24: Khi A tìm chủ đề hoặc lấy từ cần ôn (có hoặc không có `includeNew`), thì kết quả không có thẻ, chủ đề hay tên thư mục riêng của B.
- AC-25: Khi A ôn một thẻ nằm trong thư mục riêng của B, thì trả 404 `VOCAB_FLASHCARD_NOT_FOUND`. Với lô, chỉ cần một thẻ như vậy thì cả lô không được ghi.

### Dấu vết và đường dẫn (FIX-BE-04)

- AC-26: Khi người dùng đã đăng nhập tạo một thư mục, thì `createdBy` và `updatedBy` bằng mã người đó. Khi sửa, thì `updatedBy` là mã người sửa.
- AC-27: Khi hai người gửi yêu cầu cùng lúc, thì mỗi bản ghi mang đúng mã của người gửi.
- AC-28: Khi thao tác chạy ngoài một yêu cầu HTTP (ví dụ seed), thì vẫn lưu được và hai cột để trống.
- AC-29: Khi mở Swagger, thì chỉ thấy `folders/{id}/words` và `due`; code FE không còn `VOCABULARY_FOLDER_FLASHCARDS`.

### Bổ sung sau câu hỏi của BE

- AC-30 (FIX-BE-02, FIX-BE-03): Khi gọi API vocabulary với mã không phải uuid, thì trả 400 `VALIDATION_ERROR` và server không ghi lỗi hệ thống. Khi mở trang thư mục bằng mã như vậy, thì thấy trang không tìm thấy.
- AC-31 (FIX-BE-03): Khi một phần tử trong lô ôn thiếu `isCorrect`, thì trả 400 và không thẻ nào được ghi.
- AC-32 (FIX-BE-02): Khi tài khoản đã tạo thư mục hệ thống sửa, xóa, thêm hoặc gỡ thẻ ở thư mục đó, thì trả 403. Danh sách và chi tiết trả `isSystem: true` cho tài khoản này.
- AC-33 (FIX-BE-03): Khi người dùng có tiến độ ở thẻ thuộc thư mục riêng của người khác, thì `/overview` không đếm và không liệt kê thẻ đó; số từ cần ôn bằng số thẻ `/due` trả về khi lấy hết các trang.
- AC-34 (FIX-BE-02): Khi `ADMIN` thêm từ thiếu phiên âm hoặc âm thanh, thì từ được lưu với `null` và server không gọi mạng ra ngoài.
- AC-35 (FIX-BE-02): Khi `ADMIN` thêm hoặc sửa từ có `phoneticUs`, `phoneticUk`, `audioUsUrl`, `audioUkUrl`, thì đọc lại thấy đủ bốn giá trị.
- AC-36 (FIX-BE-01): Khi lưu hồ sơ rồi gọi `GET /api/iam/me` ngay, thì nhận giá trị mới, không phải bản trong cache.
- AC-37 (FIX-BE-02): Khi hai yêu cầu thêm cùng một từ vào một thư mục đến cùng lúc, thì chỉ có một thẻ và yêu cầu còn lại trả 400 `VOCAB_FLASHCARD_ALREADY_EXISTS`.

### BUG-01: cookie `jwta` làm hỏng đăng nhập

Nguyên nhân: FE đặt cookie cờ `jwta=true` để `proxy.ts` biết đã đăng nhập. Khi web và API cùng host, trình duyệt gửi cookie này tới API, và `jwt.strategy.ts` đọc nó trước header Bearer. Backend hiện không ghi cookie `jwta` hay `jwtr` ở đâu, nên bỏ đọc cả hai không làm ai mất đăng nhập.

- AC-75: Khi gửi Bearer hợp lệ kèm cookie `jwta=true` hoặc giá trị bất kỳ, thì API trả 200 với đúng người trong Bearer.
- AC-76: Khi chỉ có cookie `jwta`, kể cả chứa JWT hợp lệ, hoặc Bearer sai kèm cookie đó, thì trả 401.
- AC-77: Khi gọi làm mới phiên hoặc đăng xuất, thì mã làm mới chỉ lấy từ body hoặc header `x-refresh-token`; chỉ có cookie `jwtr` thì được coi như không gửi mã.
- AC-78: Khi chạy web và API cùng host `localhost`, đăng nhập rồi mở tổng quan và tải lại trang, thì các API trả 200 và có dữ liệu. Khi token hết hạn, thì phiên được làm mới và không bị đẩy về đăng nhập.
- AC-79: Khi chạy `pnpm test`, thì có test giữ lại cho AC-75, AC-76 và AC-77, đi qua guard thật với cookie plugin và không cần DB. Test phải đỏ khi trả lại code cũ.

### BUG-02: `--baseline` bỏ sót `pg_trgm`

Nguyên nhân: `--baseline` chỉ ghi nhận `0000` đã chạy, nên các extension mà file đó tạo không được cài trên DB cũ.

- AC-80: Khi chạy `pnpm db:migrate --baseline` trên DB cũ thiếu `pg_trgm`, thì lệnh cài các extension mà `0000` cần, dữ liệu giữ nguyên và tìm từ gần đúng có kết quả.
- AC-81: Khi tài khoản DB không có quyền cài extension, thì lệnh dừng với mã khác 0, nêu extension còn thiếu và không ghi nhận file nào đã chạy.

### BUG-03: thêm từ làm mất nghĩa và ví dụ

- AC-82: Khi `ADMIN` thêm từ, hoặc sửa từ có gửi `definitions`, thì đọc lại thấy đủ nghĩa và ví dụ đúng thứ tự. Lỗi giữa chừng thì từ, nghĩa và ví dụ đều không đổi.

### BUG-04: học từ trang chủ đề kết thúc ngay

Nguyên nhân, đọc từ code frontend `3fd9de2` và backend `d19f5c4`:

- `resolveStudyPool` lọc lại thẻ theo tên chủ đề tiếng Anh, nhưng trang chủ đề truyền mã chủ đề lấy từ địa chỉ. Hai giá trị không bao giờ khớp.
- Với "Học từ mới" và "Luyện tập", `/due` không trả chủ đề, nên sửa mapper ở FE không đủ. "Thẻ ghi nhớ" có tên chủ đề nhưng vẫn bị lọc hết vì so với mã.
- Khi không còn thẻ nào sau khi lọc, màn hình học rơi vào nhánh "hoàn thành".
- Trang chỉ lấy 500 thẻ đầu của cả thư mục rồi mới lọc, nên ở thư mục lớn, chủ đề phía sau có thể thiếu từ.

Hướng sửa (`D-67`): backend lọc chủ đề, FE không lọc lại.

- AC-117 (BE): Khi gọi `/due` với `folderId` và `topic` là mã hoặc tên tiếng Anh, tiếng Việt, thì chỉ trả thẻ của chủ đề đó, kể cả khi thư mục có hơn 500 thẻ cần học đứng trước. Không gửi `topic` thì kết quả như cũ.
- AC-118 (FE): Khi mở chủ đề từ lưới thư mục hoặc từ tìm kiếm nhanh, rồi bấm "Học từ mới", "Luyện tập" hoặc "Thẻ ghi nhớ", thì phiên học mở với đúng từ của chủ đề đó.
- AC-119 (FE): Khi không có từ nào để học, thì không mở phiên học và không hiện "Đã hoàn thành phiên học"; có thông báo đúng lý do. Thông báo không nói "chuyển sang Luyện tập" nếu app không chuyển.
- AC-120 (FE): Khi học từ trang thư mục, danh sách thư mục hoặc danh sách từ cần ôn, thì vẫn chạy như trước.
- AC-121: Khi chạy test, thì có test bắt được lỗi cũ: BE cho AC-117, FE cho AC-118 với mã chủ đề dạng uuid và cho AC-119.

### BUG-05: "Hay sai" không dựa trên số lần sai

Nguyên nhân: tỉ lệ lỗi được tính là 100 trừ độ thuộc, vì hệ thống chưa lưu số lần sai. Từ mới học đúng một lần nên bị coi là sai 95%.

- AC-122 (BE): Khi một từ chưa từng bị trả lời sai, thì không nằm trong "Hay sai". Dữ liệu trước bản sửa không có số lần sai nên danh sách bắt đầu trống.
- AC-123 (BE): Khi trả lời một từ 4 lần, trong đó sai 1 lần, thì `errorRate` là 25. Danh sách xếp theo tỉ lệ giảm dần, rồi số lần sai giảm dần, tối đa 3 từ. "Đã biết" và "Nhớ tạm" tính là đúng; đặt lại từ thì hai số đếm về 0.
- AC-124 (FE): Khi chưa có từ nào hay sai, thì không hiện thẻ "Hay sai" hoặc hiện trạng thái rỗng; FE không tự tính tỉ lệ từ độ thuộc.

### BUG-06: gửi email mã đăng nhập lỗi vẫn báo thành công

Nguyên nhân: `iam-email.service.ts` gửi ngầm rồi trả về ngay, lỗi chỉ nằm trong log.

- AC-125: Khi dịch vụ email báo lỗi hoặc không trả lời trong 10 giây, thì API trả 503 `AUTH_EMAIL_SEND_FAILED`, mã vừa tạo bị hủy; trang đăng nhập ở nguyên bước nhập email, có đúng một thông báo lỗi và không báo đã gửi mã.
- AC-126: Khi `NODE_ENV=development` và không đặt `RESEND_API_KEY`, thì API trả 201 và mã được ghi ra log của server local để đăng nhập. Ở mọi môi trường khác, thiếu key thì app không khởi động và mã không bao giờ được ghi ra log.
- AC-127: Khi khởi động app, thì không có cảnh báo thiếu mẫu email; mẫu không nơi nào dùng bị bỏ khỏi cấu hình. Log gửi email không chứa địa chỉ email đầy đủ.

### BUG-07 đến BUG-12: các lỗi FE còn lại

- AC-128 (BUG-07): Khi tài khoản chưa học từ nào, thì trang từ vựng và tổng quan không nói đã luyện tập hay đã ôn xong hôm nay, mà mời bắt đầu học. Khi đã học và không còn từ đến hạn, thì nói không còn từ cần ôn.
- AC-129 (BUG-08): Khi mở chủ đề không có trong thư mục, thì hiện trang không tìm thấy với đường về thư mục. Khi API lỗi, thì hiện trạng thái lỗi và nút thử lại, không phải trang không tìm thấy.
- AC-130 (BUG-09): Khi mở trang ở tiếng Việt, thì tiêu đề tab và mô tả trang là tiếng Việt; đổi ngôn ngữ thì đổi theo. Metadata của trang không tồn tại trong app bị xóa.
- AC-131 (BUG-10): Khi dùng trình đọc màn hình, thì nút chuông đọc tên và số thông báo chưa đọc, nút đóng đọc tên theo ngôn ngữ đang chọn; không còn chữ "Close" cố định trong uikit.
- AC-132 (BUG-10): Khi chỉ dùng bàn phím, thì mở được thẻ thư mục và thẻ chủ đề bằng Enter. Thẻ dẫn tới trang khác là liên kết thật, không có nút lồng trong liên kết.
- AC-133 (BUG-11): Khi API lỗi, thì console chỉ có phương thức, đường dẫn không kèm tham số, mã HTTP, mã lỗi và thông báo. Không có nội dung gửi lên, nội dung trả về, token, email hay mã đăng nhập.
- AC-134 (BUG-12): Khi `callbackUrl` là địa chỉ ngoài, bắt đầu bằng `//`, có `\\` ở đầu, hoặc dạng `javascript:`, kể cả khi đã mã hóa, thì sau đăng nhập về tổng quan. Áp dụng cho cả mã email và Google.
- AC-135 (BUG-12): Khi mở `/vi/vocabulary/due` lúc chưa đăng nhập, thì đăng nhập xong về đúng trang đó, đúng một tiền tố ngôn ngữ và giữ tham số trên địa chỉ.

### BUG-13 đến BUG-15: lỗi backend từ đợt kiểm `d19f5c4`

- AC-136 (BUG-13): Khi `ADMIN` thêm hoặc sửa từ mà `term` trống, chỉ có khoảng trắng hoặc dài hơn 100 ký tự sau khi làm sạch, thì trả 400 `VALIDATION_ERROR` có lỗi ở ô `term` và không ghi gì.
- AC-137 (BUG-13): Khi đã có `qa zebra` mà thêm ` qa  zebra `, thì bị từ chối như trùng từ. Khi thêm ` new term `, thì lưu `new term`.
- AC-138 (BUG-13): Khi kiểm bộ dữ liệu của SEED-03, thì mọi `term` đạt cùng quy tắc.
- AC-139 (BUG-14): Khi bất kỳ chuỗi nào trong body, query hoặc đường dẫn có ký tự NUL (`\u0000`), thì mọi API trả 400 `VALIDATION_ERROR`, không trả 500. Sửa ở một nơi dùng chung, không sửa từng DTO.
- AC-140 (BUG-15): Khi thư mục bị xóa trong lúc đang thêm thẻ vào đó, thì yêu cầu thêm thẻ trả 404 `VOCAB_FOLDER_NOT_FOUND`, không còn thẻ mồ côi. Chỉ đổi đúng lỗi khóa ngoại của thư mục thành 404; lỗi DB khác vẫn là 500.

BUG-16 (ôn cùng lúc, gửi trùng): xem `spec-memory.md`.

### Sửa từ đã có nguồn (SEED-02)

- AC-83: Khi `ADMIN` đổi cấp CEFR, IPA hoặc âm thanh, thì nguồn cũ của đúng trường đó bị bỏ, nguồn của trường khác giữ nguyên; cấp mới có `cefrLevelEstimated` là `false`. Gửi lại đúng giá trị cũ thì nguồn và nhãn ước lượng không đổi.

## Trạng thái giao diện

| Nơi | Đang tải | Rỗng | Lỗi | Không có quyền |
| --- | --- | --- | --- | --- |
| Form hồ sơ | Nút Lưu khóa và hiện trạng thái chờ | Ô chưa có dữ liệu để trống, có nhãn gợi ý | Lỗi nhập hiện dưới ô; lỗi API do `CoreService` thông báo | 401 chuyển về đăng nhập |
| Chi tiết từ | Nút vừa bấm bị khóa đến khi có kết quả | Không có mã thẻ thì ẩn nút học | Trả lại cấp độ cũ | 404: thông báo, đóng bảng chi tiết |
| Hộp xác nhận xóa | Nút Xóa khóa | Không áp dụng | Hộp đóng, thư mục hiện lại | 403: thông báo, thư mục hiện lại |
| Danh sách thư mục | Skeleton hiện có | Trạng thái rỗng hiện có | Trạng thái lỗi hiện có, có nút thử lại | Không áp dụng |
| Trang thư mục | Skeleton hiện có | "Chưa có từ" hiện có | Trạng thái lỗi hiện có | 404: dùng trang không tìm thấy hiện có |

Không gọi `toast.error` trong feature vì `CoreService` đã thông báo. Chữ mới phải có ở cả `en.json` và `vi.json`.

## Hướng làm bắt buộc

- FE: hook trả dữ liệu đã bóc, service trả `BaseResponse`. Bộ nhớ đệm giữ nguyên `BaseResponse`; chỗ cập nhật trước phải đọc và ghi vào `data`.
- FE: thêm `status?: number` vào `ApiError` khi ném ở `API/base-api.service.ts:191`. Quy tắc thử lại chỉ đọc một hàm lấy mã HTTP dùng chung, không ép kiểu.
- FE: khóa `studyKeys.dueWords()` không được chứa `undefined` ở cuối.
- FE: form hồ sơ dùng `useZodForm`. Chỉ giữ một form hồ sơ trên trang Cài đặt, gồm cả số điện thoại.
- FE: `wordMapper` không tự gán mã từ làm mã thẻ. API danh sách từ trong thư mục trả `id` là mã thẻ, nên dùng mapper riêng cho dữ liệu đó.
- BE: kiểm tra quyền trong handler hoặc câu truy vấn, không đặt trong controller. Riêng vai trò dùng `@Roles(Role.ADMIN)` với `RolesGuard`.
- BE: gán `userId` vào request context sau khi `JwtAuthGuard` xác thực xong.
- Mỗi AC về logic có ít nhất một unit test đặt trong `__tests__/`. Các AC về quyền phải có trường hợp bị từ chối.

## Ảnh hưởng tính năng cũ

- Script seed ghi qua repository, không qua API, nên khóa quyền `ADMIN` không ảnh hưởng seed.
- Người dùng thường mất khả năng sửa từ chung qua API. Giao diện hiện không có chỗ nào dùng.
- Bộ tìm kiếm nhanh dùng API chủ đề: vẫn thấy chủ đề hệ thống và chủ đề trong thư mục của mình.
- Dữ liệu cũ có `createdBy` trống được giữ nguyên, không điền bù.
- Hai đường dẫn bị bỏ vốn không hoạt động, nên không ai bị ảnh hưởng.
- Nhóm này không cần đổi bảng.
- Số liệu tổng quan có thể giảm với người từng học thẻ trong thư mục riêng của người khác. Tiến độ cũ không bị xóa.

## Quyết định

Ngày 2026-12-24, BA chốt: `D-05` đến `D-13` và `D-38` đến `D-41` trong `decisions.md`.
