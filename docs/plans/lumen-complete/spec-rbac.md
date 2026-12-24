# Đặc tả: phân quyền theo vai (RBAC) và nhật ký thao tác

Người viết: BA-2, 2026-12-24. Mốc code đã đọc: backend `5495a4e`, frontend `ed15d75`.
Dải số: AC-200 đến AC-249, D-100 đến D-119. Migration: `0009`. Màn hình quản trị nằm ở `spec-admin.md`.

Viết tắt: `BE/` = `backend/src/`, `CTX/` = `backend/src/contexts/`, `WEB/` = `frontend/apps/web/src/`.

## Mục tiêu

Nhiều người cùng quản trị Lumen, mỗi người chỉ làm được phần việc của mình. Backend kiểm quyền ở mọi endpoint. Mọi thao tác ghi của người quản trị đều truy lại được.

## Phạm vi

- Danh mục quyền, vai, gán vai, bốn vai ban đầu.
- Kiểm quyền cho mọi endpoint, gồm cả endpoint đang có.
- Khóa tài khoản: cột dữ liệu và chỗ kiểm tra. API khóa và mở khóa nằm ở `spec-admin.md`.
- Nhật ký thao tác.
- Lệnh tạo admin đầu tiên.
- Bịt hai đường chiếm tài khoản ở phần đăng nhập, vì từ nay một tài khoản bị chiếm có thể là tài khoản admin.

## Ngoài phạm vi

- Giao diện quản trị: `spec-admin.md`.
- Quyền trên từng bản ghi, ví dụ chỉ sửa được một thư mục cụ thể.
- Xác thực hai bước. Đăng nhập vẫn bằng mã gửi email hoặc Google.
- Nhật ký cho thao tác của người học (ôn thẻ, thư mục riêng, hồ sơ của mình).

## Hiện trạng

| Phần | Đang có | Vấn đề |
| --- | --- | --- |
| Vai | Cột `iam_users.role`, enum `USER`, `ADMIN` | Mỗi người một vai, thêm vai phải đổi enum |
| Token | `role` nằm trong access token, sống 15 phút (`JWT_EXPIRES_IN=900`) | Hạ quyền xong, token cũ vẫn có quyền tới 15 phút |
| Guard | `JwtAuthGuard` toàn cục. `RolesGuard` và `@Roles` chỉ gắn ở ba API từ vựng | Endpoint quên gắn thì ai đăng nhập cũng gọi được |
| Tài khoản | Không có trạng thái khóa. `deleted_at` không được kiểm khi đăng nhập | Không chặn được tài khoản lạm dụng |
| Nhật ký | Chỉ có `created_by`, `updated_by` | Không biết đã đổi gì; xóa thì mất dấu |
| Admin đầu tiên | `seed:demo` tạo `admin@lumen.com`, chỉ chạy ở local | Không có cách tạo admin ở môi trường thật |

Hai lỗi đăng nhập đọc thấy trong code, chưa thử với Google thật:

| Lỗi | Bằng chứng | Hậu quả |
| --- | --- | --- |
| Không kiểm token Google được cấp cho ứng dụng nào | `BE/shared/application/services/google-auth.service.ts`: gọi `userinfo` bằng access token do FE gửi, không so `aud`, không xét `email_verified` | Ứng dụng khác mà nạn nhân từng đăng nhập bằng Google có thể dùng token đó để vào Lumen với tư cách nạn nhân |
| Không kiểm loại token | `BE/shared/infrastructure/strategies/jwt.strategy.ts` không xét `type` | Nếu `JWT_SECRET` và `JWT_REFRESH_SECRET` trùng nhau, như giá trị mẫu trong `.env.example`, refresh token dùng được như access token trong 30 ngày |

## Khái niệm

- **Quyền** là một chuỗi `<đối tượng>.<hành động>`, ví dụ `vocabulary.update`. Danh mục nằm trong code dưới dạng enum. Admin không tạo được quyền mới, chỉ chọn quyền cho vai.
- **Vai** là một tập quyền có tên. Một người có từ 0 đến nhiều vai; quyền của người đó là hợp của các vai.
- **Nhân sự** là người có ít nhất một vai. Người học là người không có vai nào; không có vai `USER`.
- **Admin** là người có vai mang mã `ADMIN`. Vai này luôn có toàn bộ danh mục, kể cả quyền thêm sau, và không sửa hay xóa được.
- **Admin đang hoạt động** là admin không bị khóa và chưa bị xóa.

## Danh mục quyền và bốn vai ban đầu

`x` là có. Admin sửa được ba vai CS, Content, Marketing và tạo thêm vai khác.

