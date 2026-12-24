# Bộ nhận diện Lumen: hướng dẫn cho FE

BA chọn hướng B, Trang sáng. Tên hiển thị ở mọi nơi chỉ là **"Lumen"**. Bản cũ giữ ở `../../brand-old/`.

Khối vàng luôn đi cùng chữ L. Không cắt riêng khối vàng làm icon hay hình trang trí, vì đứng một mình nó giống biểu đồ tròn.

## BRAND-02: logo, favicon, icon app

Xem nhanh: `preview.png` (hàng dưới, từ trái: icon app, favicon 16 px phóng to, 16 px, 32 px, bản maskable sau khi hệ điều hành cắt tròn).

| File ở đây | Chép tới | Ghi chú |
| --- | --- | --- |
| `icons/favicon.ico` | `WEB/app/favicon.ico` | Có 16, 32, 48 px |
| `icons/icon.svg` | `WEB/app/icon.svg` | Trình duyệt mới dùng bản này |
| `icons/apple-icon.png` | `WEB/app/apple-icon.png` (ghi đè) | 180 px, không trong suốt |
| `icons/icon-192.png`, `icon-512.png` | `frontend/apps/web/public/icons/` | `purpose: any` |
| `icons/icon-maskable-192.png`, `icon-maskable-512.png` | `frontend/apps/web/public/icons/` | `purpose: maskable` |
| `logo/*.svg` | Không cần chép nếu dùng component bên dưới | Nguồn để sửa |

Xóa trong cùng commit: `WEB/app/icon.tsx`, `WEB/app/apple-icon.tsx`, `WEB/app/icon.png`, `public/logo.png`, `public/icons/icon-192x192.png`, `public/icons/icon-512x512.png`, `public/site.webmanifest`.
`opengraph-image.tsx` đang đọc `public/logo.png`, nên chỉ xóa `logo.png` khi làm xong BRAND-04.

Banner: `banner/README.md` (BRAND-03). Ảnh chia sẻ: `og/README.md` (BRAND-04).

**`manifest.ts`**

| Trường | Giá trị |
| --- | --- |
| `name`, `short_name` | `Lumen` |
| `description` | `Learn English vocabulary and review it at the right time.` |
| `theme_color` | `#66abff` |
| `background_color` | `#f0f2f5` |
| `icons` | Bốn file trên, `sizes` đúng `192x192` và `512x512` |

Đổi "Lumen Learning" ở `Auth.Layout.badge` trong `en.json` và `vi.json`: khóa này không còn nơi dùng thì xóa.

**Component `Logo`** (`frontend/packages/uikit/src/components/ui/logo.tsx`): vẽ SVG ngay trong component để tự đổi màu theo theme, bỏ prop `src`.

```tsx
<svg viewBox="0 0 64 64" width={iconSize} height={iconSize} aria-hidden="true" className={iconClassName}>
  <path className="fill-primary-strong" d="M8 11A7 7 0 0 1 22 11V43H51A7 7 0 0 1 51 57H15A7 7 0 0 1 8 50Z" />
  <path className="fill-brand-light" d="M27 12.5Q27 9 30.5 9.2A28 28 0 0 1 55.8 34.5Q56 38 52.5 38H30.5Q27 38 27 34.5Z" />
</svg>
```

- `--primary-strong` là token của UI-01b và có đúng hai màu cần: `#2054a8` ở light, `#66abff` ở dark. BRAND-02 chỉ phụ thuộc UI-01a trong backlog; nếu làm trước UI-01b thì thêm token này ngay trong commit logo.
- Thêm token `--brand-light`: light `#ffb422`, dark `#ffc95c`; ánh xạ `--color-brand-light` trong `@theme inline`. Chỉ dùng cho logo và minh họa.
- Chữ "Lumen" bên cạnh giữ là chữ thật với `text-foreground`. Bản chữ vẽ nét trong `logo/full-*.svg` dành cho ảnh chia sẻ và tài liệu.
- Khi `showText` là `false`, thêm `role="img"` và `aria-label="Lumen"` cho SVG.

**Tương phản:** chữ L đạt 6,47 trên `#f0f2f5`, 8,07 trên `#0b0f17`; trong icon app, L đạt 6,19 và khối vàng 9,64 trên `#002757`. Khối vàng trên nền sáng chỉ khoảng 1,6, nên hình phải đọc được nhờ chữ L; bản một màu đã xác nhận điều này.

**Kiểm sau khi nối:** đổi theme ở sidebar, đăng nhập, chọn ngôn ngữ; mở tab ở 16 px. Service worker lưu `/favicon.ico` nhưng đổi phiên bản theo mỗi lần build, nên không cần sửa.
