# Quyết định của BA

Ngày chốt: 2026-12-24. Người chốt: BA, theo ủy quyền của chủ dự án khi chủ không theo dõi.

## Phạm vi

### D-01. Lumen "hoàn thành" gồm những gì?

- **Chọn:** các tính năng README gốc nêu và tài liệu trong `documents/features/`. Để lại sau: kiểm tra đầu vào, ngữ pháp, đọc hiểu, đề thi thử, trắc nghiệm riêng, nói và viết với AI, thanh toán, ứng dụng di động, trang quản trị.
- **Vì sao:** README gọi Lumen là nền tảng học từ vựng. Các phần kia chỉ có trong `01-product-idea.md` hoặc README của web; code cũ của chúng đã bị chủ động gỡ (`bfb964f` ở frontend, `a5c74bc` ở backend). Làm lại cần nội dung có bản quyền hoặc dịch vụ trả phí.
- **Đảo lại:** thêm mục vào backlog và viết đặc tả riêng. Không có gì bị xóa.

### D-02. Có làm lại nghe chép không, dù FE đã bị gỡ?

- **Chọn:** có, ở P2.
- **Vì sao:** README gốc vẫn ghi đây là tính năng chính và backend vẫn còn API. Đây là quyết định dễ gây tranh cãi nhất, chủ nên xem lại khi quay về.
- **Đảo lại:** bỏ FEAT-02, FEAT-03, SEED-03 và xóa mục này khỏi README. Quyết trước khi bắt đầu FEAT-02 thì không tốn công.

### D-03. Thứ tự ưu tiên?

- **Chọn:** nền chạy được, dữ liệu mẫu song song với sửa lỗi, tính năng dở dang, giao diện, cổng hoàn thành. Lỗi quyền và mất kết quả học nằm trong P1.
- **Vì sao:** đúng thứ tự chủ giao; làm tính năng trên lõi học đang sai sẽ phải làm lại.
- **Đảo lại:** đổi thứ tự trong `backlog.md`.

### D-04. Dùng thuật toán ôn nào?

- **Chọn:** SRS tự viết theo `documents/srs-specification.md`. Sửa README bỏ `ts-fsrs`.
- **Vì sao:** code và dữ liệu tiến độ đã theo đặc tả này; `ts-fsrs` không được dùng ở đâu.
- **Đảo lại:** cần đặc tả mới và chuyển đổi dữ liệu tiến độ.

## Sửa lệch FE/BE

### D-05. Cập nhật hồ sơ dùng `PUT` hay `POST`?

- **Chọn:** `PUT`, sửa ở FE.
- **Vì sao:** đây là thao tác sửa và backend đã công bố `PUT`.
- **Đảo lại:** đổi decorator ở backend và lời gọi ở FE.

### D-06. Ô ảnh đại diện hoặc số điện thoại để trống nghĩa là gì?

- **Chọn:** gỡ giá trị; FE gửi `null`. Chuỗi rỗng là không hợp lệ.
- **Vì sao:** phân biệt rõ "không đổi" với "gỡ bỏ" và giữ kiểm tra URL.
- **Đảo lại:** cho DTO tự đổi chuỗi rỗng thành `null`.

### D-07. Có giữ số điện thoại không?

- **Chọn:** giữ, trả về trong API và cho sửa trong form hồ sơ.
- **Vì sao:** cột, DTO và kiểu dữ liệu FE đã có, chỉ thiếu phần trả về.
- **Đảo lại:** bỏ ô nhập và trường trong phản hồi.

### D-08. Ai được sửa kho từ chung?

- **Chọn:** chỉ `ADMIN`.
- **Vì sao:** một người dùng thường có thể xóa từ của mọi người.
- **Đảo lại:** gỡ `@Roles` ở ba API.

### D-09. Ai được thêm thẻ vào thư mục?

- **Chọn:** chỉ người tạo thư mục. `ADMIN` không có ngoại lệ; thư mục hệ thống được cập nhật bằng seed.
- **Vì sao:** cùng quy tắc với gỡ thẻ, sửa và xóa thư mục.
- **Đảo lại:** thêm điều kiện vai trò trong handler.

### D-10. Thư mục riêng của người khác trả 403 hay 404?

- **Chọn:** 404. Thư mục hệ thống trả 403 khi cố sửa, vì ai cũng thấy nó.
- **Vì sao:** 403 cho biết thư mục đó có tồn tại. API chi tiết thư mục đã trả 404.
- **Đảo lại:** đổi mã lỗi trong handler.

### D-11. Xử lý hai đường dẫn không hoạt động thế nào?

- **Chọn:** bỏ `folders/:id/flashcards` và `flashcards/due`.
- **Vì sao:** chưa từng hoạt động, FE không gọi, và quy tắc dự án cấm bí danh tương thích.
- **Đảo lại:** dùng `@Get([...])` với nhiều đường dẫn.