| Quyền | Cho phép | Admin | CS | Content | Marketing |
| --- | --- | :-: | :-: | :-: | :-: |
| `vocabulary.read` | Xem kho từ trong trang quản trị, gồm nguồn và trạng thái duyệt | x | | x | |
| `vocabulary.create` | Thêm từ | x | | x | |
| `vocabulary.update` | Sửa từ, nghĩa, ví dụ | x | | x | |
| `vocabulary.delete` | Xóa từ | x | | | |
| `vocabulary.review` | Duyệt nội dung AI soạn | x | | x | |
| `vocabulary.import` | Nhập từ bằng file | x | | x | |
| `vocabulary.export` | Xuất từ ra file | x | | x | |
| `folder.read` | Xem thư mục hệ thống và chủ đề trong trang quản trị | x | | x | |
| `folder.create` | Tạo thư mục hệ thống | x | | x | |
| `folder.update` | Sửa thư mục hệ thống, thêm và gỡ từ | x | | x | |
| `folder.delete` | Xóa thư mục hệ thống | x | | | |
| `topic.create` | Tạo chủ đề | x | | x | |
| `topic.update` | Sửa, sắp xếp chủ đề, chuyển từ giữa các chủ đề | x | | x | |
| `topic.delete` | Xóa chủ đề | x | | x | |
| `material.read` | Xem bài nghe chép trong trang quản trị | x | | x | |
| `material.update` | Sửa và duyệt bài nghe chép | x | | x | |
| `media.read` | Xem kho ảnh và âm thanh | x | | x | x |
| `media.upload` | Tải ảnh, âm thanh lên | x | | x | x |
| `media.delete` | Xóa ảnh, âm thanh không còn dùng | x | | x | |
| `user.read` | Xem danh sách người học, email đã che | x | x | | |
| `user.read-contact` | Xem đủ email và số điện thoại của một người | x | x | | |
| `user.read-progress` | Xem tiến độ học của một người | x | x | | |
| `user.update` | Sửa tên, gỡ ảnh đại diện không phù hợp | x | x | | |
| `user.lock` | Khóa, mở khóa tài khoản | x | x | | |
| `user.revoke-sessions` | Đăng xuất một người khỏi mọi thiết bị | x | x | | |
| `banner.read`, `.create`, `.update`, `.delete`, `.publish` | Quản lý banner | x | | | x |
| `campaign.read`, `.create`, `.update`, `.delete`, `.publish` | Quản lý chiến dịch | x | | | x |
| `notification.read`, `.create`, `.update`, `.delete`, `.send` | Soạn và gửi thông báo | x | | | x |
| `analytics.read` | Xem số liệu tổng hợp, không có dữ liệu từng người | x | | | x |
| `setting.read`, `setting.update` | Cấu hình hệ thống | x | | | |
| `role.read`, `.create`, `.update`, `.delete` | Quản lý vai | x | | | |
| `role.assign` | Gán, gỡ vai của người khác | x | | | |
| `audit.read` | Xem nhật ký thao tác | x | | | |

Tổng cộng 49 quyền. Danh mục có đủ ngay từ RBAC-BE-02, kể cả quyền mà màn hình của nó làm sau, để không phải đổi vai mỗi khi thêm màn hình.

Content không có `vocabulary.delete` và `folder.delete` vì xóa từ hoặc thư mục sẽ xóa luôn thẻ và tiến độ của người học (khóa ngoại `ON DELETE CASCADE`). Admin thêm được nếu cần.

Không quyền nào cho xem hay sửa thư mục riêng của người học.

## Kiểm quyền ở backend

### Cách khai báo

Mỗi hàm xử lý HTTP phải có **đúng một** trong ba khai báo:

| Khai báo | Ai gọi được |
| --- | --- |
| `@Public()` (đã có) | Mọi người |
| `@SignedIn()` (mới) | Người đã đăng nhập. Quyền sở hữu vẫn kiểm trong handler như hiện nay |
| `@RequirePermissions(...)` (mới) | Người có **đủ mọi** quyền được liệt kê |

- `PermissionsGuard` là guard toàn cục, chạy sau `JwtAuthGuard` và `ThrottlerGuard`. Endpoint không khai báo gì thì trả 403 với mọi người và ghi lỗi vào log server.
- Có test duyệt mọi controller trong `AppModule` và báo lỗi khi một hàm thiếu khai báo hoặc có nhiều hơn một.
- Bỏ `RolesGuard`, `@Roles`, enum `Role`. Ba API từ vựng đang giữ `@Roles(Role.ADMIN)` cho tới commit thay bằng quyền, để không có lúc nào bị mở.

### Quyền có hiệu lực khi nào

- Access token không còn chứa vai. Mỗi yêu cầu có token hợp lệ, backend đọc DB **một truy vấn** để lấy trạng thái tài khoản và quyền, không lưu đệm.
- Gán, gỡ hay sửa vai có hiệu lực từ **yêu cầu kế tiếp**, trên mọi phiên và thiết bị, không cần đăng nhập lại. Yêu cầu đã qua guard trước lúc đổi được chạy nốt, trừ các lệnh ở mục "Chống tự nâng quyền" vốn kiểm lại quyền trong transaction.
- Khóa tài khoản: yêu cầu kế tiếp trả 401 và mọi phiên của người đó bị xóa, nên không làm mới token được.
- Token cũ còn trường `role` vẫn dùng được tới khi hết hạn; trường đó bị bỏ qua.
- Giao diện quản trị tải lại quyền khi mở app, khi quay lại tab và khi gặp 403.

### Bảng quyền cho mọi endpoint đang có

42 endpoint, đọc từ controller ở backend `5495a4e`.

