# BRAND-03: banner đăng nhập và chọn ngôn ngữ

Xem `preview.webp` (bản dựng thử bằng HTML tĩnh, chưa phải app thật). Đã thử ở 375, 768, 1024, 1440, 1920 và 2560 px, có cả hai theme và hai ngôn ngữ.

| File | Dung lượng | Dùng khi |
| --- | ---: | --- |
| `banner-large.svg` | 2,0 KB | Từ 1024 px |
| `banner-small.svg` | 1,4 KB | Dưới 1024 px |

Chép vào `frontend/apps/web/public/images/brand/`. Ảnh dùng chung cho hai theme.

## Nối vào app

Tách một component `BrandPanel` trong `WEB/features/auth/components/`, dùng ở `layout.tsx` (đăng nhập) và `welcome-language-page.tsx`.

**Từ 1024 px:** cột trái như hiện nay (`lg:w-[52%] xl:w-[54%]`, `rounded-3xl`, `overflow-hidden`), xếp dọc hai phần:
- Phần ảnh: `relative flex-1 min-h-0`; ảnh `absolute inset-0 size-full object-cover object-left-bottom`. Bắt buộc `absolute`, nếu không ảnh sẽ đẩy cột cao hơn màn hình.
- Phần chữ: nền `#002757`, chữ trắng, `text-[28px] xl:text-4xl font-extrabold`, padding `p-8 xl:px-14 xl:py-10`.

**Dưới 1024 px:** dải cao 120 px, `rounded-3xl`, cách mép 12 px, nền `#2054a8`; ảnh `object-contain object-right-bottom`. Chữ chỉ có `titleLine2`, ở góc trái dưới, rộng tối đa 46%, `text-[17px] font-bold`. Ở 375×812 form nằm trọn trong màn hình.

Ảnh là trang trí nên dùng `alt=""`. Trang chọn ngôn ngữ giữ thẻ chọn hiện có ở cột phải, bỏ hai quầng mờ phía sau.

Bỏ `silk.tsx` cùng các lớp chuyển sắc, quầng sáng và lưới chấm. Nếu không còn nơi nào dùng thì gỡ `three`, `@react-three/fiber` và phần của `silk.tsx` trong UI-05a.

## Chữ

Chữ là chữ thật, lấy từ `Auth.Layout`. Đề nghị thay ba dòng hiện tại: "Làm Chủ Ngôn Ngữ" hứa nhiều hơn phạm vi học từ vựng.

| Khóa | Tiếng Việt | Tiếng Anh |
| --- | --- | --- |
| `titleLine1` | Học từ mới mỗi ngày. | Learn new words daily. |
| `titleLine2` | Ôn đúng lúc sắp quên. | Review before you forget. |
| `titleLine3` | Nhớ được lâu hơn. | Remember longer. |

Tương phản chữ trắng: 14,71 trên `#002757`; trên dải nhỏ thấp nhất 4,91, kể cả khi chữ chạm vòng sáng nhất.

## Kiểm sau khi nối

- 375×812: form thấy được không cần cuộn, kể cả ở bước nhập mã.
- 1024×768 tiếng Anh: ba dòng chữ không xuống dòng.
- Đổi ngôn ngữ thì chữ đổi theo. Không có chuyển động nào cần tắt.
