# Đặc tả: nghe chép (FEAT-02, FEAT-03)

Hợp đồng API, cách chấm và cột dữ liệu: mục "Nghe chép" trong `api-contract.md`.
Tài liệu tính năng: `documents/features/daily-dictation.md`. Quyết định: `D-02`, `D-52` đến `D-57`.
Mốc code đã đọc: backend `cb5ac08`, frontend `336cb12`. Viết tắt đường dẫn như `spec.md`.

## Mục tiêu

Người học nghe từng câu tiếng Anh, gõ lại và thấy ngay mình sai từ nào. Bài làm được tính vào XP, chuỗi ngày và mục tiêu ngày.

## Phạm vi

- Trang danh sách bài, lọc theo cấp CEFR.
- Trang làm bài: nghe từng câu, nghe lại, gõ, nộp, xem kết quả, làm lại.
- API danh sách, chi tiết, nộp bài. Chấm ở backend.
- XP và hoạt động trong ngày.
- Cấu trúc 30 bài mà SEED-07 nạp.

## Ngoài phạm vi

- Chỉnh tốc độ đọc, gợi ý từng chữ, tìm kiếm bài.
- Xem lại chi tiết các lần làm cũ. Chỉ lưu điểm từng lần và hiện điểm cao nhất.
- Lưu bài làm dở khi đóng trang.
- Huy hiệu riêng cho nghe chép, video, bài đọc.
- Màn hình nhập bài cho quản trị.

## Vai người dùng và quyền

| Việc | Khách | Người dùng và quản trị |
| --- | --- | --- |
| Xem danh sách, mở bài | Không (401) | Có |
| Nộp bài, xem điểm | Không (401) | Có, chỉ thấy điểm của mình |

## Hiện trạng

- **Lộ đáp án:** `GET /materials/:id` là API công khai và trả cả `transcripts[].text`.
- **Kiểm tra đầu vào:** `SubmitDictationDto` không có quy tắc nào; thiếu `answers` thì lỗi 500.
- **Chấm sai:** so đúng từng ký tự; phần điểm tương đối chỉ đếm từ có xuất hiện, không xét thứ tự; câu bỏ trống không bị tính vào điểm nếu không gửi.
- **Không có XP:** chỉ ghi `activity_logs`, không vào `activities`, nên không tính mục tiêu ngày.
- **FE:** trang cũ đã gỡ ở `bfb964f`. Còn `WEB/services/material`, `RouteEnum.DICTATION`, metadata và nhóm chữ `Dictation`; kiểu dữ liệu đang coi chữ song ngữ là `string` và danh sách là mảng, không khớp API.
- **Dữ liệu:** 12 bài dùng chung một file `Example.ogg` không khớp lời.

## Luồng chính

1. Mở "Nghe chép" ở menu, chọn cấp (không bắt buộc), chọn bài.
2. Trang làm bài hiện một câu mỗi lần: nút nghe, ô gõ, "Câu 3/8", nút trước và sau.
3. Bấm nghe thì phát đúng đoạn của câu đó rồi dừng. Nghe lại không giới hạn.
4. Enter sang câu sau. Ở câu cuối, nút chính là "Nộp bài".
5. Kết quả: điểm, số câu đúng, XP nhận được; từng câu có phần so sánh, câu đúng và bản dịch.
6. Chọn làm lại hoặc quay về danh sách.

## Yêu cầu

### Backend (FEAT-02)

