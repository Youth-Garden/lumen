# Đặc tả: bảng xếp hạng, huy hiệu, hoạt động gần đây (FEAT-04, FEAT-05)

Hợp đồng API và cột dữ liệu: mục "Thành tích" trong `api-contract.md`.
Tài liệu tính năng: `documents/features/leaderboard-and-achievements.md`. Quyết định: `D-61` đến `D-66`.
Mốc code đã đọc: backend `d19f5c4`, frontend `3fd9de2`. Viết tắt đường dẫn như `backlog.md`.

## Mục tiêu

Người học thấy mình đứng ở đâu so với người khác, đã đạt huy hiệu nào, còn bao xa tới huy hiệu tiếp theo và những ngày gần đây đã học gì.

## Phạm vi

- Trang "Thành tích" với ba tab: Bảng xếp hạng, Huy hiệu, Hoạt động.
- API xếp hạng theo tuần và mọi thời gian, có phân trang.
- API huy hiệu có trạng thái đạt hay chưa và tiến độ của chính người dùng.
- API hoạt động gộp theo ngày và loại.
- Cột tổng XP đã kiếm trong hồ sơ học tập.

## Ngoài phạm vi

- Bạn bè, nhóm, giải đấu, phần thưởng theo hạng.
- Ẩn mình khỏi bảng xếp hạng.
- Ngày đạt huy hiệu, vì hệ thống chưa lưu.
- Huy hiệu mới, thông báo khi đạt huy hiệu.
- Mua lượt đóng băng (FEAT-06) và trang tổng quan (UI-04).

## Vai người dùng và quyền

| Việc | Khách | Người dùng và quản trị |
| --- | --- | --- |
| Xem bảng xếp hạng | Không (401) | Có: tên, ảnh và XP của người khác |
| Xem huy hiệu, hoạt động | Không (401) | Chỉ của mình |

Không API nào trả email, số điện thoại hay huy hiệu của người khác.

## Hiện trạng

- **Xếp hạng:** bỏ qua `period` và `page`; xếp theo số XP còn lại, nên ai mua lượt đóng băng sẽ tụt hạng. Người bằng điểm có thể đổi chỗ giữa các lần tải.
- **Huy hiệu:** API trả cả bộ nhưng không cho biết đã đạt chưa. `GRAMMAR_MASTER` và `VOCAB_NOVICE` không có điều kiện mở khóa.
- **Hoạt động:** mỗi thẻ ôn là một dòng, tiêu đề luôn là tiếng Anh. Ôn 20 thẻ thì danh sách có 20 dòng giống nhau.
- **FE:** chưa có màn hình nào. `getBadges` luôn trả rỗng vì gắn nhầm `voidResponseMapper`; loại hoạt động lạ bị đổi thành nghe chép. Nhóm chữ `Gamification` đã có một phần.

## Luồng chính

1. Mở "Thành tích" ở menu. Tab Bảng xếp hạng mở sẵn, kỳ "Hàng tuần".
2. Dòng đầu là hạng và XP của mình; bên dưới là danh sách 20 người mỗi trang.
3. Đổi sang "Tất cả thời gian" hoặc sang trang khác.
4. Tab Huy hiệu: xem huy hiệu đã đạt, chưa đạt và tiến độ.
5. Tab Hoạt động: xem theo ngày, bấm "Xem thêm" để tải tiếp.

## Yêu cầu

### Backend (FEAT-04)

Xếp hạng:

- AC-84: Khi khách gọi ba API, thì trả 401.
- AC-85: Khi chọn `weekly`, thì chỉ tính XP từ 0 giờ thứ Hai tuần này. Hoạt động lúc 23:59 Chủ nhật tuần trước không tính, lúc 0:00 thứ Hai có tính.
- AC-86: Khi chọn `all-time`, thì tính tổng XP đã kiếm. Mua lượt đóng băng không làm đổi XP hay hạng ở cả hai kỳ.
- AC-87: Khi ba người có 50, 50 và 30 XP, thì hạng là 1, 1 và 3; thứ tự giữa hai người bằng điểm không đổi giữa các lần tải.
- AC-88: Khi đi hết các trang, thì mỗi người xuất hiện đúng một lần nếu dữ liệu không đổi. Hạng ở trang sau tính trên cả bảng, không bắt đầu lại từ 1.
- AC-89: Khi người gọi không nằm ở trang đang xem, thì `currentUser` vẫn có đúng hạng và XP.
- AC-90: Khi một người có 0 XP trong kỳ, thì không nằm trong danh sách; với chính người đó, `currentUser.rank` là `null` và `xp` là 0.
- AC-91: Khi xem phản hồi, thì mỗi dòng chỉ có các trường trong hợp đồng; người chưa đặt tên có `fullName` là `null`, không thay bằng email.
- AC-92: Khi có 1.000 người và 500.000 hoạt động trên DB local, thì mỗi kỳ trả trong 1 giây.