| Endpoint (tiền tố `/api`) | Khai báo | Kiểm thêm trong handler |
| --- | --- | --- |
| `GET /` | Public | |
| `POST /iam/email-otp/send` | Public | |
| `POST /iam/login` | Public | Tài khoản khóa trả 403 |
| `POST /iam/google-login` | Public | Token cấp cho Lumen; tài khoản khóa trả 403 |
| `POST /iam/refresh` | Public | Phiên còn hiệu lực; tài khoản không khóa |
| `POST /iam/logout` | Public | |
| `GET /iam/me` | SignedIn | Chỉ của mình |
| `GET /iam/sessions` | SignedIn | Chỉ của mình |
| `PUT /iam/profile` | SignedIn | Chỉ của mình |
| `GET /vocabulary/words` | Public | |
| `GET /vocabulary/words/:id` | Public | |
| `POST /vocabulary/words` | `vocabulary.create` | |
| `PUT /vocabulary/words/:id` | `vocabulary.update` | |
| `DELETE /vocabulary/words/:id` | `vocabulary.delete` | |
| `GET /vocabulary/words/folders` | SignedIn | Thư mục hệ thống và của mình |
| `GET /vocabulary/words/folders/:id` | SignedIn | Như trên |
| `GET /vocabulary/words/folders/:id/topics` | SignedIn | Như trên |
| `GET /vocabulary/words/folders/:id/words` | SignedIn | Như trên |
| `GET /vocabulary/words/topics` | SignedIn | Như trên |
| `POST /vocabulary/words/folders` | SignedIn | Tạo cho mình |
| `PUT /vocabulary/words/folders/:id` | SignedIn | Người tạo thư mục riêng |
| `DELETE /vocabulary/words/folders/:id` | SignedIn | Người tạo thư mục riêng |
| `POST /vocabulary/words/flashcards` | SignedIn | Người tạo thư mục riêng |
| `DELETE /vocabulary/words/flashcards/:id` | SignedIn | Người tạo thư mục riêng |
| `GET /vocabulary/words/due` | SignedIn | Chỉ của mình |
| `GET /vocabulary/words/overview` | SignedIn | Chỉ của mình |
| `POST /vocabulary/words/flashcards/review` | SignedIn | Thẻ được phép xem |
| `POST /vocabulary/words/flashcards/review-batch` | SignedIn | Như trên |
| `GET /progress/dashboard` | SignedIn | Chỉ của mình |
| `GET /progress/leaderboard` | SignedIn | |
| `GET /progress/badges` | SignedIn | Chỉ của mình |
| `GET /progress/heatmap` | SignedIn | Chỉ của mình |
| `GET /progress/activities` | SignedIn | Chỉ của mình |
| `PUT /progress/settings` | SignedIn | Chỉ của mình |
| `POST /progress/streak-freeze` | SignedIn | Chỉ của mình |
| `GET /materials` | Public; FEAT-02 đổi thành SignedIn | |
| `GET /materials/:id` | Public; FEAT-02 đổi thành SignedIn | |
| `POST /materials/dictation` | SignedIn | Chỉ của mình |
| `GET /notifications` | SignedIn | Chỉ của mình |
| `PATCH /notifications/:id/read` | SignedIn | Thông báo của mình |
| `PATCH /notifications/read-all` | SignedIn | Chỉ của mình |
| `POST /notifications/debug` | `notification.send` | Vẫn chỉ tạo cho chính người gọi |

Người có vai vẫn học bình thường: ở các endpoint `SignedIn`, vai không thêm quyền nào.

Endpoint thêm trong lúc làm RBAC (FEAT-01, FEAT-02, thuật toán ghi nhớ...) phải tự khai báo; test duyệt controller sẽ bắt được nếu quên.

## Chống tự nâng quyền và giữ admin cuối cùng

1. Không ai gán hay gỡ vai **của chính mình**, kể cả admin.
2. Chỉ gán, gỡ được vai có mọi quyền nằm trong quyền của người làm. Vì vậy chỉ admin gán, gỡ được vai `ADMIN`.
3. Tạo hoặc sửa vai: tập quyền cũ và mới đều phải nằm trong quyền của người làm.
4. Người không phải admin không sửa được vai mà chính họ đang có.
5. Tài khoản của nhân sự chỉ admin mới khóa, sửa hay đăng xuất được. Không ai tự khóa mình.
6. Luôn còn ít nhất một admin đang hoạt động. Quy tắc này áp dụng cho gỡ vai, khóa, xóa tài khoản và cả tính năng tự xóa tài khoản ở phần trải nghiệm người dùng.

**Khi hai yêu cầu đến cùng lúc.** Mọi lệnh tạo, sửa, xóa, gán, gỡ vai và khóa, xóa tài khoản chạy trong một transaction:

1. Câu lệnh đầu tiên lấy khóa `pg_advisory_xact_lock` với một mã cố định, khác mã của migration (`727001`).
2. Đọc lại quyền của người làm trong transaction. Không còn đủ quyền thì trả 403.
3. Kiểm các quy tắc trên.
4. Ghi thay đổi và nhật ký.
5. Đếm admin đang hoạt động. Bằng 0 thì hoàn tác và trả 409 `IAM_LAST_ADMIN`.

Ví dụ: admin A và B gỡ vai của nhau cùng lúc. Yêu cầu chạy trước thành công; yêu cầu sau thấy người làm không còn là admin nên trả 403. Hệ thống còn đúng một admin.

Khóa ngoại từ bảng gán vai tới `iam_users` là `ON DELETE RESTRICT`: đoạn code nào xóa thẳng một nhân sự mà quên quy trình trên sẽ bị DB chặn.

## Dữ liệu

