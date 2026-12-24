# Hợp đồng API: nhóm sửa lệch FE/BE

Đi kèm `spec.md`. Tiền tố chung: `/api`.

## Quy ước chung

- Phản hồi: `{ code, message, data, errors? }`. `errors` là danh sách lỗi theo ô nhập.
- Xác thực: `Authorization: Bearer <accessToken>`. Giữ cách trả token trong body như hiện nay.
- Chữ song ngữ (`I18nString`): `{ en: string, vi?: string }`.
- Thời gian: ISO 8601, UTC.
- Phân trang: `page` từ 1, mặc định 1; `limit` mặc định 20, **tối đa 500**. Vượt quá trả 400 `VALIDATION_ERROR`. FE hiện gọi cao nhất là 500.
- Mọi mã nhận qua đường dẫn, query hoặc body của API vocabulary (`:id`, `folderId`, `flashcardId`, `wordId`) phải là uuid. Sai dạng trả 400 `VALIDATION_ERROR`, không trả 500. `topic` nhận cả mã lẫn tên nên không áp dụng.
- Khi mở trang có mã sai dạng, FE hiện trang không tìm thấy, giống 404.
- FE không tự báo lỗi trong feature; `CoreService` hiện thông báo một lần.

Lỗi dùng chung cho mọi API cần đăng nhập:

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Body hoặc query sai | Lỗi dưới ô nhập nếu là form; nếu không thì thông báo |
| 401 | `UNAUTHORIZED` hoặc `HTTP_ERROR_401` | Thiếu token hoặc hết hạn | Làm mới phiên một lần; không được thì về đăng nhập |
| 500 | `INTERNAL_ERROR` | Lỗi ngoài dự kiến | Thông báo lỗi chung |

---

## GET /api/iam/me

**Quyền:** đã đăng nhập.

**Request:** không có tham số.

**Response 200**, `data` là `User`:

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `email` | string | |
| `role` | `ADMIN` hoặc `USER` | |
| `fullName` | string hoặc null | |
| `avatarUrl` | string hoặc null | |
| `phone` | string hoặc null | **Mới** |
| `createdAt` | datetime | |

Đối tượng `user` trong phản hồi đăng nhập có cùng các trường này.

**Lỗi:** lỗi dùng chung.

## PUT /api/iam/profile

**Quyền:** đã đăng nhập, chỉ sửa hồ sơ của mình.

**Request**

| Trường | Kiểu | Bắt buộc | Giới hạn |
| --- | --- | --- | --- |
| `fullName` | string | Không | Cắt khoảng trắng hai đầu, 1–100 ký tự; không nhận `null` |
| `avatarUrl` | string hoặc null | Không | URL `http`/`https`, tối đa 2048 ký tự |
| `phone` | string hoặc null | Không | Cắt khoảng trắng; chỉ gồm chữ số, có thể có `+` ở đầu; 8–15 chữ số |

- Không gửi trường: giữ nguyên.
- Gửi `null` cho `avatarUrl` hoặc `phone`: gỡ giá trị.
- FE đổi ô trống thành `null` trước khi gửi. Chuỗi rỗng trả 400.

**Response 200:** `data` là `User` đầy đủ sau khi lưu. FE phải khai mapper cho API này.

**Lỗi**

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Trường sai giới hạn | Lỗi dưới ô tương ứng, form vẫn mở |
| 404 | `AUTH_USER_NOT_FOUND` | Tài khoản không còn | Thông báo lỗi |

---

## POST /api/vocabulary/words/flashcards/review

**Quyền:** đã đăng nhập; thẻ thuộc thư mục hệ thống hoặc thư mục của mình.

**Request**

| Trường | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `flashcardId` | uuid | Có | Mã thẻ, không phải mã từ |
| `isCorrect` | boolean | Có | Bắt buộc cả khi gửi theo lô; thiếu thì 400 |
| `isFastTrackKnown` | boolean | Không | Lên cấp 5 |
| `isFastTrackTempMemory` | boolean | Không | Lên cấp 2 |
| `isResetToUnlearned` | boolean | Không | Về cấp 0 |

Thứ tự ưu tiên khi có nhiều cờ: đặt lại, đã biết, nhớ tạm, rồi `isCorrect`. Khi đặt lại, FE gửi `isCorrect: false` và `isResetToUnlearned: true`.

