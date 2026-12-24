# Nhật ký kiểm lại của QA

Mỗi mục ghi commit đã kiểm, kết quả từng tiêu chí và kết luận. Lỗi mới gửi BA qua Lead.

## BUG-01 (QA-B02): cookie `jwta` làm hỏng đăng nhập

**Kết luận: đạt, đề nghị đóng.** Kiểm ngày 24/12/2026 ở backend `428856b`, frontend `db79459`, trên bản clone riêng: web `localhost:23000`, API `localhost:28080`, DB `lumen_verify`.

| Tiêu chí | Kết quả | Bằng chứng |
| --- | --- | --- |
| AC-75 | Đạt | Bearer của A kèm 5 kiểu cookie, gồm `jwta=true` và JWT hợp lệ của B: đều 200 và đúng A. Bốn API khác kèm `jwta=true`: 200 |
| AC-76 | Đạt | Chỉ có cookie chứa JWT hợp lệ, chỉ có cờ, Bearer sai kèm cookie hợp lệ: đều 401 |
| AC-77 | Đạt | Làm mới phiên chỉ với cookie `jwtr`: 401 `AUTH_MISSING_REFRESH_TOKEN`. Đăng xuất chỉ với cookie đó không hủy phiên. Gửi mã qua body hoặc header thì chạy |
| AC-78 | Đạt | Đăng nhập bằng giao diện, mở tổng quan, tải lại: mọi API 200. Token đặt hạn 45 giây; sau khi hết hạn có đúng một lần làm mới phiên, vẫn ở trang tổng quan |
| AC-79 | Đạt | `jwt-authentication.spec.ts`: code cũ 6 trong 9 test đỏ, code mới 9 test xanh |

Tổng quan hiện đúng dữ liệu đã học (chuỗi 1 ngày, mục tiêu 5/15 phút) ở ba tổ hợp: en sáng, vi tối, vi rộng 375 px.

Kiểm chung ở backend `428856b`: 23 bộ, 159 test đạt; `tsc`, eslint và build đạt. `format:check` trên Windows vẫn báo 321 file vì CRLF; bỏ qua kiểu xuống dòng thì không còn file lỗi.

## BASE-02: migration đủ để dựng DB trống

**Kết luận: đạt trên DB trống. Có một lỗi với DB cũ (QA-N01).** Kiểm cùng commit và cùng ngày.

| Tiêu chí | Kết quả | Bằng chứng |
| --- | --- | --- |
| DB trống có đủ bảng và `pg_trgm` | Đạt | 20 bảng, gồm bảng lịch sử migration |
| Chạy lần hai không đổi gì | Đạt | Báo "Database is up to date."; bản dump trước và sau giống nhau |
| File lỗi thì hoàn tác | Đạt | File thử tạo bảng rồi lỗi: mã thoát 1, không còn bảng thử, ba file trước vẫn được ghi |
| File đã chạy bị sửa | Đạt | Dừng, mã thoát 1, nêu tên file. Chỉ đổi CRLF thì không bị coi là sửa |
| Có bảng, chưa có lịch sử | Đạt | Dừng, mã thoát 1, DB không đổi, nêu hai cách xử lý |
| DB khớp entity | Đạt | 19 entity, không có thay đổi nào chờ |
| App không tự đổi bảng | Đạt | Dump trước và sau khi chạy ở `development` và `production` giống nhau. Chưa chạy ở `NODE_ENV` khác |
| Tìm gần đúng | Đạt | `aple` ra `apple`, `budgt` ra `budget` |
| `pnpm run db:up` | Đạt một phần | Chạy cùng lệnh trên bản sao compose đã đổi tên container và cổng: cả hai khỏe. Chưa chạy bản gốc vì máy đã có container trùng tên `lumen_postgres`, `lumen_redis` |
| Không thêm thư viện | Đạt | `package.json` chỉ thêm lệnh |

### QA-N01: `--baseline` bỏ sót `pg_trgm`

- Mức: vừa. Vai: BE.
- Tái hiện: lấy DB do `synchronize` tạo, chạy `pnpm db:migrate --baseline`. Lệnh báo thành công nhưng DB chỉ có `plpgsql` và `uuid-ossp`; toán tử `%` không tồn tại.
- Hậu quả: DB cũ có dữ liệu cần giữ vẫn bị lỗi QA-B03, tìm từ trả 500.
- Mong đợi: sau `--baseline`, DB có `pg_trgm`, hoặc lệnh dừng và nói rõ còn thiếu gì.
