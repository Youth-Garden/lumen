# Phong cách ảnh minh họa Lumen (IMG-01)

Ngày 2026-12-24. Vai UI. Theo `D-34`, `D-49` và IMG-01 đến IMG-04 trong `backlog.md`.
Trạng thái: hướng chính là **SVG vẽ tay**. Đã có đủ 20 ảnh thử; ảnh 07 cần vẽ lại trước khi QA chấm.

## 1. Kết luận

| Loại ảnh | Cách làm | Ghi chú |
| --- | --- | --- |
| Từ gọi tên đồ vật, đồ ăn, xe cộ, cây và con vật dễ nhận | SVG | Theo mục 3 |
| Chủ đề | SVG | Một vật chính, một vật phụ có liên quan rõ |
| Bìa thư mục | SVG, ghép từ hình của các chủ đề bên trong | Chưa thử. Chừa một phần ba dưới bên trái cho tên thư mục |
| Trạng thái rỗng | SVG, nền trong suốt | |
| Logo, favicon, icon | SVG vẽ tay | Theo `D-49` |
| Vật ở mục 1.1 | Để trống, hoặc ảnh có giấy phép cho dùng lại kèm tác giả | Theo phần dự phòng của `D-34` |

**Vì sao đổi sang SVG:** Antigravity hết hạn mức ngay trong đợt thử và chưa rõ điều khoản dùng ảnh. SVG đúng mã màu, sửa được từng phần, nhẹ (0,9 đến 2,0 KB mỗi file), không phụ thuộc hạn mức và không vướng điều khoản của công cụ tạo ảnh.
**Đổi lại:** mỗi ảnh phải vẽ và xem riêng, nên số ảnh phụ thuộc công vẽ, không phụ thuộc hạn mức. Làm theo thứ tự từ có tần suất cao trước.

### 1.1 Vật không nên vẽ SVG

| Nhóm | Ví dụ | Vì sao |
| --- | --- | --- |
| Chỉ khác nhau ở chất liệu hoặc bề mặt | wool, cotton, leather, silk, sand | Mảng phẳng không diễn tả được chất liệu |
| Giống loài gần nhau | trout và salmon, crow và raven | Người học không phân biệt được, dễ học sai |
| Món ăn không có hình riêng | soup, sauce, rice, porridge | Nhìn giống nhau khi thu nhỏ |
| Cảm xúc và nét mặt | jealous, proud, nervous | Phong cách này không vẽ nét mặt |
| Hành động cần nhiều bước hoặc tư thế phức tạp | negotiate, dance, wrestle | Dáng người dễ sai, một khung hình không đủ nghĩa |
| Địa danh, công trình hoặc sản phẩm có thật | tên thành phố, tượng đài, thương hiệu | Cần đúng chi tiết và có thể vướng quyền |
| Từ trừu tượng | reason, freedom, quality | Không cần ảnh, theo `D-34` |

Phép thử nhanh: mô tả hình bằng một câu mà không nhắc từ đó. Nếu câu đó hợp với hai từ trong bộ thì để trống.

### 1.2 Nhận xét bộ 18 ảnh SVG

UI xem `svg18/sheet.png` ở 256, 64 và 40 px, trên hai nền. **Đạt về phong cách.** Đây là nhận xét của UI; QA vẫn chấm độc lập theo mục 6.

| Điểm | Nhận xét |
| --- | --- |
| Đồng bộ | Cùng nền, cùng cách đánh khối, cùng bảng màu. Đặt cạnh nhau trông như một bộ |
| 64 px | Cả 18 ảnh nhận ra được |
| 40 px | 02 xe buýt và 16 nhà bếp bị rối vì nhiều chi tiết; các ảnh khác vẫn rõ |
| Dung lượng | WebP 512 px từ 4,5 đến 10,7 KB, dưới mức cho phép |

| Ảnh | Việc cần làm |
| --- | --- |
| 07 Thời gian, lý lẽ | **Vẽ lại.** Khối lập phương không gợi ra ý nào. Đổi thành đồng hồ cát và cán cân |
| 17 doctor | Nên sửa. Mũ phẫu thuật khiến hình nghiêng về "surgeon"; bỏ mũ, để tóc ngắn. Thân bị cắt sát mép dưới, khác các ảnh còn lại |
| 18 swim | Nên sửa. Cánh tay dài quá so với đầu |
| 16 kitchen | Chấp nhận. Bỏ bớt núm bếp và tay nắm nếu vẽ lại |

## 2. So ảnh thử đầu tiên