**Response 201:** không có dữ liệu. FE tải lại danh sách từ, thư mục, từ cần ôn, tổng quan và tiến độ.

**Lỗi**

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 404 | `VOCAB_FLASHCARD_NOT_FOUND` | Thẻ không có hoặc thuộc thư mục riêng của người khác | Thông báo, trả lại cấp độ cũ |

## POST /api/vocabulary/words/flashcards/review-batch

**Quyền:** như trên, áp dụng cho từng thẻ.

**Request:** `{ reviews: ReviewItem[] }`, từ 1 đến 500 phần tử. `ReviewItem` có các trường như API ôn một thẻ. Mỗi `flashcardId` chỉ xuất hiện một lần; trùng thì trả 400.

**Response 201:** không có dữ liệu. Ghi hết hoặc không ghi gì.

**Lỗi**

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Danh sách trống, quá 500, trùng thẻ hoặc thiếu `isCorrect` | Thông báo, giữ kết quả chưa gửi |
| 404 | `VOCAB_FLASHCARD_NOT_FOUND` | Có thẻ không tồn tại hoặc không được phép | Thông báo, giữ kết quả chưa gửi |

---

## GET /api/vocabulary/words/due

**Quyền:** đã đăng nhập. Chỉ trả thẻ thuộc thư mục hệ thống hoặc thư mục của mình.

**Request (query)**

| Trường | Kiểu | Bắt buộc | Giới hạn |
| --- | --- | --- | --- |
| `folderId` | uuid | Không | Thư mục hệ thống hoặc của mình |
| `includeNew` | boolean | Không | Mặc định `false` |
| `page`, `limit` | integer | Không | Theo quy ước chung |

**Response 200:** `data` là mảng `DueWord`, giữ nguyên các trường hiện có: `flashcardId`, `wordId`, `term`, `folderId`, `folderName`, `masteryScore`, `level`, `isWilted`, `learningStep`, `reviewCountAtCurrentLevel`, `intervalDays`, `nextReviewAt`, các trường phiên âm và âm thanh, `imageUrl`, `definitions`. API này trả mảng, không trả tổng số. Từ SEED-02, `definitions[]` có cả `examples[]`, cùng cấu trúc với API từ trong thư mục.

**Lỗi**

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 404 | `VOCAB_FOLDER_NOT_FOUND` | `folderId` không có hoặc là thư mục riêng của người khác | Trang không tìm thấy |

`GET /api/vocabulary/words/flashcards/due` bị bỏ khỏi code; đường dẫn này chưa từng hoạt động.

## GET /api/vocabulary/words/overview

**Quyền:** đã đăng nhập.

**Request:** không có tham số.

**Response 200:** giữ nguyên cấu trúc. Mọi con số và danh sách từ hay sai chỉ tính thẻ thuộc thư mục hệ thống hoặc thư mục của mình, cùng điều kiện với `/due`. Tiến độ cũ ở thẻ không còn quyền xem được giữ trong DB nhưng không được đếm.

**Lỗi:** lỗi dùng chung.

## GET /api/vocabulary/words/folders/:id

**Quyền:** đã đăng nhập; thư mục hệ thống hoặc của mình.

**Request:** `id` là uuid trên đường dẫn.

**Response 200:** `data` là chi tiết thư mục, giữ nguyên cấu trúc. `isSystem` là `true` với mọi người, kể cả người tạo, khi thư mục có `isSystem` hoặc có `category`. Danh sách thư mục dùng cùng quy tắc.

**Lỗi:** 404 `VOCAB_FOLDER_NOT_FOUND` khi không có hoặc là thư mục riêng của người khác. FE hiện trang không tìm thấy.

## GET /api/vocabulary/words/folders/:id/topics

**Quyền:** đã đăng nhập; thư mục hệ thống hoặc của mình.

**Request:** `id` là uuid trên đường dẫn.

**Response 200:** `data` là mảng chủ đề, giữ nguyên cấu trúc.

**Lỗi:** 404 `VOCAB_FOLDER_NOT_FOUND`, như API chi tiết thư mục.

## GET /api/vocabulary/words/folders/:id/words

**Quyền:** đã đăng nhập; thư mục hệ thống hoặc của mình.

**Request (query):** `topic` (string, không bắt buộc, mã hoặc tên chủ đề), `page`, `limit`.