- AC-38: Khi khách gọi ba API nghe chép, thì trả 401.
- AC-39: Khi mở một bài có file âm thanh, thì phản hồi không chứa lời câu hay bản dịch ở bất kỳ trường nào.
- AC-40: Khi mở một bài chưa có file âm thanh, thì mỗi câu có `speechText`; lời câu không xuất hiện ở trường khác.
- AC-41: Khi xem danh sách, thì có số câu, thời lượng và điểm cao nhất của chính người đó; không có bài thiếu câu hoặc bài cũ không có `slug`. Thứ tự không đổi giữa các lần tải.
- AC-42: Khi gõ khác câu gốc chỉ ở chữ hoa, dấu câu, dấu nháy hoặc khoảng trắng thừa, thì câu đó được 100 điểm.
- AC-43: Khi câu gốc là "Sure, what do you need?" và người học gõ "sure what you needs", thì điểm là 60, "do" là thiếu, "need" là sai.
- AC-44: Khi gõ đủ từ nhưng đảo thứ tự, thì không được 100 điểm.
- AC-45: Khi bỏ trống hoặc không gửi một câu, thì câu đó 0 điểm và vẫn tính vào điểm cả bài.
- AC-46: Khi còn sai dù chỉ một từ, thì điểm cả bài nhỏ hơn 100.
- AC-47: Khi thiếu `answers`, mọi câu đều trống, trùng câu, quá 500 ký tự hoặc sai kiểu, thì trả 400 và không lưu gì.
- AC-48: Khi gửi câu không thuộc bài, thì trả 404 `MATERIAL_TRANSCRIPT_NOT_FOUND` và không lưu gì.
- AC-49: Khi nộp một bài lần đầu trong ngày, thì XP bằng số câu đúng hoàn toàn, số phút bằng số câu có trả lời, và có đúng một hoạt động `dictation_completed`.
- AC-50: Khi nộp lại cùng bài trong ngày, thì điểm được lưu, điểm cao nhất cập nhật nếu cao hơn, nhưng không có thêm XP, phút hay hoạt động. Hai yêu cầu đến cùng lúc cũng vậy.
- AC-51: Khi nộp bài đầu tiên trong ngày mà không câu nào đúng, thì XP là 0 nhưng chuỗi ngày vẫn được giữ.
- AC-52: Khi nộp nghe chép và ôn từ cùng lúc, thì tổng XP không mất phần nào.

### Frontend (FEAT-03)

- AC-53: Khi mở menu ở máy tính và điện thoại, thì có mục "Nghe chép"; mục này được đánh dấu ở cả trang danh sách và trang làm bài.
- AC-54: Khi chọn cấp, thì danh sách lọc theo cấp và lựa chọn còn trên địa chỉ trang sau khi tải lại.
- AC-55: Khi bấm nghe, thì phát từ đầu tới cuối câu đang làm, không lọt tiếng của câu sau. Bấm lại thì phát lại từ đầu câu.
- AC-56: Khi chuyển câu, nộp bài hoặc rời trang, thì âm thanh dừng.
- AC-57: Khi bài chưa có file, thì trình duyệt đọc `speechText` bằng giọng `en-US`, và có dòng cho biết đang dùng giọng máy của trình duyệt.
- AC-58: Khi bài chưa có file và trình duyệt không hỗ trợ đọc, thì có thông báo thay nút nghe và không nộp bài được.
- AC-59: Khi file có nhưng tải lỗi, thì hiện lỗi và nút thử lại; nội dung đã gõ còn nguyên. Không tự chuyển sang giọng trình duyệt.
- AC-60: Khi gõ, thì trình duyệt không tự sửa, không gợi ý và không gạch chân lỗi chính tả.
- AC-61: Khi nhấn Enter lúc bộ gõ tiếng Việt đang ghép chữ, thì không sang câu.
- AC-62: Khi sang câu khác rồi quay lại, thì nội dung đã gõ còn nguyên.
- AC-63: Khi nộp mà còn câu trống, thì có hộp xác nhận nêu số câu trống. Khi trống hết, thì nút nộp bị khóa.
- AC-64: Khi đang nộp, thì nút bị khóa. Khi nộp lỗi, thì bài làm còn nguyên và nộp lại được.
- AC-65: Khi rời trang lúc đã gõ mà chưa nộp, thì có hộp xác nhận. Đã nộp thì không hỏi.
- AC-66: Khi xem kết quả, thì từ đúng, sai, thiếu và thừa phân biệt được bằng chữ hoặc ký hiệu, không chỉ bằng màu; trình đọc màn hình đọc được từng loại.
- AC-67: Khi nhận 0 XP vì đã làm bài này trong ngày, thì màn hình kết quả nói rõ lý do.
- AC-68: Khi nộp xong rồi mở tổng quan, thì XP, chuỗi ngày và số phút đã cập nhật.
- AC-69: Khi dùng ở 375 px hoặc chỉ dùng bàn phím, thì làm trọn được một bài.