Một file migration: `0009`. Entity mới kế thừa `BaseEntity`, trừ bảng nhật ký.

**`iam_roles`**

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `code` | varchar(50), null được, unique | Chỉ `ADMIN` có mã trong logic. Ba vai kia có mã `CS`, `CONTENT`, `MARKETING` để nhận biết; vai tự tạo là `null` |
| `name` | jsonb `I18nString` | `en` và `vi` đều bắt buộc. Unique không phân biệt hoa thường theo từng ngôn ngữ |
| `description` | jsonb, null được | |
| `permissions` | `text[]`, không null, mặc định rỗng | Với `ADMIN` để rỗng; code trả về toàn bộ danh mục |
| `version` | integer, mặc định 1 | Tăng mỗi lần sửa, dùng để phát hiện hai người sửa cùng lúc |

**`iam_user_roles`**

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `userId` | uuid | Khóa ngoại `iam_users`, `ON DELETE RESTRICT` |
| `roleId` | uuid | Khóa ngoại `iam_roles`, `ON DELETE RESTRICT`; có index |

Unique (`userId`, `roleId`). `created_by` là người gán.

**`iam_users`**: thêm `lockedAt` timestamp null được, `lockedReason` varchar(30) null được. Bỏ cột `role` và enum `iam_users_role_enum`.

**`iam_audit_logs`** (chỉ thêm, không có `updated_at`, không có API sửa hay xóa)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `created_at` | timestamp | Có index, kèm `id` để sắp xếp ổn định |
| `actorType` | varchar(20) | `USER` hoặc `SYSTEM` (lệnh chạy trên máy chủ) |
| `actorId` | uuid, null được | Không có khóa ngoại, để còn lại khi tài khoản bị xóa. Có index |
| `action` | varchar(80) | Ví dụ `vocabulary.update`, `role.assign` |
| `targetType` | varchar(40) | Ví dụ `WORD`, `ROLE`, `USER`. Index (`targetType`, `targetId`) |
| `targetId` | uuid, null được | |
| `targetLabel` | varchar(255), null được | Từ, tên vai... Luôn `null` khi đối tượng là người |
| `before`, `after` | jsonb, null được | Chỉ các trường đã đổi |
| `batchId` | uuid, null được | Chung cho các dòng của một thao tác hàng loạt |

**Việc migration `0009` làm, theo thứ tự**

1. Tạo ba bảng và hai cột khóa.
2. Thêm bốn vai theo bảng quyền ở trên.
3. Mỗi người có `role = 'ADMIN'` được gán vai `ADMIN`.
4. Bỏ cột `role` và enum.

Người dùng cũ khác không có vai nào và không mất dữ liệu. Vai chỉ được thêm một lần trong migration, nên chỉnh sửa sau này của admin không bị ghi đè.

**Thứ tự triển khai.** Code cũ đọc cột `role`, nên phải dừng bản cũ, chạy migration, rồi mới bật bản mới.

**Quay lại bản cũ** (chạy tay, trước khi bật code cũ):

```sql
CREATE TYPE "iam_users_role_enum" AS ENUM('USER', 'ADMIN');
ALTER TABLE "iam_users" ADD COLUMN "role" "iam_users_role_enum" NOT NULL DEFAULT 'USER';
UPDATE "iam_users" SET "role" = 'ADMIN' WHERE "id" IN (
  SELECT ur."userId" FROM "iam_user_roles" ur
  JOIN "iam_roles" r ON r."id" = ur."roleId" WHERE r."code" = 'ADMIN'
);
```

## Admin đầu tiên

Lumen không dùng mật khẩu, nên không có mật khẩu mặc định nào để lộ. Quyền admin chỉ được cấp bằng lệnh chạy trên máy chủ:

1. Người đó đăng nhập vào Lumen một lần, tức là đã chứng minh sở hữu email.
2. Người vận hành chạy `pnpm admin:grant --email=<email>`. Bản production chạy file đã biên dịch trong `dist`.

| Tình huống | Kết quả |
| --- | --- |
| Email chưa có tài khoản, bị khóa hoặc đã xóa | Dừng, mã thoát khác 0, không ghi gì |
| Đã có admin đang hoạt động | Dừng, hướng dẫn dùng trang quản trị. Thêm cờ `--additional` thì vẫn cấp, dùng khi admin duy nhất mất quyền vào email |
| Người đó đã là admin | Báo đã có, mã thoát 0, không ghi gì |
| Hợp lệ | Gán vai, ghi nhật ký với `actorType = SYSTEM` |

Lệnh in tên máy chủ và tên DB trước khi ghi, không in chuỗi kết nối. `pnpm admin:list` liệt kê email các admin và trạng thái khóa.

**Kiểm trước khi phát hành.** Bản seed cũ từng tạo `admin@lumen.com` với vai `ADMIN`. `lumen.com` không phải tên miền của dự án, nên người nhận được thư ở đó có thể đăng nhập làm admin. Sau migration, người vận hành chạy `admin:list` và gỡ mọi tài khoản lạ. Đội không chạy việc này trên DB thật.

`seed:demo` (chỉ local) gán vai `ADMIN` cho `admin@lumen.com` và thêm ba tài khoản `cs@lumen.test`, `content@lumen.test`, `marketing@lumen.test` với vai tương ứng. `.test` là đuôi dành riêng, không gửi thư tới ai được.