**Response 200:** `data` là trang dữ liệu có cấu trúc phân trang hiện có. Mỗi phần tử có `id` là **mã thẻ** và `wordId` là mã từ.

**Lỗi:** 404 `VOCAB_FOLDER_NOT_FOUND`, như trên.

`GET .../folders/:id/flashcards` bị bỏ khỏi code; đường dẫn này chưa từng hoạt động.

## GET /api/vocabulary/words/topics

**Quyền:** đã đăng nhập. Chỉ trả chủ đề thuộc thư mục hệ thống hoặc thư mục của mình.

**Request (query):** `search` (string, không bắt buộc), `page`, `limit`.

**Response 200:** `data` là mảng chủ đề, giữ nguyên cấu trúc.

**Lỗi:** lỗi dùng chung.

---

## DELETE /api/vocabulary/words/folders/:id

**Quyền:** người tạo thư mục.

**Request:** `id` là uuid trên đường dẫn.

**Response 200:** không có dữ liệu. FE tải lại thư mục, tổng quan và từ cần ôn.

**Lỗi**

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 403 | `VOCAB_NOT_FOLDER_OWNER` | Thư mục hệ thống | Thông báo, thư mục hiện lại |
| 404 | `VOCAB_FOLDER_NOT_FOUND` | Không có, hoặc của người khác | Thông báo, tải lại danh sách |

403 áp dụng cho cả tài khoản đã tạo thư mục hệ thống đó.

`DELETE /api/vocabulary/words/flashcards/:id` dùng cùng quy tắc 403 và 404. Với thẻ thuộc thư mục riêng của người khác, mã là `VOCAB_FLASHCARD_NOT_FOUND`.

## PUT /api/vocabulary/words/folders/:id

Quyền làm trong FIX-BE-02; phần request làm trong FEAT-01.

**Quyền:** người tạo thư mục; thư mục hệ thống không ai sửa được qua API.

**Request**

| Trường | Kiểu | Bắt buộc | Giới hạn |
| --- | --- | --- | --- |
| `name` | string | Không | Cắt khoảng trắng hai đầu, 1–100 ký tự; không nhận `null` |
| `description` | string hoặc null | Không | Cắt khoảng trắng hai đầu, 1–500 ký tự; `null` để xóa mô tả |

- Không gửi trường: giữ nguyên. Body rỗng: 200, không đổi gì.
- FE đổi ô mô tả trống thành `null`. Chuỗi rỗng trả 400.
- Gửi chữ thường như khi tạo thư mục, không gửi `I18nString`. Tên thư mục được phép trùng.
- Giới hạn này áp dụng cho cả `POST /api/vocabulary/words/folders`; ở đó `name` là bắt buộc.

**Response 200:** không có dữ liệu. FE tải lại danh sách và chi tiết thư mục.

**Lỗi**

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Trường sai giới hạn | Lỗi dưới ô, form vẫn mở |
| 403 | `VOCAB_NOT_FOLDER_OWNER` | Thư mục hệ thống | Thông báo |
| 404 | `VOCAB_FOLDER_NOT_FOUND` | Không có, hoặc của người khác | Thông báo, tải lại danh sách |

## POST /api/vocabulary/words/flashcards

**Quyền:** người tạo thư mục.

**Request**

| Trường | Kiểu | Bắt buộc |
| --- | --- | --- |
| `folderId` | uuid | Có |
| `wordId` | uuid | Có |

**Response 201:** `data: { id }`, `id` là mã thẻ mới.

**Lỗi**

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 400 | `VOCAB_FLASHCARD_ALREADY_EXISTS` | Từ đã có trong thư mục, kể cả khi hai yêu cầu đến cùng lúc | Thông báo |
| 403 | `VOCAB_NOT_FOLDER_OWNER` | Thư mục hệ thống | Thông báo |
| 404 | `VOCAB_FOLDER_NOT_FOUND` | Thư mục không có hoặc của người khác | Thông báo, tải lại danh sách thư mục |
| 404 | `VOCAB_WORD_NOT_FOUND` | Từ không có | Thông báo |

## POST /api/vocabulary/words

**Quyền:** `ADMIN`.

**Request:** giữ `CreateVocabularyWordDto` hiện có. Controller phải chuyển đủ `phoneticUs`, `phoneticUk`, `audioUsUrl`, `audioUkUrl`; hiện đang bỏ rơi bốn trường này. API không gọi mạng để tự điền: trường nào thiếu thì lưu `null`.