Cùng một prompt, từ "umbrella". Ảnh ở `C:/Users/Tran Hoang Quan/orca/lumen-image-trial/`, ngoài repo.

| Tiêu chí | Antigravity | Claude (SVG) |
| --- | --- | --- |
| Rõ ở 64 px và 40 px | Đạt, múi vàng và xanh tách rõ | Đạt, nhưng vòng tròn nền làm chiếc ô nhỏ lại |
| Đúng vật | Tốt, có mặt trong của ô. Lỗi nhỏ: nước bắn dưới tay cầm dù không có mặt đất | Đúng, đơn giản hơn |
| Nền sáng | Hợp | Hợp |
| Nền tối | Là ô vuông sáng, dùng được khi bo góc | Bản thử cũng có nền; bỏ nền được |
| File gốc | JPEG 1024×1024, 357 KB, nền đặc | SVG 2,1 KB; PNG 1024 px 16 KB |
| WebP 512×512, chất lượng 82 | 7,2 KB | 5,5 KB |
| Đồng bộ cả bộ | Chưa biết, mới có một ảnh | Chưa biết, mới có một ảnh |
| Vật phức tạp | Chưa thử | Tốn công theo từng hình |

Một ảnh chưa đủ để nói cả bộ đồng nhất. Đợt thử 20 ảnh trả lời câu này.

## 3. Phong cách chung

- **Hình:** phẳng, mảng màu lớn, góc bo mềm, không viền đen, không bóng đổ, không 3D, không chất liệu giấy hay hạt.
- **Đánh khối:** mỗi mảng có tối đa một sắc đậm hơn ở bên phải và một vệt sáng ở bên trái. Không chuyển sắc.
- **Bố cục:** một vật chính ở giữa, chiếm khoảng 65% khung. Tối đa hai chi tiết phụ. Ảnh chủ đề bị cắt tròn nên mọi phần quan trọng nằm trong vòng tròn 75% ở giữa.
- **Góc nhìn:** ngang hoặc chéo nhẹ, giống nhau trong cả bộ.
- **Không có:** chữ, số, logo, cờ, người thật, mặt người chi tiết, bạo lực, nội dung nhạy cảm. Cần có người thì vẽ nhân vật đơn giản, không có nét mặt, không gắn nghề với một giới hay màu da.

| Vai trò | Màu | Ghi chú |
| --- | --- | --- |
| Nền ảnh | `#e6f0fd` | Một màu phẳng cho mọi ảnh từ và chủ đề |
| Chính | `#66abff`, `#2054a8` | Theo token `--primary` và `--primary-strong` |
| Nhấn | `#ffb422` | Màu ánh sáng, cùng hệ với logo |
| Phụ | `#2a9d8f` | Cây, nước, vật cần tách khỏi màu xanh dương |
| Nét tối | `#002757` | Chi tiết nhỏ, thay cho đen |
| Sáng | `#ffffff` | Mảng sáng trong vật |

Vật có màu quen thuộc thì giữ màu thật, ví dụ táo đỏ. Đúng nghĩa quan trọng hơn đúng bảng màu.
Bộ SVG dùng đúng các mã màu trên. Màu thật của vật và sắc đậm đi kèm:

| Vật | Màu | Sắc đậm |
| --- | --- | --- |
| Đỏ (táo, tim) | `#e8504f` | `#c93c42` |
| Gỗ, bánh, lông vật | `#e3ab70`, `#c9854a` | `#a66633`, `#7a4a28` |
| Da người | `#d99a6c` | `#c28254` |
| Xanh dương | `#66abff` | `#4389e0` |
| Vàng | `#ffb422` | `#e8960c` |
| Xanh lá | `#2a9d8f` | `#1f7d72` |

Ảnh có người đang dùng cùng một màu da. Khi vẽ nhiều ảnh nghề nghiệp, thay đổi màu da và dáng người giữa các ảnh.

Trong app: ảnh từ bo góc `rounded-2xl`, ảnh chủ đề cắt tròn. Không thêm viền hay hộp nền. Theme tối dùng cùng file.

## 4. Kích thước và dung lượng

Theo BA. Tất cả là WebP, riêng SVG gốc của trạng thái rỗng giữ lại để sửa.

| Loại | Kích thước | Tối đa | Nơi lưu trong `frontend/apps/web/public/images/` |
| --- | --- | ---: | --- |
| Từ | 512×512 | 40 KB | `vocabulary/words/<tu>.webp` |
| Chủ đề | 512×512 | 60 KB | `vocabulary/topics/<slug>.webp` |
| Bìa thư mục | 1200×675 | 120 KB | `vocabulary/folders/<slug>.webp` |
| Trạng thái rỗng | Cạnh dài tối đa 800 | 80 KB | `common/<ten>.webp`, nền trong suốt |

