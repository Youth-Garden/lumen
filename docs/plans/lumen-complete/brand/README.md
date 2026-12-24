# Ba hướng logo Lumen (BRAND-01)

**BA đã chọn hướng B.** Bộ file dùng thật và hướng dẫn cho FE ở `final/`.

Ngày 2026-12-24. Vai UI vẽ, BA chọn theo `D-49`. Xem nhanh: `comparison.png` (có logo hiện tại) và `comparison-16px-zoom.png` (phóng to từ 16 px).

Mỗi thư mục có `symbol-*.svg` (biểu tượng) và `full-*.svg` (có tên), bản `light`, `dark`, `mono`; ảnh xem trước 16, 32, 192 px cho nền sáng và tối. Tất cả là SVG tự vẽ; chữ "Lumen" vẽ bằng nét nên không cần phông.

## Ba hướng

| Hướng | Ý tưởng | 16 px | Một màu | Rủi ro trùng |
| --- | --- | --- | --- | --- |
| **A. Chim cánh cụt** (`a-chim-canh-cut/`) | Giữ chú chim đọc sách của logo cũ, vẽ phẳng và sáng hơn để không chìm trên nền tối. | Thấy mặt chim, mất hình quyển sách | Nhận ra được, nhiều chi tiết nhỏ | Trung bình |
| **B. Trang sáng** (`b-trang-sang/`) | Chữ L là gáy sách mở, ôm một phần tư mặt trời: mở trang là thấy sáng. | Rõ nhất, hai khối tách bạch | Rõ | Thấp đến trung bình |
| **C. Lời nảy mầm** (`c-loi-nay-mam/`) | Bong bóng lời nói có mầm cây: từ mới lớn dần thành lời nói. | Thấy bong bóng, mầm cây nhòe | Nhận ra được | Trung bình, bong bóng lời nói rất phổ biến |

## Khuyến nghị: B

Theo thứ tự tiêu chí của `D-49`:

1. **16 px:** B hơn rõ. A mất quyển sách, C mất mầm cây.
2. **Không giống bên khác:** không thấy hình trùng với B. Có một bên chung ý tưởng, xem bảng dưới.
3. **Hợp nghĩa:** B nói được cả sách và ánh sáng. C hợp với học từ nhưng không nói về ánh sáng. A chỉ nói về đọc.
4. **Một màu, hai nền:** cả ba dùng được, B ít chi tiết nhất.
5. **Hợp `#66abff`:** cả ba dùng màu này trên nền tối và `#2054a8` trên nền sáng.

Điều mất khi chọn B: bỏ nhân vật chim đang có. Muốn giữ sự thân thiện thì chọn A.

## Đã so với những bên nào

| Bên | Cách kiểm | Kết quả |
| --- | --- | --- |
| [Lumen Learning](https://www.lumenlearning.com/about/) (học liệu đại học) | Xem logo | Chữ đen, chữ M lượn sóng. Không giống hình cả ba. **Trùng tên**, xem bên dưới |
| [Lumen Labs](https://contra.com/p/NBQBPUrW-lumen-labs) (dự án thiết kế thương hiệu) | Xem logo | Chữ L tạo từ năm tia sáng tỏa từ góc. Cùng ý "L và ánh sáng" với B, hình khác: B là chữ L liền và một khối tròn, không có tia |
| [Lumen Technologies](https://logotyp.us/logo/lumen/) (viễn thông) | Đọc mô tả trong kết quả tìm | Logo chữ, không thấy giống |
| [RoxyPenguin](https://apps.apple.com/us/app/id1246985501) (học từ vựng), Penguin Readers | Đọc kết quả tìm | Cùng dùng chim cánh cụt với A |
| Duolingo, Memrise | So theo hiểu biết chung, chưa mở logo hiện tại | Không thấy trùng; chim của A khác loài và khác màu với cú của Duolingo |

Đây là kiểm bằng mắt và tìm web, không phải tra cứu nhãn hiệu chính thức.

**Về tên:** `manifest.ts` và một số chỗ khác trong app đang ghi "Lumen Learning", trùng tên một công ty giáo dục đang hoạt động. Đề nghị BRAND-02 chỉ ghi "Lumen". Việc có đổi tên sản phẩm hay không là của chủ.

## Sau khi BA chọn

Dựng bộ file cho BRAND-02: favicon SVG và 16, 32 px; icon 180, 192, 512 px đúng kích thước; bản `maskable` có hình nằm trong vòng tròn 80%; `theme_color` theo bảng màu. Banner, ảnh chia sẻ và ảnh trạng thái rỗng làm sau, theo phần nhận diện trong `ui-direction.md`.