**Response 201:** `data: { id }`.

**Lỗi:** 403 `FORBIDDEN` khi không phải `ADMIN`; 400 `VOCAB_WORD_ALREADY_EXISTS` khi trùng từ. FE chưa có màn hình dùng API này.

## PUT /api/vocabulary/words/:id

**Quyền:** `ADMIN`.

**Request:** giữ `UpdateVocabularyWordDto` hiện có. Controller chuyển đủ `phoneticUs`, `phoneticUk`, `audioUsUrl`, `audioUkUrl`. Không gửi trường thì giữ nguyên; gửi `null` cho phiên âm, âm thanh hoặc `cefrLevel` thì xóa giá trị.

**Response 200:** giữ như hiện tại.

**Lỗi:** 403 `FORBIDDEN`; 404 `VOCAB_WORD_NOT_FOUND`. FE chưa có màn hình dùng API này.

## DELETE /api/vocabulary/words/:id

**Quyền:** `ADMIN`.

**Request:** `id` là uuid trên đường dẫn.

**Response 200:** giữ như hiện tại.

**Lỗi:** 403 `FORBIDDEN`; 404 `VOCAB_WORD_NOT_FOUND`. FE chưa có màn hình dùng API này.

---

## Trường mới trong dữ liệu từ (SEED-02)

Áp dụng cho `GET /api/vocabulary/words`, `GET /api/vocabulary/words/:id`, `GET /api/vocabulary/words/folders/:id/words` và `GET /api/vocabulary/words/due`.

**Quyền, Request, Lỗi:** không đổi.

**Response:** thêm các trường sau, không bỏ trường cũ.

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `cefrLevelEstimated` | boolean | `true` khi `cefrLevel` là ước lượng; FE hiện dấu `~` trước cấp độ, kèm nhãn "ước lượng" cho trình đọc màn hình |
| `definitions[].orderIndex` | integer | Từ 0; mảng đã xếp sẵn, phần tử đầu là nghĩa chính |
| `definitions[].translationStatus` | enum hoặc null | Trạng thái của `definition.vi` |
| `definitions[].examples[]` | mảng | **Mới ở `/due`**; các API khác đã có. Không có ví dụ thì là `[]` |
| `definitions[].examples[].orderIndex` | integer | Từ 0; mảng đã xếp sẵn |
| `definitions[].examples[].translationStatus` | enum hoặc null | Trạng thái của `sentence.vi` |
| `definitions[].examples[].attribution` | object hoặc null | `null` khi `source` trống |

`attribution`:

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `source` | string | Ví dụ `Tatoeba` |
| `sourceRef` | string hoặc null | Mã câu tiếng Anh |
| `author` | string hoặc null | Tác giả câu tiếng Anh |
| `license` | string hoặc null | Nếu câu gốc và câu dịch khác giấy phép, ghi giấy phép có yêu cầu ghi công |
| `translationRef` | string hoặc null | Mã câu dịch; `null` khi câu dịch không lấy từ nguồn |
| `translationAuthor` | string hoặc null | Tác giả câu dịch |

- `translationStatus`: `SOURCED` (lấy từ nguồn có giấy phép), `AI_UNREVIEWED` (AI soạn, chưa có người duyệt), `HUMAN_REVIEWED` (người đã duyệt), hoặc `null` khi chưa rõ nguồn, gồm dữ liệu cũ và từ `ADMIN` nhập qua API.
- `definition.vi` là nghĩa ngắn, tối đa 60 ký tự; `definition.en` là câu định nghĩa tiếng Anh.
- `cefrLevel`, IPA, URL âm thanh và ảnh đều có thể `null`. FE ẩn phần thiếu; thiếu âm thanh thì dùng giọng đọc của trình duyệt.
- FE hiện tác giả câu gốc, tác giả câu dịch, tên nguồn và giấy phép ở chi tiết từ; bỏ qua phần `null`.
- Mặt sau flashcard dùng ví dụ đầu tiên của nghĩa đầu tiên.
- Không trả ra API: `vocab_words.sources`, `vocab_definitions.source`, `sourceRef`, `translationSource`. Các nguồn này được ghi công chung ở trang "Nguồn dữ liệu".

### Cột lưu trữ