Tổng XP đã kiếm:

- AC-93: Khi chạy migration, thì mỗi hồ sơ cũ có `totalXpEarned` bằng số lớn hơn giữa `totalPoints` và tổng `xpEarned` trong `activities`. `totalPoints` không đổi.
- AC-94: Khi nhận XP, thì `totalPoints` và `totalXpEarned` tăng cùng một lượng trong cùng một lần ghi. Hai yêu cầu cùng lúc không làm mất XP ở cột nào.

Huy hiệu:

- AC-95: Khi gọi API huy hiệu, thì có `unlocked` và tiến độ của chính người gọi, theo thứ tự cố định trong hợp đồng.
- AC-96: Khi đã đạt huy hiệu chuỗi ngày rồi mất chuỗi, thì huy hiệu vẫn là đã đạt và tiến độ vẫn đầy.
- AC-97: Khi kiếm đủ 1.000 XP nhưng đã tiêu 500 XP, thì vẫn đạt `XP_1000`.
- AC-98: Khi DB có huy hiệu không có điều kiện mở khóa, thì API không trả huy hiệu đó.
- AC-99: Khi người dùng chưa có hồ sơ học tập, thì mọi huy hiệu là chưa đạt với tiến độ 0; không lỗi và không tạo hồ sơ.

Hoạt động:

- AC-100: Khi ôn 20 thẻ trong một ngày, thì có một dòng với `count` 20, tổng XP và tổng phút đúng. Cùng ngày có nghe chép thì là dòng riêng.
- AC-101: Khi học lúc 0:30, thì dòng đó thuộc ngày mới, trùng với ngày trên bản đồ hoạt động.
- AC-102: Khi DB có loại hoạt động cũ không còn hỗ trợ, thì API bỏ qua loại đó ở cả danh sách và tổng số.
- AC-103: Khi phân trang, thì đơn vị là dòng đã gộp; một ngày cùng loại không bị tách ra hai trang.

### Frontend (FEAT-05)

- AC-104: Khi mở menu ở máy tính và điện thoại, thì có mục "Thành tích" và mục này được đánh dấu khi đang ở trang.
- AC-105: Khi đổi tab, kỳ hoặc trang, thì lựa chọn nằm trên địa chỉ và còn sau khi tải lại. Giá trị sai trên địa chỉ thì dùng mặc định. Đổi kỳ thì về trang 1.
- AC-106: Khi mở một tab, thì chỉ gọi API của tab đó.
- AC-107: Khi có hạng, thì dòng "Thứ hạng của bạn" luôn hiện dù đang ở trang nào; dòng của mình trong danh sách được đánh dấu bằng chữ "Bạn", không chỉ bằng màu.
- AC-108: Khi chưa có XP trong kỳ, thì dòng của mình nói rõ điều đó và có nút đi học.
- AC-109: Khi một người chưa đặt tên, thì hiện "Người học"; chưa có ảnh thì hiện ảnh thay thế sẵn có của app.
- AC-110: Khi xem kỳ tuần, thì có câu cho biết bảng tính lại vào thứ Hai. XP ở bảng ghi là "XP đã kiếm" để không nhầm với số XP còn lại.
- AC-111: Khi xem huy hiệu, thì đã đạt và chưa đạt phân biệt bằng chữ, không chỉ bằng màu; huy hiệu chưa đạt có tiến độ như "3/7 ngày".
- AC-112: Khi đổi ngôn ngữ, thì tên huy hiệu, tên hoạt động, ngày và số hiện theo ngôn ngữ đó. Không hiện `title` tiếng Anh từ máy chủ.
- AC-113: Khi xem hoạt động, thì các dòng nhóm theo ngày, ngày hiện đúng như API trả ở mọi múi giờ của trình duyệt. Còn dữ liệu thì có nút "Xem thêm", hết thì ẩn nút.
- AC-114: Khi học xong một phiên rồi mở trang, thì hạng, huy hiệu và hoạt động đã cập nhật.
- AC-115: Khi mở form hồ sơ trong Cài đặt, thì có dòng cho biết tên và ảnh đại diện hiện trên bảng xếp hạng.
- AC-116: Khi dùng ở 375 px với tên dài 100 ký tự, hoặc chỉ dùng bàn phím, thì không tràn ngang và dùng được mọi tab, kỳ và nút.