## Nhật ký thao tác

- **Ghi khi nào:** mọi lệnh ghi đi qua `@RequirePermissions`, xem thông tin liên hệ của người học, và hai lệnh trên máy chủ. Thao tác không làm thay đổi gì thì không ghi.
- **Cùng transaction:** thay đổi và nhật ký cùng được lưu hoặc cùng không. BE đặt interface ghi nhật ký ở `BE/shared`, nhận `EntityManager` của transaction đang chạy; phần cài đặt nằm ở `CTX/iam`.
- **Trước và sau:** chỉ các trường đã đổi, lấy từ danh sách trường **được phép ghi** của từng loại đối tượng. Trường ngoài danh sách không tự lọt vào nhật ký. Tạo mới thì `before` là `null`; xóa thì `after` là `null`. Chuỗi dài hơn 2.000 ký tự được cắt và có dấu `…`.
- **Không bao giờ ghi:** email, số điện thoại, họ tên, ảnh đại diện, IP, mã đăng nhập, token, giá trị bí mật. Khi các trường của người học đổi, chỉ ghi `{ "fullName": "[changed]" }`.
- **Hàng loạt:** mỗi đối tượng một dòng, chung `batchId`.
- **Lưu bao lâu:** không tự xóa trong đợt này.
- Yêu cầu bị từ chối vì thiếu quyền chỉ ghi vào log server: mã người dùng, endpoint, quyền còn thiếu.

## Hợp đồng API

Theo quy ước chung ở `api-contract.md`. Thêm lỗi dùng chung cho mọi API:

| Mã HTTP | `code` | Khi nào | Giao diện |
| --- | --- | --- | --- |
| 401 | `UNAUTHORIZED` | Thiếu token, token sai loại, tài khoản đã khóa hoặc xóa | Về đăng nhập |
| 403 | `FORBIDDEN` | Thiếu quyền | Tải lại quyền, hiện "Bạn không có quyền" |
| 409 | Xem từng API | Dữ liệu đã đổi hoặc vi phạm ràng buộc | Giữ nội dung đang nhập, hiện lý do |

### Thay đổi ở API đang có

- `GET /api/iam/me`, `PUT /api/iam/profile` và `user` trong phản hồi đăng nhập: **bỏ trường `role`**.
- `POST /api/iam/login`, `google-login`, `refresh`: thêm 403 `AUTH_ACCOUNT_LOCKED`. Với `login`, chỉ trả lỗi này sau khi mã đúng, để người lạ không dò được trạng thái tài khoản.
- `POST /api/iam/google-login`: token không cấp cho `GOOGLE_CLIENT_ID` hoặc email chưa xác minh trả 401 `AUTH_INVALID_CREDENTIALS`. Email được đổi về chữ thường trước khi tìm tài khoản.

### GET /api/iam/me/access

- **Quyền:** SignedIn. Không lưu đệm.
- **Response 200:** `{ isAdmin: boolean, roles: { id, name }[], permissions: string[] }`. Người học nhận hai mảng rỗng. `permissions` xếp theo thứ tự danh mục.

### GET /api/admin/permissions

- **Quyền:** `role.read`.
- **Response 200:** `{ group: string, permissions: string[] }[]`, theo thứ tự danh mục. Tên hiển thị do giao diện dịch theo mã.

### GET /api/admin/roles

- **Quyền:** `role.read`.
- **Response 200:** mảng, không phân trang, `ADMIN` đứng đầu rồi theo tên: `{ id, code, name, description, isProtected, permissions, memberCount, version, updatedAt }`. `isProtected` là `true` với `ADMIN`; `permissions` của `ADMIN` là toàn bộ danh mục.

### POST /api/admin/roles

- **Quyền:** `role.create`.

| Trường | Kiểu | Bắt buộc | Giới hạn |
| --- | --- | --- | --- |
| `name.en`, `name.vi` | string | Có | Cắt khoảng trắng, 1–60 ký tự |
| `description` | I18nString hoặc null | Không | Mỗi ngôn ngữ tối đa 300 ký tự |
| `permissions` | string[] | Có | Có trong danh mục, không trùng; được rỗng |

- **Response 201:** `{ id }`. Tối đa 50 vai.
- **Lỗi:** 400 `VALIDATION_ERROR`; 403 `IAM_PRIVILEGE_EXCEEDED`; 409 `IAM_ROLE_NAME_TAKEN`; 409 `IAM_ROLE_LIMIT_REACHED`.

### PUT /api/admin/roles/:id

- **Quyền:** `role.update`.
- **Request:** đủ các trường như tạo, thêm `version` (integer, bắt buộc).
- **Response 200:** không có dữ liệu. Không đổi gì thì vẫn 200, không tăng `version`, không ghi nhật ký.
- **Lỗi:** như tạo; 403 `IAM_ROLE_PROTECTED` với `ADMIN`; 403 `IAM_SELF_ROLE_CHANGE` khi sửa vai mình đang có mà không phải admin; 404 `IAM_ROLE_NOT_FOUND`; 409 `IAM_ROLE_VERSION_CONFLICT`.

### DELETE /api/admin/roles/:id

- **Quyền:** `role.delete`.
- **Response 200:** không có dữ liệu.
- **Lỗi:** 403 `IAM_ROLE_PROTECTED`; 403 `IAM_PRIVILEGE_EXCEEDED`; 404 `IAM_ROLE_NOT_FOUND`; 409 `IAM_ROLE_IN_USE` khi còn người có vai này.