| Bảng | Cột | Kiểu | Ghi chú |
| --- | --- | --- | --- |
| `vocab_words` | `frequencyRank` | integer, null được | |
| `vocab_words` | `sources` | jsonb, null được | Khóa: `cefrLevel`, `phoneticUs`, `phoneticUk`, `audioUsUrl`, `audioUkUrl`, `relations`. Giá trị: `{ source, license, estimated? }`; `estimated` chỉ có ở `cefrLevel` |
| `vocab_definitions` | `orderIndex` | integer, mặc định 0 | |
| `vocab_definitions` | `source` | varchar, null được | Nguồn nghĩa tiếng Anh |
| `vocab_definitions` | `sourceRef` | varchar, null được, có index, không unique | Mã nghĩa WordNet; cùng mã từ làm khóa nạp lại |
| `vocab_definitions` | `translationSource` | varchar, null được | Nguồn nghĩa tiếng Việt |
| `vocab_definitions` | `translationStatus` | varchar, null được | Giá trị như trên |
| `vocab_examples` | `orderIndex` | integer, mặc định 0 | |
| `vocab_examples` | `source` | varchar, null được | |
| `vocab_examples` | `sourceRef` | varchar, null được, có index, không unique | Mã câu tiếng Anh; cùng mã nghĩa làm khóa nạp lại |
| `vocab_examples` | `attribution` | jsonb, null được | `{ author, license, translationRef?, translationAuthor? }` |
| `vocab_examples` | `translationStatus` | varchar, null được | Giá trị như trên |

---

## Thay đổi (ngày, lý do, ai cần cập nhật)

| Ngày | Thay đổi | Lý do | Ai cập nhật |
| --- | --- | --- | --- |
| 2026-12-24 | Hồ sơ: FE dùng `PUT`; nhận `null` để gỡ ảnh và số điện thoại; trả thêm `phone`; thêm giới hạn | Lưu hồ sơ đang lỗi 404, sau đó sẽ lỗi 400 | FE, BE, QA |
| 2026-12-24 | FE gửi `isResetToUnlearned` khi ôn một thẻ và nhiều thẻ | Đặt lại đang bị tính là trả lời sai | FE, QA |
| 2026-12-24 | Ôn nhiều thẻ: tối đa 500, không trùng, ghi hết hoặc không ghi gì | Tránh lưu dở dang | BE, FE, QA |
| 2026-12-24 | Thêm thẻ, đọc thư mục, chủ đề, từ cần ôn: kiểm tra chủ sở hữu | Lộ và sửa được dữ liệu người khác | BE, QA |
| 2026-12-24 | Thư mục hoặc thẻ riêng của người khác trả 404 thay cho 403 | Không để lộ việc dữ liệu có tồn tại | BE, FE, QA |
| 2026-12-24 | Thêm, sửa, xóa từ chung chỉ dành cho `ADMIN` | Người dùng thường đang xóa được kho từ | BE, QA |
| 2026-12-24 | Bỏ hai đường dẫn không hoạt động | Code gây hiểu nhầm | BE, FE |
| 2026-12-24 | `limit` tối đa 500 | Chưa có giới hạn | BE, FE, QA |
| 2026-12-24 | Thêm thứ tự, trạng thái bản dịch và ghi công cho nghĩa, ví dụ | Dữ liệu mới có nhiều nghĩa và giấy phép buộc ghi tác giả | BE, DATA, FE, QA |
| 2026-12-24 | Mã sai dạng uuid trả 400; `isCorrect` bắt buộc khi ôn theo lô | Đang trả 500 hoặc bị tính là sai | BE, FE, QA |
| 2026-12-24 | Thư mục hệ thống là `isSystem: true` với cả người tạo; `/overview` lọc như `/due` | Quyền và số liệu phải khớp nhau | BE, QA |
| 2026-12-24 | Thêm và sửa từ: chuyển đủ bốn trường US/UK, không gọi mạng | Trường bị bỏ rơi; nguồn ngoài chưa rõ giấy phép | BE, QA |
| 2026-12-24 | Mô tả request `PUT folders/:id`, giới hạn tên và mô tả thư mục | FEAT-01 cần, hiện không xóa được mô tả | BE, FE, QA |
| 2026-12-24 | `/due` trả `examples`; thêm `cefrLevelEstimated`; mở rộng `attribution` | Flashcard cần ví dụ; phải ghi công cả câu dịch | BE, DATA, FE, QA |
