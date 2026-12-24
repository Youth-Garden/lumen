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

## POST /api/iam/email-otp/send

**Quyền:** công khai.

**Request:** `{ email }`, giữ như hiện tại.

**Response 201:** không có dữ liệu. Chỉ trả khi dịch vụ email đã nhận thư (BUG-06).

**Lỗi**

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Email sai dạng | Lỗi dưới ô |
| 429 | Giữ như hiện tại | Gửi quá nhiều lần | Thông báo |
| 503 | `AUTH_EMAIL_SEND_FAILED` | Dịch vụ email lỗi hoặc quá 10 giây | Thông báo, ở nguyên bước nhập email |

---

> The next three endpoints are removed by MEM-02. See "Study and memory".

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
| `topic` | string | Không | Mã hoặc tên chủ đề (tiếng Anh hoặc tiếng Việt), như API từ trong thư mục. Phải đi cùng `folderId` |
| `includeNew` | boolean | Không | Mặc định `false` |
| `page`, `limit` | integer | Không | Theo quy ước chung |

**Response 200:** `data` là mảng `DueWord`, giữ nguyên các trường hiện có: `flashcardId`, `wordId`, `term`, `folderId`, `folderName`, `masteryScore`, `level`, `isWilted`, `learningStep`, `reviewCountAtCurrentLevel`, `intervalDays`, `nextReviewAt`, các trường phiên âm và âm thanh, `imageUrl`, `definitions`. Từ SEED-02 có thêm `cefrLevel` (string hoặc null) và `cefrLevelEstimated` (boolean). API này trả mảng, không trả tổng số. Từ SEED-02, `definitions[]` có cả `examples[]`, cùng cấu trúc với API từ trong thư mục.

**Lỗi**

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 404 | `VOCAB_FOLDER_NOT_FOUND` | `folderId` không có hoặc là thư mục riêng của người khác | Trang không tìm thấy |
| 400 | `VALIDATION_ERROR` | Có `topic` mà không có `folderId` | Thông báo |

Chủ đề không có trong thư mục thì trả mảng rỗng.

`GET /api/vocabulary/words/flashcards/due` bị bỏ khỏi code; đường dẫn này chưa từng hoạt động.

## GET /api/vocabulary/words/overview

**Quyền:** đã đăng nhập.

**Request:** không có tham số.

**Response 200:** giữ nguyên cấu trúc. Mọi con số và danh sách từ hay sai chỉ tính thẻ thuộc thư mục hệ thống hoặc thư mục của mình, cùng điều kiện với `/due`. Tiến độ cũ ở thẻ không còn quyền xem được giữ trong DB nhưng không được đếm.

Từ BUG-05, `frequentlyMissedWords` chỉ có từ đã sai ít nhất một lần. `errorRate` là số nguyên từ 1 đến 100: số lần sai chia số lần trả lời. Không có từ nào thì trả `[]`.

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

- Đổi `cefrLevel`, `phoneticUs`, `phoneticUk`, `audioUsUrl` hoặc `audioUkUrl` sang giá trị khác thì khóa tương ứng trong `sources` bị bỏ; cấp mới có `cefrLevelEstimated: false`. Gửi lại đúng giá trị cũ thì không đổi gì (`D-59`).
- Gửi `definitions` thì toàn bộ nghĩa và ví dụ cũ được thay; nghĩa mới có nguồn và `translationStatus` là `null`. Không gửi thì giữ nguyên.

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
| `vocab_words` | `term` | đã có | Index `uq_words_term_lower` trên `lower(term)` thay cho ràng buộc unique cũ |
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

# Nghe chép (FEAT-02, FEAT-03, SEED-07)

Đặc tả: `spec-dictation.md`.

## GET /api/materials

**Quyền:** đã đăng nhập. Trước đây là công khai.

**Request (query)**

| Trường | Kiểu | Bắt buộc | Giới hạn |
| --- | --- | --- | --- |
| `type` | enum `AUDIO`, `VIDEO`, `TEXT` | Không | Trang nghe chép luôn gửi `AUDIO` |
| `level` | enum `A1`…`C2` | Không | |
| `page`, `limit` | integer | Không | Theo quy ước chung |