### GET /api/admin/role-assignments

- **Quyền:** `role.read`. Trả danh sách nhân sự.
- **Request (query):** `search` (tên hoặc email, tối đa 100 ký tự), `roleId`, `page`, `limit` (tối đa 100).
- **Response 200:** phân trang, mỗi phần tử `{ userId, fullName, email, avatarUrl, isLocked, roles: { id, name }[] }`, xếp theo email.

### POST /api/admin/role-assignments

- **Quyền:** `role.assign`.
- **Request:** `{ email, roleId }`. Email khớp chính xác, không phân biệt hoa thường.
- **Response 201:** không có dữ liệu. Đã có vai đó thì vẫn 201, không ghi thêm gì.
- **Lỗi:** 400 `VALIDATION_ERROR`; 403 `IAM_SELF_ROLE_CHANGE`; 403 `IAM_PRIVILEGE_EXCEEDED`; 404 `AUTH_USER_NOT_FOUND` (gồm tài khoản đã xóa); 404 `IAM_ROLE_NOT_FOUND`; 409 `IAM_USER_LOCKED`.

### DELETE /api/admin/role-assignments/:userId/:roleId

- **Quyền:** `role.assign`.
- **Response 200:** không có dữ liệu. Không có gán này thì vẫn 200, không ghi nhật ký.
- **Lỗi:** 403 `IAM_SELF_ROLE_CHANGE`; 403 `IAM_PRIVILEGE_EXCEEDED`; 409 `IAM_LAST_ADMIN`.

### GET /api/admin/audit-logs

- **Quyền:** `audit.read`.

| Tham số | Kiểu | Ghi chú |
| --- | --- | --- |
| `actorId`, `targetId`, `batchId` | uuid | |
| `action` | string | Khớp chính xác |
| `targetType` | string | |
| `from`, `to` | datetime ISO | `from` tính cả, `to` không tính; `from` phải trước `to` |
| `page`, `limit` | integer | `limit` tối đa 100 |

- **Response 200:** phân trang, mới nhất trước: `{ id, createdAt, actor: { type, id, fullName }, action, targetType, targetId, targetLabel, before, after, batchId }`. `actor.fullName` đọc lúc truy vấn; tài khoản không còn thì là `null`.

## Yêu cầu

### Bịt đường chiếm tài khoản (RBAC-BE-01)

- AC-200: Khi đăng nhập Google bằng token cấp cho một `client_id` khác, thì trả 401 và không tạo tài khoản hay phiên.
- AC-201: Khi Google báo email chưa xác minh, thì trả 401.
- AC-202: Khi email Google có chữ hoa và đã có tài khoản với email đó viết thường, thì vào đúng tài khoản cũ.
- AC-203: Khi gửi refresh token ở header `Authorization`, thì trả 401, kể cả khi hai khóa JWT giống nhau.
- AC-204: Khi đăng nhập Google bằng token hợp lệ của Lumen, thì vẫn vào được như trước.

### Vai và kiểm quyền (RBAC-BE-02)

- AC-205: Khi chạy migration trên DB trống và trên DB có người dùng, thì có đủ bốn vai đúng bảng quyền; mỗi `ADMIN` cũ có đúng một vai `ADMIN`; người khác không có vai; số người dùng và phiên không đổi.
- AC-206: Khi so DB vừa migrate với entity, thì không có khác biệt.
- AC-207: Khi chạy test duyệt controller, thì mọi endpoint có đúng một khai báo, và khai báo khớp bảng ở trên. Bỏ khai báo của một hàm bất kỳ thì test lỗi.
- AC-208: Khi một endpoint không có khai báo, thì mọi người, kể cả admin, nhận 403.
- AC-209: Khi khách gọi endpoint cần quyền, thì trả 401; khi người học gọi, thì trả 403 `FORBIDDEN` và handler không chạy.
- AC-210: Khi người có vai Content gọi API sửa từ, thì được; gọi API xóa từ, thì 403. Người có vai CS hoặc Marketing gọi cả hai đều 403.
- AC-211: Khi một người có hai vai, thì dùng được quyền của cả hai.
- AC-212: Khi admin gỡ vai Content của một người đang mở phiên, thì yêu cầu sửa từ kế tiếp của người đó trả 403 mà không cần đăng nhập lại; gán lại thì yêu cầu kế tiếp được.
- AC-213: Khi `lockedAt` của một người có giá trị, thì mọi yêu cầu cần đăng nhập trả 401, làm mới token và đăng nhập trả 403 `AUTH_ACCOUNT_LOCKED`; nhập sai mã thì vẫn chỉ báo mã sai.
- AC-214: Khi tài khoản có `deleted_at`, thì không đăng nhập và không dùng tiếp được token cũ.
- AC-215: Khi danh mục có thêm quyền mới, thì admin có ngay quyền đó, không cần migration.
- AC-216: Khi DB có vai chứa mã quyền không còn trong danh mục, thì mã đó bị bỏ qua, không gây lỗi.
- AC-217: Khi người học dùng các tính năng hiện có, thì không có gì thay đổi. Người có vai không thấy thư mục riêng của người khác.
- AC-218: Khi đếm truy vấn của một yêu cầu đã đăng nhập, thì phần kiểm quyền thêm đúng một truy vấn.
- AC-219: Khi tìm trong backend, thì không còn `RolesGuard`, `@Roles`, enum `Role` hay `iam_users.role` ngoài các file migration cũ.

