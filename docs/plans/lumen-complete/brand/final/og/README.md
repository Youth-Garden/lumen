# BRAND-04: ảnh chia sẻ mạng xã hội

`og-vi.png` và `og-en.png`, 1200×630, khoảng 50 KB mỗi ảnh. Chữ dùng phông Be Vietnam Pro đang có trong app.

## Nối vào app

- Chép vào `frontend/apps/web/public/images/brand/`.
- Xóa `WEB/app/opengraph-image.tsx`, vì file này tạo một ảnh chung cho mọi ngôn ngữ và đọc `logo.png` cũ.
- Trong `WEB/app/[locale]/layout.tsx`, thay `metadata` tĩnh bằng `generateMetadata`, chọn theo `locale`. Hiện app chưa có thẻ Open Graph, Twitter hay `metadataBase`.

| Trường | Tiếng Việt | Tiếng Anh |
| --- | --- | --- |
| `title` | Lumen: học từ vựng tiếng Anh | Lumen: learn English vocabulary |
| `description` | Học từ mới mỗi ngày và ôn lại đúng lúc sắp quên. | Learn new words daily and review them before you forget. |
| `openGraph.images` | `/images/brand/og-vi.png`, 1200×630 | `/images/brand/og-en.png`, 1200×630 |
| `openGraph.images[].alt` | Logo Lumen và dòng chữ "Học từ vựng tiếng Anh" | Lumen logo with the text "Learn English vocabulary" |
| `openGraph.locale` | `vi_VN` | `en_US` |
| `twitter.card` | `summary_large_image` | `summary_large_image` |

`metadataBase` phải là địa chỉ công khai của web, lấy từ biến môi trường. Chưa có địa chỉ này trong tài liệu, cần chủ cho biết khi triển khai; thiếu nó thì mạng xã hội không tải được ảnh.

## Kiểm sau khi nối

- Mở `/welcome` và `/en/welcome` khi chưa đăng nhập, xem mã nguồn: tiêu đề, mô tả và ảnh đúng ngôn ngữ.
- Tải trực tiếp hai địa chỉ ảnh khi chưa đăng nhập: trả về ảnh, không bị chuyển sang trang đăng nhập.