### D-12. Một thẻ lỗi trong lô ôn thì sao?

- **Chọn:** không ghi cả lô.
- **Vì sao:** FE giữ được toàn bộ kết quả và gửi lại mà không ghi trùng.
- **Đảo lại:** trả danh sách thẻ lỗi và ghi phần còn lại.

### D-13. `limit` tối đa là bao nhiêu?

- **Chọn:** 500.
- **Vì sao:** đây là mức cao nhất FE đang dùng (`topic-detail-page.tsx:129`).
- **Đảo lại:** đổi hằng số. Muốn giảm thì FE phải tải theo trang trước.

## Lõi học tập

### D-14. Ôn đúng trước hạn được tính thế nào?

- **Chọn:** vẫn tính là hoạt động và có XP, nhưng không đổi cấp, điểm hay hạn ôn. Trả lời sai thì luôn bị trừ.
- **Vì sao:** đặc tả SRS chỉ công nhận lần ôn khi đã đến hạn, nhưng không nói rõ trường hợp ôn sớm.
- **Đảo lại:** bỏ điều kiện trong `user-progress.aggregate.ts`.

### D-15. Ôn đúng hạn nhưng chưa đủ lần để lên cấp thì hẹn khi nào?

- **Chọn:** hiện tại cộng khoảng cách của cấp hiện tại.
- **Vì sao:** code hiện không dời hạn, nên từ vẫn báo cần ôn ngay sau khi vừa ôn đúng. Đặc tả không nêu.
- **Đảo lại:** sửa cùng chỗ với D-14.

### D-16. Khi nào một từ được tính là "đã học"?

- **Chọn:** từ cấp 1 trở lên.
- **Vì sao:** đặc tả cần 6 lần đúng để lên cấp 1, còn truy vấn đang tính từ 5 lần. Số "đã học" của một số người có thể giảm nhẹ.
- **Đảo lại:** trả lại điều kiện trong bốn truy vấn.

### D-17. Mức tối đa của lượt đóng băng chuỗi?

- **Chọn:** 5 lượt, giá 500 XP, áp dụng cả khi mua.
- **Vì sao:** theo tài liệu tính năng. Người đang có hơn 5 lượt được giữ nguyên.
- **Đảo lại:** đổi hằng số.

## Dữ liệu mẫu

### D-18. Seed có được xóa dữ liệu cũ không?

- **Chọn:** không. Seed chỉ thêm hoặc cập nhật dữ liệu hệ thống và từ chối chạy ở production.
- **Vì sao:** `seed.ts` hiện xóa toàn bộ người dùng và tiến độ.
- **Đảo lại:** thêm lệnh xóa riêng chỉ cho local.

### D-19. Nội dung lấy từ đâu?

- **Chọn:** chỉ dùng nguồn có giấy phép cho phép và ghi rõ nguồn. Dữ liệu cuối cùng lưu trong repo để dựng lại được, không tải lúc chạy. Nguồn cụ thể chờ báo cáo.
- **Vì sao:** bản hiện tại tải từ web lúc chạy và dùng dịch vụ dịch, giọng đọc chưa rõ quyền sử dụng.
- **Đảo lại:** đổi nguồn trong tài liệu dữ liệu rồi chạy lại seed.

## Mặc định kỹ thuật

BA đồng ý với các mặc định ở cuối `projects/lumen.md`.

| Mã | Chọn | Vì sao | Đảo lại |
| --- | --- | --- | --- |
| D-20 | Hook trả dữ liệu đã bóc; service trả `BaseResponse` | Component không phải biết cấu trúc phản hồi | Đổi từng hook |
| D-21 | `useRouter` lấy từ `@/shared/i18n/routing` | Giữ đúng ngôn ngữ khi chuyển trang | Đổi import |
| D-22 | Mapper FE mới nhận `raw: any` như code đang có; không sửa hàng loạt. Ngoại lệ này không áp dụng cho backend | Theo mẫu sẵn có, giảm thay đổi ngoài phạm vi | Lập mục dọn kiểu riêng |
| D-23 | DTO phản hồi mới theo kiểu của context chứa nó | Mỗi context đang nhất quán nội bộ | Lập mục chuẩn hóa riêng |
| D-24 | Handler `progress` mới đi qua port và repository | Đúng DDD của dự án | Không nên đảo |
| D-25 | Local: FE 3000, BE 8080 | Khớp cả hai file env mẫu, tránh trùng cổng | Sửa env mẫu và README |
| D-26 | Thêm lệnh `db:up` | README đã hướng dẫn lệnh này nhưng chưa có | Sửa README thay cho thêm lệnh |
| D-27 | Giữ cách trả token trong body | Đổi sang cookie ảnh hưởng toàn bộ đăng nhập, không phải lỗi | Lập mục bảo mật riêng |
| D-28 | Không chạy migration, seed hay deploy lên production | Chủ yêu cầu chỉ làm local | Chủ tự duyệt và chạy |