### Admin đầu tiên (RBAC-BE-02)

- AC-220: Khi chạy `admin:grant` cho tài khoản hợp lệ trên DB chưa có admin, thì người đó gọi được API cần quyền ngay bằng phiên đang mở.
- AC-221: Khi chạy trong các tình huống bị từ chối ở bảng trên, thì mã thoát khác 0 và DB không đổi.
- AC-222: Khi chạy bản đã biên dịch trong image production, thì lệnh hoạt động mà không cần `ts-node`.
- AC-223: Khi tìm trong repo, thì không có email hay bí mật nào được cấp quyền admin tự động ngoài `seed:demo`, vốn từ chối chạy khi không phải local.

### Nhật ký (RBAC-BE-03)

- AC-224: Khi sửa cấp CEFR của một từ, thì có một dòng nhật ký với người làm, `vocabulary.update`, `before` và `after` chỉ gồm trường đã đổi.
- AC-225: Khi ghi nhật ký lỗi, thì thay đổi cũng bị hoàn tác. Khi thay đổi lỗi, thì không có dòng nhật ký.
- AC-226: Khi gửi lại đúng giá trị cũ, thì không có dòng nhật ký mới.
- AC-227: Khi xóa một từ, thì `before` có nội dung chính của từ để biết đã xóa gì.
- AC-228: Khi tìm trong bảng nhật ký sau khi chạy mọi thao tác trên tài khoản người dùng, thì không có email, số điện thoại, họ tên, IP, mã đăng nhập hay token.
- AC-229: Khi tìm trong code và danh sách route, thì không có cách nào sửa hay xóa nhật ký qua API.

### Quản lý vai (RBAC-BE-04)

- AC-230: Khi admin tạo vai với hai quyền rồi gán cho một người, thì người đó có đúng hai quyền đó.
- AC-231: Khi admin sửa quyền của một vai, thì mọi người có vai đó bị ảnh hưởng từ yêu cầu kế tiếp.
- AC-232: Khi sửa hoặc xóa vai `ADMIN`, thì trả 403 `IAM_ROLE_PROTECTED`.
- AC-233: Khi xóa vai còn người dùng, thì trả 409 và vai còn nguyên.
- AC-234: Khi hai người cùng mở một vai và lần lượt lưu, thì người lưu sau nhận 409 và thay đổi của người trước còn nguyên.
- AC-235: Khi gán hoặc gỡ vai của chính mình, thì trả 403, kể cả admin.
- AC-236: Khi người có `role.assign` nhưng không phải admin gán vai `ADMIN` hoặc vai có quyền mà họ không có, thì trả 403 `IAM_PRIVILEGE_EXCEEDED`.
- AC-237: Khi người có `role.update` nhưng không phải admin thêm quyền mà họ không có vào một vai, hoặc sửa vai họ đang có, thì trả 403.
- AC-238: Khi hai admin gỡ vai `ADMIN` của nhau cùng lúc, lặp lại 50 lần, thì lần nào cũng còn đúng một admin và không có lỗi 500.
- AC-239: Khi một thao tác bất kỳ làm số admin đang hoạt động về 0, thì trả 409 `IAM_LAST_ADMIN` và không đổi gì. Kiểm cả trường hợp admin còn lại đang bị khóa.
- AC-240: Khi hai yêu cầu gán cùng một vai cho cùng một người đến cùng lúc, thì cả hai thành công và chỉ có một bản ghi, một dòng nhật ký.
- AC-241: Khi gửi mã quyền lạ hoặc trùng, thì trả 400 và nêu trường lỗi.
- AC-242: Khi người học gọi `GET /api/iam/me/access`, thì nhận `isAdmin: false` và hai mảng rỗng.
- AC-243: Khi lọc nhật ký theo người, đối tượng và khoảng thời gian, thì kết quả và `totalItems` đúng; hai dòng cùng thời điểm không bị lặp hay sót khi chuyển trang.

### Web người học (RBAC-FE-01)

- AC-244: Khi mở Cài đặt, thì thẻ hồ sơ không còn dòng vai; không còn `role` trong `UserInfo` và khóa dịch `roleAdmin`, `roleUser`.
- AC-245: Khi mở web với phiên đã lưu từ bản cũ, thì vẫn đăng nhập và không có lỗi console.
- AC-246: Khi đăng nhập vào tài khoản đã khóa, thì hiện đúng một thông báo nói tài khoản đã bị khóa, theo ngôn ngữ đang chọn, và ở lại trang đăng nhập.

## Ảnh hưởng tới phần đang có