Chỉ trả bài có `slug` và có ít nhất một câu. Thứ tự: cấp, rồi `slug`; bài không có cấp nằm cuối.

**Response 200:** cấu trúc phân trang chung, mỗi phần tử:

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `title` | I18nString | |
| `description` | I18nString hoặc null | |
| `type` | enum | |
| `level` | enum hoặc null | |
| `duration` | integer hoặc null | Giây |
| `thumbnailUrl` | string hoặc null | Đường dẫn tương đối hoặc `https` |
| `sentenceCount` | integer | |
| `hasAudio` | boolean | `false` thì dùng giọng của trình duyệt |
| `bestScore` | integer 0–100 hoặc null | Của người đang đăng nhập; `null` khi chưa làm |

Không trả lời câu, `tags`, `viewCount`, `slug`, `sources`.

**Lỗi:** 400 `VALIDATION_ERROR` khi `type` hoặc `level` sai. FE bỏ lọc và tải lại.

## GET /api/materials/:id

**Quyền:** đã đăng nhập. Trước đây là công khai.

**Request:** `id` là uuid trên đường dẫn.

**Response 200:** các trường của danh sách, thêm:

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `mediaUrl` | string hoặc null | Một file cho cả bài |
| `translationStatus` | enum hoặc null | Như dữ liệu từ; FE hiện nhãn AI khi là `AI_UNREVIEWED` |
| `sentences[].id` | uuid | Dùng làm `transcriptId` khi nộp |
| `sentences[].sequenceNumber` | integer | Từ 1; mảng đã xếp sẵn |
| `sentences[].startTime`, `endTime` | number hoặc null | Giây; `null` khi `mediaUrl` là `null` |
| `sentences[].speechText` | string hoặc null | Câu tiếng Anh, chỉ có khi `mediaUrl` là `null` |

Trường `transcripts` được thay bằng `sentences`.

**Lỗi**

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | `id` không phải uuid | Trang không tìm thấy |
| 404 | `MATERIAL_NOT_FOUND` | Không có, không có `slug` hoặc không có câu | Trang không tìm thấy |

## POST /api/materials/dictation

**Quyền:** đã đăng nhập.

**Request**

| Trường | Kiểu | Bắt buộc | Giới hạn |
| --- | --- | --- | --- |
| `materialId` | uuid | Có | Bài loại `AUDIO` |
| `answers` | mảng | Có | 1–100 phần tử, không trùng `transcriptId` |
| `answers[].transcriptId` | uuid | Có | Thuộc bài |
| `answers[].userInput` | string | Có | Tối đa 500 ký tự, được trống |

Ít nhất một câu có nội dung sau khi chuẩn hóa. Câu không gửi được coi là trống.

**Response 201**

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `materialId` | uuid | |
| `score` | integer 0–100 | Điểm lần này |
| `bestScore` | integer 0–100 | Đã gồm lần này |
| `correctCount` | integer | Số câu 100 điểm |
| `sentenceCount` | integer | |
| `xpEarned` | integer | 0 khi đã được tính trong ngày hoặc không câu nào đúng |
| `alreadyRewardedToday` | boolean | `true` khi bài này đã được tính trước đó trong ngày |
| `results[]` | mảng | Mọi câu của bài, theo `sequenceNumber` |
| `results[].transcriptId` | uuid | |
| `results[].sequenceNumber` | integer | |
| `results[].userInput` | string | Nguyên văn; trống khi không gửi |
| `results[].text` | I18nString | Câu gốc và bản dịch |
| `results[].score` | integer 0–100 | |
| `results[].isCorrect` | boolean | `true` khi 100 điểm |
| `results[].tokens[]` | mảng | `{ status, expected, typed }`, xem dưới |

Bỏ `correctAnswer` và `diff` cũ.

| `status` | `expected` | `typed` |
| --- | --- | --- |
| `CORRECT` | Từ gốc, giữ dấu câu | Từ đã gõ |
| `WRONG` | Từ gốc | Từ đã gõ |
| `MISSING` | Từ gốc | `null` |
| `EXTRA` | `null` | Từ đã gõ |