File SVG là nguồn, lưu trong repo để sửa; app dùng bản WebP xuất ra ở chất lượng 82. Vượt dung lượng thì hình quá nhiều chi tiết, vẽ lại.
Ước tính theo ảnh thử: 300 từ và 100 chủ đề khoảng 3 đến 8 MB, dưới mức 40 MB.

## 5. Mẫu mô tả hình

Phần này viết cho công cụ tạo ảnh. Khi vẽ SVG, dùng cùng nội dung làm đề bài: vật chính, vật phụ, bố cục, màu và điều cấm.

Chỉ thay phần trong `{}`. Không đưa tên app, tên người hay thông tin riêng vào prompt.

**Từ**

```text
Flat modern illustration representing the English word "{word}" meaning {short meaning}: {one concrete scene}. One clear subject centered, filling about 65% of the frame, soft rounded shapes, large flat color areas, no outlines, no shadows, no gradients. Palette: sky blue #66abff, deep blue #2054a8, warm yellow #ffb422, teal #2a9d8f, navy #002757 for small details, white; keep the object's natural color when it matters. Plain solid background #e6f0fd, no texture. No text, no letters, no numbers, no logo, no flags, no realistic people, no faces. Square 1:1.
```

**Chủ đề**

```text
Flat modern illustration for a vocabulary topic about {topic in plain words}: {one main object} with {one or two small related objects}. Keep everything important inside the central circle that covers 75% of the frame, because the image is cropped to a circle. Soft rounded shapes, large flat color areas, no outlines, no shadows, no gradients. Palette: sky blue #66abff, deep blue #2054a8, warm yellow #ffb422, teal #2a9d8f, navy #002757 for small details, white. Plain solid background #e6f0fd, no texture. No text, no letters, no numbers, no logo, no flags, no realistic people, no faces. Square 1:1.
```

**Bìa thư mục**

```text
Flat modern wide illustration about {folder theme in plain words}: {two or three related objects} grouped in the upper right. Keep the lower left third simple and empty, because white text is placed there. Soft rounded shapes, large flat color areas, no outlines, no gradients. Palette: deep blue #2054a8 as the main background, sky blue #66abff, warm yellow #ffb422, teal #2a9d8f, white. No text, no letters, no numbers, no logo, no flags, no realistic people, no faces. Wide 16:9.
```

**Trạng thái rỗng:** Claude vẽ SVG, `viewBox` 400×300, nền trong suốt, một vật chính và tối đa hai chi tiết. Chỉ dùng màu ở mục 3, không dùng `#002757` hay `#ffffff` làm mảng tiếp giáp nền trang vì sẽ chìm ở một trong hai theme.

## 6. Đợt thử 20 ảnh

Chủ đề lấy từ cấu hình seed, có cả hai chủ đề trừu tượng vì đó là loại dễ hỏng nhất.
Phần "Hình" được điền vào mẫu ở mục 5.

| # | Loại | Tên | Hình (tiếng Anh, đưa vào prompt) | Cách làm |
| ---: | --- | --- | --- | --- |
| 1 | Chủ đề | Cooking, Kitchen Tools & Recipes | a cooking pot with a wooden spoon and a carrot | SVG |
| 2 | Chủ đề | Commuting, Vehicles & Transit | a city bus with a small bus stop sign without text | SVG |
| 3 | Chủ đề | Body, Physical Health & Medicine | a stethoscope around a simple heart | SVG |
| 4 | Chủ đề | Seasons, Weather & Landscapes | a sun behind a cloud over two hills | SVG |
| 5 | Chủ đề | Music, Instruments & Fine Arts | an acoustic guitar with a paint palette | SVG |
| 6 | Chủ đề | Supply Chain & Warehousing | stacked boxes on a hand truck | SVG |
| 7 | Chủ đề, trừu tượng | Time, Probability & Reason | an hourglass with a balance scale | SVG |
| 8 | Chủ đề, trừu tượng | Casual Greetings & Social Openers | two overlapping empty speech bubbles and a waving hand | SVG |
| 9 | Từ | apple | one red apple with a green leaf | SVG |
| 10 | Từ | umbrella | one open umbrella with three rain drops | SVG |
| 11 | Từ | bicycle | one bicycle seen from the side | SVG |
| 12 | Từ | dog | one sitting dog seen from the side | SVG |
| 13 | Từ | key | one door key | SVG |
| 14 | Từ | bridge | one arched bridge over a river | SVG |
| 15 | Từ | bread | one loaf of bread with two slices | SVG |
| 16 | Từ, nơi chốn | kitchen | a kitchen counter with a stove and a sink | SVG |
| 17 | Từ, người | doctor | a simple faceless figure in a white coat with a stethoscope | SVG |
| 18 | Từ, hành động | swim | a simple faceless swimmer moving through waves | SVG |
| 19 | Rỗng | Không có từ cần ôn | một chồng thẻ đã xếp gọn, dấu tích và mặt trời nhỏ | SVG |
| 20 | Rỗng | Chưa có thông báo | một chiếc chuông đang nghỉ và hai chấm sáng | SVG |