| Phần | Ảnh hưởng |
| --- | --- |
| `D-01` | Bỏ câu xếp trang quản trị vào "để lại sau"; chủ đã đưa vào phạm vi |
| `D-08`, AC-22, bảng quyền trong `spec.md`, ba API từ trong `api-contract.md` | "Chỉ `ADMIN`" đổi thành quyền `vocabulary.*`. Kết quả với người học không đổi: 403 |
| `D-09`, `D-39` | Giữ nguyên cho API của người học. Thư mục hệ thống được sửa qua API quản trị riêng, cần `folder.*` |
| `ENG-BE-03a` | AC "`USER` gọi `POST /notifications/debug` thì 403" vẫn đúng, thực hiện bằng `notification.send`. Giới hạn 5 lần thử mã phải xong trước khi có admin thật |
| `api-contract.md`, `GET /iam/me` | Bỏ `role` |
| Seed demo (`BE/seed/demo`, `BE/seed/user-data.ts`) | BE sửa phần vai trong cùng commit với migration; báo DATA |
| Test hiện có dùng `Role.ADMIN` | Đổi sang quyền, không xóa trường hợp kiểm tra |
| Migration `0010` trở đi | Không dùng lại cột `iam_users.role` |

## Quyết định

| Mã | Chọn | Vì sao | Đảo lại |
| --- | --- | --- | --- |
| D-100 | Quyền là enum trong code; vai và gán vai nằm trong DB | Quyền chỉ có nghĩa khi có code kiểm nó; vai thì admin phải sửa được | Chuyển danh mục vào DB |
| D-101 | Đọc quyền từ DB ở mỗi yêu cầu, không để trong token | Hạ quyền và khóa có hiệu lực ngay. Đổi lại thêm một truy vấn theo khóa chính | Lưu đệm vài giây nếu đo thấy chậm |
| D-102 | Endpoint không khai báo thì bị chặn, và có test | Quên gắn quyền là nguyên nhân của lỗi cũ | Không nên đảo |
| D-103 | Bỏ hẳn cột `role` và enum `Role`. Thay `D-08` | Hai nguồn sự thật về quyền sẽ lệch nhau; repo cấm bí danh tương thích | SQL quay lại ở trên |
| D-104 | Vai `ADMIN` luôn đủ quyền, không sửa được | Tránh tự khóa mình khỏi hệ thống và tránh quên cấp quyền mới | Cho sửa như vai khác |
| D-105 | Không ai đổi vai của chính mình | Quy tắc rõ và đủ để chặn tự nâng quyền. Admin muốn thôi vai thì nhờ admin khác | Cho phép tự gỡ |
| D-106 | Content mặc định không được xóa từ và thư mục hệ thống | Xóa sẽ mất tiến độ của người học và không khôi phục được | Admin thêm quyền cho vai |
| D-107 | Cấp admin đầu tiên bằng lệnh trên máy chủ | Không có mật khẩu mặc định, không có email đặc biệt trong code | Thêm biến môi trường |
| D-108 | Nhật ký dùng danh sách trường được phép, không ghi thông tin cá nhân | Danh sách cấm dễ sót khi thêm trường mới | Thêm trường vào danh sách |
| D-109 | Nhật ký chỉ cho thao tác quản trị | Thao tác của người học rất nhiều và có nhật ký ôn tập riêng | Mở rộng phạm vi ghi |
| D-110 | Kiểm `aud` của token Google bằng `getTokenInfo` trong `google-auth-library` | Thư viện đã có sẵn; không phải đổi luồng đăng nhập ở web | Chuyển sang ID token |
| D-111 | Bỏ nhãn vai trong hồ sơ của web người học | Người học không cần thấy vai; tránh giữ `role` chỉ vì một dòng chữ | Đọc từ `/iam/me/access` |

## Mục giao việc

| Thứ tự | Mã | Việc | Vai | Phụ thuộc | File đụng tới |
| --- | --- | --- | --- | --- | --- |
| 1 | RBAC-BE-01 | Kiểm token Google và loại token | BE 2 | Không | `google-auth.service.ts`, `google-login.handler.ts`, `jwt.strategy.ts` |
| 2 | RBAC-BE-02 | Migration `0009`, guard, khai báo cho mọi endpoint, `GET /iam/me/access`, lệnh admin, seed demo | BE 2 | RBAC-BE-01 | `backend/migrations`, `CTX/iam`, `BE/shared`, `app.module.ts`, mọi controller, `BE/scripts`, `backend/package.json`, `BE/seed` |
| 3 | RBAC-BE-03 | Ghi nhật ký, gắn vào ba API từ, `GET /admin/audit-logs` | BE 2 | RBAC-BE-02 | `CTX/iam`, `BE/shared`, `CTX/vocabulary` |
| 4 | RBAC-BE-04 | API vai và gán vai | BE 2 | RBAC-BE-03 | `CTX/iam` |
| Song song với 3 | RBAC-FE-01 | Bỏ `role` ở web, thông báo tài khoản khóa | FE 2 | RBAC-BE-02 | `WEB/services/auth`, `WEB/features/settings/components/profile-card.tsx`, `en.json`, `vi.json` |

- RBAC-BE-02 thêm một dòng khai báo vào mọi controller, nên báo Lead trước khi gộp. BE khác đang thêm endpoint thì gộp trước, hoặc tự khai báo sau khi rebase.
- Phần nền của trang quản trị (`spec-admin.md`) bắt đầu được sau RBAC-BE-02.
- QA cần Postgres thật cho AC-205, AC-206, AC-218, AC-238, AC-240; dùng `test/integration` đang có.

## Chưa kiểm

- Hai lỗi đăng nhập được xác định bằng đọc code, chưa thử với token Google thật.
- Chưa chạy test hay truy vấn nào cho đặc tả này.
- Chưa biết DB production có tài khoản `admin@lumen.com` hay không.