**Lỗi**

| Mã HTTP | `code` | Khi nào | FE hiển thị gì |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Sai giới hạn, trùng câu, hoặc trống hết | Thông báo, giữ bài làm |
| 404 | `MATERIAL_NOT_FOUND` | Bài không có hoặc không phải `AUDIO` | Thông báo, giữ bài làm |
| 404 | `MATERIAL_TRANSCRIPT_NOT_FOUND` | Có câu không thuộc bài | Thông báo, giữ bài làm |

## Cách chấm

1. **Chuẩn hóa** cả câu gốc và câu gõ: Unicode NFKC, chữ thường, bỏ dấu nháy (`don't` thành `dont`), đổi gạch nối và mọi dấu câu khác thành khoảng trắng, gộp khoảng trắng, tách thành từ. Từ gốc có gạch nối thành nhiều từ.
2. **So khớp** bằng dãy con chung dài nhất. Từ khớp là `CORRECT`. Có nhiều cách khớp thì lấy cách khớp sớm nhất trong câu gốc.
3. **Phần giữa hai từ khớp:** ghép lần lượt từ gốc với từ gõ thành `WRONG`; phần dư là `MISSING` hoặc `EXTRA`.
4. **Điểm câu:** `floor(100 × số CORRECT / max(số từ gốc, số từ gõ))`. Trống là 0.
5. **Điểm bài:** `floor(tổng điểm các câu / số câu của bài)`.