### Dữ liệu (SEED-07)

- AC-70: Khi đếm bài, thì có 30 bài, 5 bài mỗi cấp, mỗi bài 5–8 câu, `slug` không trùng.
- AC-71: Khi kiểm từng câu, thì không có chữ số, ký hiệu, chữ viết tắt hay từ có hai cách viết Anh và Mỹ; có bản dịch tiếng Việt khác câu tiếng Anh.
- AC-72: Khi nghe đoạn từ `startTime` tới `endTime`, thì nghe trọn câu và chỉ câu đó.
- AC-73: Khi ngắt mạng ngoài trên bản checkout sạch, thì cả 30 bài vẫn phát được.
- AC-74: Khi nạp lại, thì `id` của bài và câu không đổi, điểm cũ của người dùng còn nguyên.

## Trạng thái giao diện

| Nơi | Đang tải | Rỗng | Lỗi | Không có quyền |
| --- | --- | --- | --- | --- |
| Danh sách | Skeleton đúng bố cục lưới | Chưa có bài: ảnh trạng thái rỗng và câu ngắn. Lọc không ra: nêu cấp đang lọc và nút bỏ lọc | Trạng thái lỗi hiện có, nút thử lại | 401 về đăng nhập |
| Trang làm bài | Skeleton khung câu | Bài không có câu: như không tìm thấy | 404 hoặc mã sai dạng: trang không tìm thấy, có nút về danh sách. Lỗi khác: nút thử lại | 401 về đăng nhập, xong quay lại đúng bài |
| Nút nghe | Trạng thái chờ khi file chưa sẵn sàng | Theo AC-57, AC-58 | Theo AC-59 | Không áp dụng |
| Nộp bài | Nút khóa, chữ "Đang chấm" | Theo AC-63 | `CoreService` thông báo một lần | 401 về đăng nhập |

## Hướng làm bắt buộc

- BE: hàm chấm là hàm thuần trong `CTX/material/domain`, có unit test cho mọi ví dụ ở hợp đồng. Lưu qua repository; phần chấm không nằm trong repository như hiện nay.
- BE: `material` phát `DictationCompletedEvent` sau khi lưu; `progress` nghe sự kiện và cộng XP bằng cùng cách an toàn đã làm ở ENG-BE-02. Hai context không gọi thẳng nhau.
- BE: đổi bảng bằng migration trước khi DATA nạp SEED-07.
- FE: đặt ở `WEB/features/dictation`; dùng `RouteEnum.DICTATION` và `DICTATION_EXERCISE` có sẵn; chữ dùng lại nhóm `Dictation`, xóa khóa không còn dùng.
- FE: dùng chung phần đọc bằng trình duyệt với `use-pronunciation.ts`, không viết bản thứ hai. Dùng lại hộp xác nhận rời trang và hook chặn quay lại của phiên học; đưa ra `shared` nếu cần.
- FE: sửa `WEB/services/material` theo hợp đồng mới: chữ song ngữ qua `toI18nString`, danh sách qua `pagingMapper`. Ô gõ câu không cần `useZodForm` vì chỉ có một ô và không có lỗi nhập.
- UI: trang làm bài chỉ có một việc chính, không thẻ lồng thẻ. Màu kết quả dùng token sau UI-02.

## Ảnh hưởng tính năng cũ

- `GET /materials` và `GET /materials/:id` không còn công khai và đổi cấu trúc. FE hiện không có màn hình nào gọi.
- Tổng quan, bản đồ hoạt động và chuỗi ngày có thêm hoạt động nghe chép.
- FE đang hiện mọi loại hoạt động lạ thành nghe chép (`WEB/services/progress/progress.mappers.ts:15`). FEAT-05 sửa phần này.
- Bài cũ không có `slug` bị ẩn khỏi danh sách nhưng không bị xóa.

## Quyết định

Ngày 2026-12-24, BA chốt: `D-52` đến `D-57` trong `decisions.md`. Chủ đã cho phép làm không chờ duyệt tài liệu tính năng.