## Trạng thái giao diện

| Nơi | Đang tải | Rỗng | Lỗi | Không có quyền |
| --- | --- | --- | --- | --- |
| Bảng xếp hạng | Skeleton đúng số cột; đổi trang thì giữ dữ liệu cũ tới khi có dữ liệu mới | Kỳ chưa có ai: câu ngắn và nút đi học. Trang vượt quá số trang: về trang 1 | Trạng thái lỗi hiện có, nút thử lại | 401 về đăng nhập |
| Huy hiệu | Skeleton đúng lưới | Không có huy hiệu nào từ API: câu ngắn. Chưa đạt cái nào thì vẫn hiện đủ lưới | Như trên | Như trên |
| Hoạt động | Skeleton dòng; "Xem thêm" có trạng thái chờ | Câu ngắn và nút đi học | Lỗi khi tải thêm: giữ phần đã có, cho thử lại | Như trên |

## Hướng làm bắt buộc

- BE: làm sau khi ENG-BE-02 đã commit, vì cùng sửa cách ghi XP và aggregate hồ sơ. Cộng `totalXpEarned` tại đúng chỗ đang cộng `totalPoints`, không thêm chỗ ghi thứ hai.
- BE: điều kiện huy hiệu nằm ở một danh sách trong `CTX/progress/domain`; cả việc mở khóa và API tiến độ đọc từ đó.
- BE: truy vấn đi qua port và repository (`D-24`); bỏ `DataSource` khỏi handler. Đầu tuần và đầu ngày dùng chung hàm ngày với bản đồ hoạt động.
- BE: thêm index cho truy vấn tuần theo `activities.timestamp`; xóa index xếp hạng cũ nếu không còn dùng. Xóa `UserBadge` vì không nơi nào dùng.
- FE: đặt ở `WEB/features/achievements`, đường dẫn `/achievements` thêm vào `RouteEnum`. Sửa `WEB/services/progress` theo hợp đồng: `pagingMapper` cho danh sách, `toI18nString` cho huy hiệu, thêm khóa truy vấn dưới `progressKeys.all`.
- FE: bỏ các giá trị enum không còn dùng. Loại hoạt động lạ hiện tên chung "Hoạt động học tập", không đổi thành loại khác.
- FE: dùng `segmented-tabs`, `table`, `avatar`, `badge` có sẵn trong uikit. Chữ dùng lại nhóm `Gamification`, xóa khóa không dùng.
- UI: mỗi tab một nội dung, không thẻ lồng thẻ, không số đếm cạnh tiêu đề.

## Ảnh hưởng tính năng cũ

- Ba API đổi cấu trúc phản hồi. FE hiện không có màn hình nào gọi.
- Điều kiện `XP_1000` và `XP_5000` chuyển từ XP còn lại sang XP đã kiếm: có người đạt sớm hơn, không ai mất huy hiệu.
- Số XP ở tổng quan và khi mua lượt đóng băng vẫn là XP còn lại, không đổi.
- SEED-08: dữ liệu demo đang dùng loại hoạt động và mã huy hiệu không tồn tại (`TOEIC_TEST_TAKEN`, `FIRST_LESSON_DONE`); phải thay và đặt `totalXpEarned` khớp với hoạt động.

## Quyết định

Ngày 2026-12-24, BA chốt: `D-61` đến `D-66` trong `decisions.md`. `D-63` cần chủ xác nhận nhưng không chặn việc.