| Câu gốc | Đã gõ | Điểm | Kết quả từng từ |
| --- | --- | ---: | --- |
| Sure, what do you need? | `sure what do you need` | 100 | Đúng hết |
| Sure, what do you need? | `sure what you needs` | 60 | `do` thiếu, `need` sai |
| I don't know. | `i dont know` | 100 | Đúng hết |
| I don't know. | `I do not know` | 50 | `don't` sai với `do`, `not` thừa |
| It is late. | `late is it` | 33 | Chỉ một từ khớp |
| Good morning. | `good morning everyone` | 66 | `everyone` thừa |

## XP và hoạt động

- **XP:** 1 cho mỗi câu đúng hoàn toàn. **Phút học:** 1 cho mỗi câu có trả lời, cùng cách tính với ôn thẻ.
- Mỗi bài chỉ được tính một lần mỗi ngày cho mỗi người. "Ngày" cắt theo cùng cách với tổng quan.
- `DictationCompletedEvent` có `userId`, `materialId`, `title` (tiếng Anh), `xpEarned`, `durationMinutes`; chỉ phát ở lần được tính.
- `progress` ghi một dòng `activities` với `type = 'dictation_completed'` và cập nhật hồ sơ học tập. FE hiện tên hoạt động theo `type`, không dùng `title` tiếng Anh làm câu thông báo.

## Cột lưu trữ và dữ liệu SEED-07

BE thêm bằng migration trong FEAT-02:

| Bảng | Cột hoặc index | Ghi chú |
| --- | --- | --- |
| `materials` | `slug` varchar(120), null được, unique | Khóa nạp lại |
| `materials` | `sources` jsonb, null được | Khóa `text`, `translation`, `audio`; giá trị `{ source, license }` |
| `materials` | `translationStatus` varchar, null được | |
| `transcripts` | unique (`materialId`, `sequenceNumber`) | Khóa nạp lại |
| `activity_logs` | `rewardedOn` date, null được | Ngày được tính XP; `null` ở các lần sau trong ngày |
| `activity_logs` | unique (`userId`, `materialId`, `rewardedOn`) | Chặn tính hai lần khi gửi cùng lúc |

Mỗi bài trong `BE/seed/`:

```json
{
  "slug": "a2-a-quick-question-at-work",
  "level": "A2",
  "title": { "en": "A Quick Question at Work", "vi": "Hỏi nhanh ở chỗ làm" },
  "description": { "en": "Two colleagues talk about a deadline.", "vi": "Hai đồng nghiệp nói về hạn chót." },
  "duration": 32,
  "mediaUrl": "/audio/dictation/a2-a-quick-question-at-work.mp3",
  "thumbnailUrl": null,
  "translationStatus": "AI_UNREVIEWED",
  "sources": {
    "text": { "source": "AI", "license": "Original content" },
    "translation": { "source": "AI", "license": "Original content" },
    "audio": { "source": "Kokoro-82M", "license": "Apache-2.0" }
  },
  "transcripts": [
    {
      "sequenceNumber": 1,
      "text": { "en": "Sure, what do you need?", "vi": "Được chứ, bạn cần gì?" },
      "startTime": 0.3,
      "endTime": 2.1
    }
  ]
}
```

- `type` luôn là `AUDIO`. `slug` bắt đầu bằng cấp, chữ thường, không dấu.
- Số từ mỗi câu: A1–A2 3–8, B1–B2 6–14, C1–C2 8–20. Các câu trong bài nối thành một tình huống.
- Không dùng chữ số, ký hiệu, chữ viết tắt, từ có hai cách viết Anh và Mỹ, hay tên riêng khó đoán.
- `endTime` lớn hơn `startTime`; giữa hai câu có ít nhất 0,6 giây im lặng; mốc cách lời đọc 0,1–0,2 giây ở hai đầu.
- File MP3 một kênh, giọng Mỹ, tối đa 500 KB mỗi bài và 15 MB cả bộ, đặt ở `frontend/apps/web/public/audio/dictation/` và đưa vào repo.
- Không tạo được âm thanh thì để `mediaUrl`, `startTime`, `endTime` là `null`; bài vẫn dùng được bằng giọng của trình duyệt.

---

# Thành tích (FEAT-04, FEAT-05)

Đặc tả: `spec-progress.md`. "Ngày" và "tuần" cắt theo cùng cách với bản đồ hoạt động; tuần bắt đầu 0 giờ thứ Hai.

## GET /api/progress/leaderboard

**Quyền:** đã đăng nhập.

**Request (query)**

| Trường | Kiểu | Bắt buộc | Giới hạn |
| --- | --- | --- | --- |
| `period` | enum | Không | `weekly` hoặc `all-time`, mặc định `all-time`. FE luôn gửi |
| `page`, `limit` | integer | Không | Theo quy ước chung |

**Response 200:** `data` là `{ items, meta, currentUser }`. `meta` theo cấu trúc phân trang có sẵn: `{ currentPage, perPage, totalItems, totalPages }`. `totalItems` là số người có XP trong kỳ.

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `items[].rank` | integer | Bằng XP thì cùng hạng: 1, 1, 3 |
| `items[].userId` | uuid | FE dùng làm khóa của dòng |
| `items[].fullName` | string hoặc null | `null` thì FE hiện "Người học". Không trả email thay thế |
| `items[].avatarUrl` | string hoặc null | |
| `items[].xp` | integer | XP kiếm được trong kỳ, luôn lớn hơn 0 |
| `items[].isCurrentUser` | boolean | |
| `currentUser.rank` | integer hoặc null | `null` khi chưa có XP trong kỳ |
| `currentUser.xp` | integer | 0 khi chưa có |

```json
{
  "items": [
    { "rank": 1, "userId": "…", "fullName": "Mai", "avatarUrl": null, "xp": 50, "isCurrentUser": false }
  ],
  "meta": { "currentPage": 1, "perPage": 20, "totalItems": 41, "totalPages": 3 },
  "currentUser": { "rank": 38, "xp": 4 }
}
```

- Thứ tự: `xp` giảm dần, rồi `userId` tăng dần.
- Trang vượt quá số trang trả `items: []`, `meta` và `currentUser` vẫn đúng.
- Bỏ `topUsers`, `currentUserRank`, `totalPoints`, `streak`, `unlockedBadges` của phản hồi cũ.

**Lỗi:** 400 `VALIDATION_ERROR` khi `period`, `page` hoặc `limit` sai; FE hiện trạng thái lỗi và nút thử lại. Còn lại theo lỗi dùng chung.

## GET /api/progress/badges

**Quyền:** đã đăng nhập; chỉ trả trạng thái của người gọi.

**Request:** không có tham số.

**Response 200:** `data` là mảng, theo đúng thứ tự bảng điều kiện bên dưới.

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `code` | string | |
| `name`, `description` | `I18nString` | |
| `icon` | string | Tên biểu tượng; FE không có biểu tượng đó thì dùng biểu tượng huy hiệu chung |
| `unlocked` | boolean | Đã lưu là đạt, hoặc hiện đang đủ điều kiện |
| `progress.metric` | enum | `XP` hoặc `STREAK`, để FE chọn đơn vị |
| `progress.current` | integer | Không vượt quá `target`; đã đạt thì bằng `target` |
| `progress.target` | integer | |

| `code` | `metric` | `target` |
| --- | --- | --- |
| `FIRST_BLOOD` | `XP` | 1 |
| `STREAK_3_DAYS` | `STREAK` | 3 |
| `STREAK_7_DAYS` | `STREAK` | 7 |
| `STREAK_30_DAYS` | `STREAK` | 30 |
| `XP_1000` | `XP` | 1000 |
| `XP_5000` | `XP` | 5000 |

- `XP` là `totalXpEarned`. `STREAK` là chuỗi ngày hiện tại, cùng số với tổng quan.
- Huy hiệu có trong DB nhưng không có điều kiện thì không trả. Gọi API này không ghi gì vào DB.

**Lỗi:** lỗi dùng chung.

## GET /api/progress/activities

**Quyền:** đã đăng nhập; chỉ trả hoạt động của người gọi.

**Request (query):** `page`, `limit` theo quy ước chung. FE dùng `limit=10`.

**Response 200:** `data` là `{ items, meta }`. Mỗi phần tử là một loại hoạt động trong một ngày.

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `date` | string | `YYYY-MM-DD`, ngày của máy chủ. FE định dạng thẳng, không đổi múi giờ |
| `type` | enum | `flashcard_reviewed` hoặc `dictation_completed` |
| `count` | integer | Số lượt ôn thẻ, hoặc số bài nghe chép |
| `xpEarned` | integer | Tổng trong ngày |
| `durationMinutes` | integer | Tổng trong ngày |

- Thứ tự: `date` giảm dần, rồi `type` tăng dần.
- Loại khác hai loại trên không được trả và không tính vào `totalItems`.
- Bỏ `id`, `title`, `description`, `timestamp` của phản hồi cũ. FE đặt tên theo `type`.

**Lỗi:** lỗi dùng chung.

## Cột lưu trữ của FEAT-04

| Bảng | Cột | Kiểu | Ghi chú |
| --- | --- | --- | --- |
| `learning_profiles` | `totalXpEarned` | integer, không null, mặc định 0 | Tổng XP từng kiếm, không giảm khi tiêu. Dữ liệu cũ: lấy số lớn hơn giữa `totalPoints` và tổng `activities.xpEarned`. Có index để xếp hạng |
| `activities` | `timestamp` | đã có | Thêm index phục vụ lọc theo tuần |

`totalPoints` vẫn là XP còn lại, dùng cho tổng quan và mua lượt đóng băng.

---

# Study and memory (MEM-02, MEM-04)

Rules and reasons: `spec-memory.md`. Every endpoint here is `SignedIn` and touches only the caller's data. Words are limited to those in system folders or the caller's own folders. Common errors apply to all.

When MEM-02 ships, these are **removed**, without aliases: `GET /api/vocabulary/words/due`, `POST /api/vocabulary/words/flashcards/review`, `POST /api/vocabulary/words/flashcards/review-batch`. The backend and web changes are merged together.

### The `memory` object

Returned with every word that belongs to a signed-in learner. A new word has level 0, stage `NEW` and `null` elsewhere.

| Field | Type | Notes |
| --- | --- | --- |
| `stage` | `NEW`, `LEARNING`, `REVIEW`, `RELEARNING` | |
| `level` | integer 0–5 | For the plants |
| `isDue` | boolean | Uses the learner's day |
| `dueAt`, `lastReviewedAt` | ISO datetime or null | |
| `intervalDays` | number or null | May have a fraction |
| `recallPercent` | integer 0–100 or null | Chance of remembering now. `null` at level 0 |

In the folder word list and word detail, `memory` **replaces** `masteryScore`, `level`, `isWilted`, `learningStep`, `reviewCountAtCurrentLevel`, `intervalDays` and `nextReviewAt`.

## GET /api/vocabulary/study/queue

**Request (query)**

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `mode` | `LEARN`, `REVIEW`, `AHEAD` | Yes | `LEARN`: due and new words. `REVIEW`: due words only. `AHEAD`: learned words that are not due, soonest first |
| `folderId` | uuid | No | A visible folder |
| `topic` | string | No | Id or name, as in the folder word list. Needs `folderId` |
| `limit` | integer | No | 1–200, default 20 |
| `newLimit` | integer | No | 0–100. New words in this session. Default: up to the daily limit |
| `ignoreDailyLimits` | boolean | No | Default `false`. `true` when the learner chose "Study more" |

**Response 200**

| Field | Type | Notes |
| --- | --- | --- |
| `items` | `StudyWord[]` | In the order to offer. A word appears once |
| `summary.dueCount` | integer | All due words in this scope, before limits |
| `summary.newCount` | integer | New words in this scope, before limits |
| `summary.newToday`, `summary.newPerDay` | integer | Across all folders |
| `summary.reviewsToday`, `summary.reviewsPerDay` | integer | Across all folders |
| `summary.newPausedReason` | `DAILY_LIMIT`, `REVIEW_BACKLOG` or null | Why no new word is offered |
| `summary.isReviewLimitReached` | boolean | |

`StudyWord`: `wordId`, `flashcardId`, `folderId`, `folderName`, `topic`, `term`, phonetics and audio, `imageUrl`, `cefrLevel`, `cefrLevelEstimated`, `definitions[]` with `examples[]` (same shape as the folder word list), `memory`, and `nextIntervals`: `{ again, hard, good, easy }` in seconds, for the flashcard buttons. When the word is in several folders, the requested folder is used; without one, the learner's own folder first.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Bad value, or `topic` without `folderId` | Message |
| 404 | `VOCAB_FOLDER_NOT_FOUND` | Folder missing or someone else's | Not-found page |

An empty list is 200 with `items: []`; the UI explains it from `summary`.

## POST /api/vocabulary/study/reviews

**Request:** `{ sentAt, reviews }`. `sentAt` is the device clock when sending. `reviews` has 1 to 200 items with distinct `id`.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | uuid | Yes | Created by the client. Sending it again is safe |
| `wordId` | uuid | Yes | |
| `reviewedAt` | ISO datetime | Yes | Device clock when graded |
| `kind` | `INTRO`, `EXERCISE`, `SELF_RATING` | Yes | |
| `answer` | `KNOWN`, `LEARN` | With `INTRO` | |
| `result` | `PASSED`, `FAILED` | With `EXERCISE` | |
| `exercises` | (`CHOICE_TERM`, `CHOICE_MEANING`, `TYPING`)[] | With `EXERCISE` | 1–3 items. `PASSED` must include `TYPING` |
| `hintsUsed` | integer | No | 0–50, default 0 |
| `rating` | `AGAIN`, `HARD`, `GOOD`, `EASY` | With `SELF_RATING` | |
| `answerMs` | integer | No | 0–3,600,000. Stored only |

A field that does not belong to the `kind` answers 400. The client never sends a rating for exercises.

**Response 200:** `{ results: { id, wordId, outcome, reason, memory }[] }` in request order.

| `outcome` | Meaning | Client |
| --- | --- | --- |
| `APPLIED` | Recorded | Remove from the waiting list |
| `DUPLICATE` | This id was recorded before | Same |
| `SKIPPED` | Not applied. `reason`: `WORD_NOT_AVAILABLE` or `ALREADY_STARTED` | Same |

`memory` is the state after the request, or `null` when the word is not available.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Malformed request; nothing is recorded | Keep the results, show a message, do not retry by itself |

On a network error, 401 or 5xx, the client keeps the results and sends them again later.

## POST /api/vocabulary/study/reviews/:id/undo

**Request:** no body. **Response 200:** `{ wordId, memory }`. Undoing an undone review also answers 200.

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 404 | `VOCAB_REVIEW_NOT_FOUND` | No such review for the caller | Message |
| 409 | `VOCAB_REVIEW_NOT_UNDOABLE` | Not the latest review of the word, or older than 24 hours | Message, hide the button |

## POST /api/vocabulary/study/words/:wordId/reset

**Request:** no body. **Response 200:** `{ wordId, memory }`. A new word stays new and answers 200.

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 404 | `VOCAB_WORD_NOT_FOUND` | Word missing or not visible | Message, restore the old level |

## GET and PUT /api/vocabulary/study/settings

**GET response 200:** `{ newPerDay, reviewsPerDay }`, defaults 10 and 100.

**PUT request:** both required. `newPerDay` 0–100, `reviewsPerDay` 10–1,000, integers. **Response 200:** the saved values. **Errors:** 400 `VALIDATION_ERROR`, shown under the field.

## PUT /api/iam/time-zone

**Request:** `timeZone` (IANA name, at most 64 characters; offsets such as `+07:00` are refused), `mode` (`AUTO`, `MANUAL`). **Response 200:** the saved values. **Errors:** 400 `VALIDATION_ERROR`.

`GET /api/iam/me` also returns `timeZone` and `timeZoneMode`.

## Changes to existing vocabulary and progress APIs

| API | Change |
| --- | --- |
| `GET /words/overview` | `memoryLevels` and learned counts use the new levels and count a word once. `frequentlyMissedWords` comes from the review log |
| `GET /words/folders`, `/folders/:id`, `/folders/:id/topics` | `learnedCount` and `dueCount` keep their names and use the new rules |
| `GET /words/folders/:id/words` | Each word has `memory` instead of the old fields |
| `GET /progress/dashboard`, `/progress/heatmap`, `/progress/activities` | Same shape; days follow the learner's time zone |

---

# Access control (RBAC)

The full contract is in `spec-rbac.md`, "API contract", and is binding: permissions, roles, role assignments, audit log, `GET /api/iam/me/access`, the new `AUTH_ACCOUNT_LOCKED` error, and the removal of `role` from user data. The access declaration of every existing endpoint is in the same file. The study endpoints above are `SignedIn`.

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
| 2026-12-24 | Nghe chép: ba API cần đăng nhập, không trả đáp án trước khi nộp, chấm theo từ, tính XP mỗi bài một lần mỗi ngày | FEAT-02, FEAT-03 | BE, DATA, FE, QA |
| 2026-12-24 | `/due` nhận thêm `topic` | BUG-04 | BE, FE, QA |
| 2026-12-24 | `/due` trả thêm `cefrLevel` | Nhãn ước lượng cần đi cùng cấp | FE, QA |
| 2026-12-24 | `PUT` từ: đổi trường nào thì bỏ nguồn của trường đó; ghi rõ cách thay `definitions` | Tránh ghi công sai | BE, DATA, QA |
| 2026-12-24 | Unique của `term` là `uq_words_term_lower` | Chặn trùng khác hoa thường | DATA, QA |
| 2026-12-24 | Xếp hạng, huy hiệu, hoạt động: đổi cấu trúc phản hồi; thêm `totalXpEarned` | FEAT-04, FEAT-05 | BE, DATA, FE, QA |
| 2026-12-24 | Gửi mã đăng nhập trả 503 khi email không gửi được | BUG-06 | BE, FE, QA |
| 2026-12-24 | `/overview`: "Hay sai" tính theo số lần sai thật | BUG-05 | BE, FE, QA |
| 2026-12-24 | New study queue, reviews, undo, reset, settings and time zone APIs; `memory` replaces the old progress fields; `/due` and the two review APIs are removed | MEM-02, MEM-04 | BE, FE, QA |
| 2026-12-24 | RBAC contract added by reference to `spec-rbac.md`; `role` leaves user data; words need `vocabulary.*` permissions instead of `ADMIN` | RBAC-BE-02 | BE, FE, QA |
