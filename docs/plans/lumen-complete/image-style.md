# Phong cách ảnh minh họa Lumen (IMG-01)

Ngày 2026-12-24. Vai UI. Theo `D-34`, `D-49` và IMG-01 đến IMG-04 trong `backlog.md`.
Trạng thái: đã so công cụ, chốt phong cách và danh sách thử. Ảnh 19, 20 đã vẽ; ảnh 1 đến 18 đang được làm.

**Cập nhật cùng ngày:** Antigravity hết hạn mức khi chạy đợt thử. Theo `D-34`, 18 ảnh còn lại chuyển sang SVG vẽ tay ở một session khác. Phong cách, bố cục, kích thước và tiêu chí chấm bên dưới vẫn áp dụng; phần prompt dùng làm mô tả hình.

## 1. Kết luận

| Loại ảnh | Cách làm | Vì sao |
| --- | --- | --- |
| Ảnh từ, ảnh chủ đề | Antigravity | Khoảng 10 giây một ảnh, hình đúng vật, đủ sức làm hàng trăm ảnh |
| Ảnh bìa thư mục | Antigravity | Như trên. Chưa thử tỉ lệ ngang; nếu công cụ chỉ ra ảnh vuông thì cắt từ ảnh vuông |
| Trạng thái rỗng | SVG do Claude vẽ | Cần nền trong suốt và đúng mã màu ở hai theme; số lượng ít |
| Logo, favicon, icon | SVG vẽ tay | Theo `D-49` |

Copilot không so được vì không có công cụ tạo ảnh.
**Điều khoản dùng ảnh của Antigravity: chưa xác minh.** Công cụ không hiện điều khoản. Cần kiểm trước khi phát hành ảnh ra ngoài.

## 2. So ảnh thử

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
Bảng màu này khác ảnh ô đã thử (xanh ngọc, vàng, trắng ngà), nên kết quả màu phải kiểm lại ở đợt 20 ảnh. Công cụ có thể lệch vài đơn vị so với mã màu; lệch nhìn thấy được khi đặt cạnh nhau là lỗi.

Trong app: ảnh từ bo góc `rounded-2xl`, ảnh chủ đề cắt tròn. Không thêm viền hay hộp nền. Theme tối dùng cùng file.

## 4. Kích thước và dung lượng

Theo BA. Tất cả là WebP, riêng SVG gốc của trạng thái rỗng giữ lại để sửa.

| Loại | Kích thước | Tối đa | Nơi lưu trong `frontend/apps/web/public/images/` |
| --- | --- | ---: | --- |
| Từ | 512×512 | 40 KB | `vocabulary/words/<tu>.webp` |
| Chủ đề | 512×512 | 60 KB | `vocabulary/topics/<slug>.webp` |
| Bìa thư mục | 1200×675 | 120 KB | `vocabulary/folders/<slug>.webp` |
| Trạng thái rỗng | Cạnh dài tối đa 800 | 80 KB | `common/<ten>.webp`, nền trong suốt |

Chuyển từ ảnh gốc bằng WebP chất lượng 82. Vượt dung lượng thì giảm dần tới 70; vẫn vượt thì hình quá nhiều chi tiết, tạo lại. Giữ ảnh gốc ngoài repo.
Ước tính theo ảnh thử: 300 từ và 100 chủ đề khoảng 3 đến 8 MB, dưới mức 40 MB.

## 5. Mẫu prompt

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
| 1 | Chủ đề | Cooking, Kitchen Tools & Recipes | a cooking pot with a wooden spoon and a carrot | Antigravity |
| 2 | Chủ đề | Commuting, Vehicles & Transit | a city bus with a small bus stop sign without text | Antigravity |
| 3 | Chủ đề | Body, Physical Health & Medicine | a stethoscope around a simple heart | Antigravity |
| 4 | Chủ đề | Seasons, Weather & Landscapes | a sun behind a cloud over two hills | Antigravity |
| 5 | Chủ đề | Music, Instruments & Fine Arts | an acoustic guitar with a paint palette | Antigravity |
| 6 | Chủ đề | Supply Chain & Warehousing | stacked boxes on a hand truck | Antigravity |
| 7 | Chủ đề, trừu tượng | Time, Probability & Reason | an hourglass with one plain die without dots | Antigravity |
| 8 | Chủ đề, trừu tượng | Casual Greetings & Social Openers | two overlapping empty speech bubbles and a waving hand | Antigravity |
| 9 | Từ | apple | one red apple with a green leaf | Antigravity |
| 10 | Từ | umbrella | one open umbrella with three rain drops | Antigravity |
| 11 | Từ | bicycle | one bicycle seen from the side | Antigravity |
| 12 | Từ | dog | one sitting dog seen from the side | Antigravity |
| 13 | Từ | key | one door key | Antigravity |
| 14 | Từ | bridge | one arched bridge over a river | Antigravity |
| 15 | Từ | bread | one loaf of bread with two slices | Antigravity |
| 16 | Từ, nơi chốn | kitchen | a kitchen counter with a stove and a sink | Antigravity |
| 17 | Từ, người | doctor | a simple faceless figure in a white coat with a stethoscope | Antigravity |
| 18 | Từ, hành động | swim | a simple faceless swimmer moving through waves | Antigravity |
| 19 | Rỗng | Không có từ cần ôn | một chồng thẻ đã xếp gọn, dấu tích và mặt trời nhỏ | Claude, SVG |
| 20 | Rỗng | Chưa có thông báo | một chiếc chuông đang nghỉ và hai chấm sáng | Claude, SVG |

Ảnh 10 dùng để so trực tiếp với ảnh đã thử khi đổi bảng màu.
Khi chạy lô, DATA đối chiếu mười từ trên với bộ từ đã nạp; từ nào không có thì ảnh chỉ dùng cho đợt thử.

**Cách chạy:** tạo lần lượt trong cùng một phiên, mỗi ảnh tối đa 3 lần. Ghi prompt nguyên văn, ngày, SHA-256 và số lần tạo. Hết hạn mức thì dừng, giữ phần đã có.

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