Khi chạy lô, DATA đối chiếu mười từ trên với bộ từ đã nạp; từ nào không có thì ảnh chỉ dùng cho đợt thử.

**Đã có:** ảnh 1 đến 18 ở `lumen-image-trial/svg18/`, ảnh 19 và 20 ở `lumen-image-trial/claude/`. Mỗi ảnh có SVG và WebP. Ghi đường dẫn, cách làm, mô tả hình, ngày, SHA-256 và người đã xem vào manifest theo IMG-01.

**QA chấm từng ảnh, đạt khi đủ cả sáu ý.** Cả đợt đạt khi có ít nhất 18/20.
1. Người không biết trước từ vẫn nói được vật trong ảnh; với chủ đề, nói được lĩnh vực.
2. Nhận ra ở 64 px. Ảnh chủ đề kiểm sau khi cắt tròn.
3. Không có chữ, số, logo, cờ hay chi tiết vô lý.
4. Đặt trên `#fcfdfe` và `#131926` (màu `--card` hai theme) đều rõ.
5. Đặt cạnh các ảnh khác thì cùng nền, cùng kiểu mảng màu, cùng độ chi tiết.
6. Đúng kích thước, định dạng và dung lượng.

## 7. Kiểm kê ảnh đang dùng

Nguồn được tìm trong lịch sử git, metadata của file và tài liệu repo. Ảnh PNG không có metadata về tác giả hay công cụ, commit không ghi nguồn. Theo quy tắc của BA, không rõ nguồn thì thay.

| Ảnh | Dùng ở | Nguồn, giấy phép | Kết luận |
| --- | --- | --- | --- |
| `logo.png`, `icons/icon-192x192.png`, `icons/icon-512x512.png` (ba file giống hệt nhau, 672 px) | Logo, favicon, manifest, ảnh chia sẻ | Không rõ | Thay ở BRAND-02 |
| `images/common/completed.png` | Cuối phiên học | Không rõ | Thay |
| `images/common/empty-state.png` | Trang không tìm thấy | Không rõ | Thay |
| `images/common/error-state.png` | Trang lỗi | Không rõ | Thay |
| `images/common/streak.png`, `streak-freeze.png`, `longest-streak.png` | Chuỗi ngày học | Không rõ | Thay |
| `images/plants/*` (7 file) | Mức nhớ của từ | Không rõ | Thay cả bộ cùng lúc, giữ ý "hạt thành cây" |
| `home/how-it-works/step1.svg` đến `step4.svg` | Không nơi nào dùng | Không rõ | Xóa |
| 98 URL Cloudinary trong `ngsl-datasets.config.ts` | Bìa thư mục và chủ đề hệ thống | 96 file tên `photo_<mã>` theo kiểu Unsplash, 2 file `topic_fallback`. Không ghi tác giả | Thay ở IMG-02 |
| 4 URL Unsplash trong `ngsl-seeder.service.ts` | Bìa thư mục | Unsplash, không ghi tác giả | Thay ở IMG-02 |
| 12 URL Unsplash trong `material-data.ts` | Bài nghe chép | Unsplash, không ghi tác giả | Thay khi làm bộ dữ liệu nghe chép |
| Ảnh bìa và ảnh đại diện từ `api.dicebear.com` (`packages/utils/src/avatar.ts`) | Thư mục tự tạo, người dùng chưa có ảnh | DiceBear; giấy phép tùy từng kiểu, chưa kiểm | Thay hoặc tự phục vụ: ngắt mạng ngoài thì mất ảnh, và mã thư mục bị gửi ra dịch vụ ngoài. Cần BA thêm việc |
| Cờ, logo Google, icon | Toàn app | Bộ icon trong `packages/uikit` | Giữ, không phải ảnh minh họa |

## 8. Ghi với người dùng

Trang "Nguồn dữ liệu" có câu: "Ảnh minh họa từ vựng được tạo bằng AI." Bản tiếng Anh: "Vocabulary illustrations are AI-generated."
