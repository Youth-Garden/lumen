# Hướng nâng giao diện Lumen

Ngày 2026-12-24. Vai UI đề xuất, FE thi công. Mã việc theo `backlog.md` (UI-01 đến UI-10) và `D-37`.
Mốc code đã đọc: frontend `e417bc4`. App có hai theme: `light` (mặc định) và `dark`; không có theme nào khác (`WEB/shared/components/providers/theme-provider.tsx`).

Viết tắt: `UI/` = `frontend/packages/uikit/src/`, `WEB/` = `frontend/apps/web/src/`.

**Ảnh trước:** đã chụp trên bản mốc `e417bc4`, xem mục 7. Số liệu tương phản tính từ token; số liệu ở 375 px đã đo trên trình duyệt.

## 1. Tóm tắt

- Giữ màu thương hiệu `#66abff`, giữ bố cục thoáng và component hiện có. Không thêm thư viện.
- Làm trước: tương phản ở light. Dark phần lớn đã đạt, trừ mục đang chọn ở sidebar, nút xóa, viền focus và chữ bị làm mờ.
- Giá trị báo cáo đề xuất cho mục 1 và mục 3 **chưa đủ đạt**; giá trị đúng nằm ở mục 3.
- Phát hiện mới, nặng nhất: ở 375 px sidebar không thu vào, nội dung chỉ còn 47 px (đã đo).
- BA đã thêm `UI-08` (điện thoại), `UI-09` (focus, viền ô nhập, chữ mờ) và `UI-10` (xóa file không dùng).

## 2. Kiểm lại báo cáo (mục 6)

| Nhận xét trong báo cáo | Kết quả | Ghi chú |
| --- | --- | --- |
| Chữ trắng trên nút chính 2,38 | Đúng | Nút là gradient: 2,37 ở trên, 2,87 ở dưới. Chỉ sai ở light |
| Sửa bằng `#1c3a41` (5,10) | **Chưa đủ** | Chỉ đạt ở mép trên. Mép dưới 4,21, lúc nhấn 3,82. Dùng `#002757` |
| Nút chính ở dark đạt 8,07 | Đúng một phần | Mục đang chọn ở sidebar viết cứng `text-white`, nên cả dark cũng chỉ 2,37 (`WEB/features/dashboard/components/sidebar.tsx:181,190,201`) |
| Tên từ trong lưới 2,33 | Đúng | Lưới nằm trên `--background` nên thực tế là 2,11 |
| Trắng trên success / warning / destructive 2,54 / 2,15 / 3,24 | Đúng | Ở dark, trắng trên destructive cũng 3,23 |
| Token `#047857`, `#a84a08`, `#be185d` | **Chưa đủ** | Đạt trên nền trơn. Trên nền nhạt 10% đặt trên `--background` còn 4,27 / 4,46 / 4,58; khi hover 20% còn 3,71–3,86 |
| Badge `default` dùng chữ `--chart-4` ở light | Đạt, nhưng sai nghĩa token | Thêm token chữ riêng `--primary-strong` |
| 64 chỗ chữ 9–11 px | 66 chỗ | Tính cả 10,5 px, không tính stories |
| 149 lần `font-bold` trở lên | 153 lần | Web chỉ tải weight tới 800, nên `font-black` trông giống `font-extrabold` |
| 22 file dùng màu Tailwind thô | 27 file | 24 ở web, 3 ở uikit |
| `font-heading` ở 33 dòng, không có token | Đúng | 25 file |
| Không xử lý giảm chuyển động | Đúng | Recharts 3.9 tự tôn trọng; Framer Motion, CSS và nền WebGL ở trang đăng nhập thì không |
| Khung phản hồi có màu cứng | Đúng | Chữ trong khung hiện vẫn đủ tương phản. Lý do sửa là lệch theme, không phải tương phản |
| Số từ đến hạn hiện 2 lần | **3 lần** | Badge, số lớn và chữ trên nút |
| Tổng số từ hiện 2 lần | **3 lần** | Hai lần trong thẻ chính, một lần ở thẻ phân bố trí nhớ |
| `MotionConfig` đặt ở `layout.tsx` | Sửa lại | File đó là server component. Đặt ở `WEB/shared/components/providers/index.tsx` |

Phát hiện thêm:

| # | Vấn đề | Bằng chứng |
| --- | --- | --- |
| N1 | Sidebar luôn hiện, mặc định rộng `w-64`; không có class ẩn trên màn nhỏ | `sidebar.tsx`, `WEB/store/ui.store.ts` (thiếu cookie thì mở rộng). Đo ở 375 px: sidebar 256, khung 95, nội dung 47 px, giống nhau ở tổng quan, từ vựng, thư mục, chủ đề, danh sách từ, cần ôn và cài đặt. Ảnh `*--375.jpg` |
| N2 | Viền focus `ring-primary/40` chỉ 1,33–1,38 ở light và khoảng 2,2 ở dark; chuẩn là 3 | `button.tsx`, `switch.tsx`, `tabs.tsx`, `input.tsx`, `segmented-tabs.tsx` |
| N3 | Bốn phần tử bấm được nhưng tắt hẳn viền focus | link ở `sidebar.tsx`, `mastery-overview-card.tsx`, `plant-mastery-ring.tsx`, `segmented-mastery-gauge.tsx` |
| N4 | Thẻ chuỗi ngày: chữ trắng trên cam 1,71–3,59, sai ở cả hai theme | `hero-streak-card.tsx` |
| N5 | Chữ mờ `text-muted-foreground/60` chỉ 2,42–2,54 ở light, 3,29 ở dark; có cả placeholder của ô nhập | `input.tsx`, `sidebar.tsx`, `study-flashcard.tsx`... |
| N6 | Mặt sau của thẻ và hàng nút đánh giá đang ẩn vẫn nhận focus bằng Tab | `study-flashcard.tsx`, `study-view.tsx` (`opacity-0`) |
| N7 | Thẻ thư mục là `div` có `onClick`, không dùng được bằng bàn phím | `folder-card.tsx` |
| N8 | Tên thư mục trên ảnh bìa sáng: xấu nhất khoảng 2,5 | `folder-card.tsx`, lớp phủ `via-black/30` |
| N9 | Nút xóa: chữ trắng 3,02–4,27, mã màu cứng | `button.tsx:21` |
| N10 | Công tắc khi tắt gần như lẫn vào nền ở light (1,20) | `switch.tsx` |

## 3. Token

Chỉ sửa trong `UI/styles/globals.css`.

### 3.1 Giá trị mới

| Token | Light: cũ → mới | Dark: cũ → mới | Dùng cho |
| --- | --- | --- | --- |
| `--primary` | `#66abff`, giữ | `#66abff`, giữ | Nền nút, mảng màu |
| `--primary-foreground` | `#ffffff` → `#002757` | `#0b0f17`, giữ | Chữ, icon trên nền `--primary` |
| `--primary-strong` (mới) | `#2054a8` | `#66abff` | Chữ, icon, thanh tiến độ màu chính trên nền trang |
| `--success` | `#10b981` → `#065f46` | `#10b981`, giữ | Chữ, icon, nền nhạt |
| `--success-foreground` | `#ffffff`, giữ | `#0b0f17`, giữ | Chữ trên nền đặc |
| `--warning` | `#f59e0b` → `#92400e` | `#f59e0b`, giữ | Như trên |
| `--warning-foreground` | `#ffffff`, giữ | `#0b0f17`, giữ | |
| `--destructive` | `#ff4395` → `#9d174d` | `#ff4395` → `#ff74b1` | Như trên |
| `--destructive-foreground` | `#ffffff`, giữ | `#ffffff` → `#0b0f17` | |
| `--info` (mới) | `#075985` | `#38bdf8` | Badge `info`, đóng băng chuỗi |
| `--info-foreground` (mới) | `#ffffff` | `#0b0f17` | |
| `--input` | `#cbd5e1` → `#76869c` | `#334155` → `#64748b` | Viền ô nhập, checkbox, nền công tắc khi tắt |

`--border`, `--ring`, `--muted-foreground`, nền và bo góc giữ nguyên. `#002757` chính là màu `--ring` đang có ở light, nên không thêm sắc mới.

Khai báo trong `@theme inline`:

```css
--color-primary-strong: var(--primary-strong);
--color-info: var(--info);
--color-info-foreground: var(--info-foreground);
--font-heading: var(--font-sans);
```

### 3.2 Tương phản trước và sau

Cách tính: công thức WCAG 2.x, trộn màu trong suốt theo sRGB, cắt xuống hai số lẻ. "Thấp nhất" lấy trên năm nền: `card`, `background`, `popover`, `muted`, và `muted` 50% trên `card`.
Ngưỡng: chữ thường 4,5; chữ lớn, icon, viền điều khiển 3,0. Số in đậm là chưa đạt.

**Chữ trên nền đặc**

| Cặp | Light trước | Light sau | Dark trước | Dark sau |
| --- | ---: | ---: | ---: | ---: |
| Nút chính, mép trên | **2,37** | 6,18 | 8,06 | 8,06 |
| Nút chính, mép dưới gradient | **2,87** | 5,11 | 6,66 | 6,66 |
| Nút chính, lúc nhấn | **3,16** | 4,64 | 6,05 | 6,05 |
| Mục đang chọn ở sidebar | **2,37** | 6,18 | **2,37** | 8,06 |
| Nút xóa | **3,02–4,27** | 7,88 | **3,02–4,27** | 7,65 |
| Chữ trên `--success` | **2,53** | 7,68 | 7,56 | 7,56 |
| Chữ trên `--warning` | **2,14** | 7,09 | 8,93 | 8,93 |
| Chữ trên `--destructive` (số thông báo) | **3,23** | 7,88 | **3,23** | 7,65 |

**Chữ màu trên nền trang** (trên `card` / thấp nhất trên năm nền)

| Màu chữ | Light trước | Light sau | Dark trước | Dark sau |
| --- | ---: | ---: | ---: | ---: |
| Màu chính | **2,33 / 1,83** | 7,12 / 5,61 | 7,39 / 6,12 | 7,39 / 6,12 |
| Success | **2,49 / 1,96** | 7,54 / 5,94 | 6,92 / 5,73 | 6,92 / 5,73 |
| Warning | **2,10 / 1,66** | 6,96 / 5,48 | 8,18 / 6,77 | 8,18 / 6,77 |
| Destructive | **3,17 / 2,50** | 7,74 / 6,10 | 5,43 / **4,49** | 7,01 / 5,81 |
| Info | chưa có token | 7,42 / 5,85 | chưa có token | 8,20 / 6,79 |

**Badge: chữ màu trên nền nhạt 10%, đặt trên `card`**

| Badge | Light trước | Light sau | Dark trước | Dark sau |
| --- | ---: | ---: | ---: | ---: |
| `default` | **2,15** | 6,11 | 6,26 | 6,26 |
| `success` | **3,27** | 6,44 | 7,83 | 5,97 |
| `warning` | **2,90** | 5,96 | 8,74 | 6,97 |
| `destructive` | **2,81** | 6,50 | 4,90 | 6,07 |
| `info` | **3,56** | 6,34 | 6,98 | 6,89 |

Nền nhạt đậm tới 20% (hover, nhấn), thấp nhất trên bốn nền `card`, `background`, `popover`, `muted` 50%: light 4,56, dark 4,51. Vì vậy **không dùng nền nhạt quá 20%** với chữ cùng màu.

**Điều khiển và chữ mờ**

| Cặp | Light trước | Light sau | Dark trước | Dark sau |
| --- | ---: | ---: | ---: | ---: |
| Viền focus trên `background` | **1,33** | 13,11 | **2,23** | 8,06 |
| Viền ô nhập trên `card` | **1,45** | 3,64 | **1,69** | 3,69 |
| Nền công tắc tắt trên `card` | **1,20** | 3,64 | **1,69** | 3,69 |
| Nút tròn của công tắc khi bật | **2,37** | 6,46 | **2,37** | 8,06 |
| Placeholder trên `card` | **2,52** | 5,78 | **3,08** | 6,28 |
| Nhãn nhóm ở sidebar | **2,42** | 5,24 | **3,38** | 7,48 |
| Chữ `HighlightText` | **1,99** | 6,08 | 5,12 | 5,12 |

## 4. Gói commit cho FE

**Thứ tự làm (BA chốt):** UI-01a → UI-08 → UI-10 → UI-01b → UI-02 → UI-12a → UI-11 → UI-03 → UI-09 → UI-12b → UI-05a → UI-05b → UI-06 → UI-07.
Số gói bên dưới chỉ là tên để `backlog.md` tham chiếu, không phải thứ tự.

Mỗi gói là một commit trong submodule `frontend`, nhánh `lumen-complete`. Kiểm chung cho mọi gói:

```powershell
# trong frontend/
pnpm lint
pnpm test
pnpm build
# trong frontend/apps/web
pnpm exec tsc --noEmit
```

Không dùng class ghi đè lên component chung. Cần kiểu mới thì thêm `variant` ở uikit.

### Gói 1. UI-01a: màu chữ nút chính (commit riêng)

| File | Đổi |
| --- | --- |
| `UI/styles/globals.css` | `--primary-foreground` ở light thành `#002757` |
| `WEB/features/dashboard/components/sidebar.tsx` | Ba chỗ `text-white` khi đang chọn thành `text-primary-foreground` |
| `WEB/features/vocabulary/components/cards/current-learning-folder-card.tsx` | Icon thư mục: bỏ `text-white`, để thừa hưởng `text-primary-foreground` |
| `UI/styles/__tests__/contrast.spec.ts` (mới) | Đọc `globals.css`, tính tương phản hai theme bằng hàm thuần, không thêm thư viện |

AC:
- Khi chạy `contrast.spec.ts`, thì chữ trên nút chính đạt ≥ 4,5 ở mép trên, mép dưới và lúc nhấn, cả hai theme; `--primary` vẫn là `#66abff`.
- Khi mở sidebar ở hai theme, thì chữ và icon của mục đang chọn dùng `--primary-foreground`.
- Khi revert commit này, thì chỉ màu chữ trên nền chính đổi lại.

### Gói 2. UI-01b: chữ màu chính trên nền sáng

| File | Đổi |
| --- | --- |
| `UI/styles/globals.css` | Thêm `--primary-strong` và ánh xạ `@theme` |
| `UI/components/ui/badge.tsx` | `default`: `bg-primary-strong/10 text-primary-strong` |
| `WEB/features/vocabulary/components/cards/vocabulary-word-card.tsx` | Tên từ: `text-foreground` |
| `WEB/shared/components/highlight-text.tsx` | `text-primary` thành `text-primary-strong`, giữ nền `bg-primary/20` |
| Các file còn lại dùng `text-primary` | Chữ và icon thành `text-primary-strong`. Không đổi `text-primary-foreground` |
| Thanh tiến độ dùng `bg-primary` | Thành `bg-primary-strong` (light 2,12 → trên 5). Nền nút giữ `bg-primary` |

AC:
- Khi tìm `text-primary` đứng riêng trong `UI/` và `WEB/` (trừ stories), thì không còn kết quả.
- Khi chạy `contrast.spec.ts`, thì `--primary-strong` đạt ≥ 4,5 trên cả năm nền và trên nền nhạt 10%, hai theme.

### Gói 3. UI-02: token trạng thái (commit riêng)

| File | Đổi |
| --- | --- |
| `UI/styles/globals.css` | Success, warning, destructive, info theo bảng 3.1 |
| `UI/components/ui/badge.tsx` | `success`, `warning`, `destructive`, `info`: `bg-<token>/10 text-<token>`; bỏ các lớp `dark:` |
| `UI/components/ui/button.tsx` | `destructive`: `bg-destructive text-destructive-foreground hover:bg-destructive/90`; bỏ gradient và mã màu cứng |
| `UI/components/ui/button.tsx` | Thêm ba variant `success-soft`, `warning-soft`, `destructive-soft`: `bg-<token>/10 text-<token> hover:bg-<token>/15 active:bg-<token>/20`, không viền |
| `UI/components/ui/sonner.tsx` | Icon dùng `text-success`, `text-warning` |
| `WEB/features/study/components/study-rating-button.tsx` | Chọn variant theo `sentiment`; bỏ bảng class và prop `fill` (không nơi nào dùng `solid`); bỏ `opacity-80` ở phím tắt vì làm chữ còn 3,8–4,3 ở light |

AC:
- Khi chạy `contrast.spec.ts`, thì chữ trên nền đặc, chữ trên năm nền, và chữ trên nền nhạt tới 20% đều ≥ 4,5 ở hai theme.
- Khi đọc `study-rating-button.tsx`, thì không còn `border`, `emerald`, `amber`, `rose`.
- Khi xem nút xóa và nút đánh giá, thì nhận ra được qua chữ hoặc icon, không chỉ qua màu. Ở light, warning và destructive đều sẫm nên người mù màu đỏ-lục khó phân biệt.

### Gói 4. UI-03: khung phản hồi

File: `WEB/features/study/components/study-feedback-drawer.tsx`.

- Bỏ `bg-[#183a31]`, `bg-[#4e1d1f]`, `text-white`, `backdrop-blur-xl`. Dùng nền `bg-popover` có sẵn của `SheetContent`.
- Icon và tiêu đề: `text-success` hoặc `text-destructive`. Giữ icon `check` / `x` và chữ tiêu đề.
- Đáp án đúng: `text-success`, giữ gạch chân. Từ: `text-foreground`. Nghĩa và loại từ: `text-muted-foreground`.
- Bỏ icon `flag`. Khung ảnh: `bg-muted`, bỏ viền.

AC:
- Khi trả lời đúng và sai ở hai theme, thì khung theo nền của theme; tiêu đề đạt ≥ 4,5 (light 7,68 / 7,88; dark 6,92 / 7,01).
- Khi xem ảnh ở thang xám, thì vẫn phân biệt được đúng và sai nhờ icon và chữ.
- Khi nhấn Space hoặc Enter, thì sang câu tiếp như hiện nay.

### Gói 5. UI-09: focus, ô nhập và chữ mờ

| File | Đổi |
| --- | --- |
| `UI/components/ui/{button,switch,tabs,segmented-tabs,checkbox,scroll-area}.tsx` | `focus-visible:ring-2 focus-visible:ring-ring`. Button thêm `ring-offset-2 ring-offset-background`, vì ở dark `--ring` trùng màu nút |
| `UI/components/ui/input.tsx` | `border-input`; focus `border-ring ring-2 ring-ring`; placeholder `text-muted-foreground`; `dark:bg-input/30` thành `dark:bg-muted/50`, các nền `input/*` khi khóa thành `bg-muted/50` |
| `UI/components/ui/checkbox.tsx` | `dark:bg-input/30` thành `dark:bg-muted/50` |
| `UI/components/ui/switch.tsx` | Tắt `bg-input`, bật `bg-primary-strong`, nút tròn `bg-background` |
| `UI/styles/globals.css` | `--input` theo bảng 3.1. Đổi cùng commit với ba file trên, vì `bg-input/*` đang phụ thuộc token này |
| `sidebar.tsx`, `mastery-overview-card.tsx`, `plant-mastery-ring.tsx`, `segmented-mastery-gauge.tsx`, `heatmap-grid.tsx` | Thêm hoặc sửa focus thành `ring-2 ring-ring` |
| Chỗ dùng `text-muted-foreground/40` đến `/80` cho chữ | Bỏ phần làm mờ. Icon trang trí ở trạng thái rỗng được giữ |
| `WEB/features/study/components/study-typing.tsx` | Bỏ class ghi đè viền, focus, bóng của `Input`; chỉ giữ cỡ chữ và chiều cao |

AC:
- Khi đi bằng Tab qua đăng nhập, sidebar, tổng quan, thư mục và phiên học, thì mọi điểm dừng có viền focus nhìn thấy ở hai theme.
- Khi chạy `contrast.spec.ts`, thì `--ring` và `--input` đạt ≥ 3 trên `card`, `background`, `popover`.

### Gói 6. UI-08: điện thoại

Hiện trạng ở 375 px: 375 − lề 24 − sidebar 256 − padding 48 = **47 px**, đúng với số đo trên trình duyệt. Tài liệu không cuộn ngang (`scrollWidth` 375) nhưng nội dung bên trong bị cắt: trang cần ôn cần 344 px, khung chỉ có 95 px. Ảnh cho thấy tiêu đề vỡ từng chữ, các ô chủ đề đè nhau, thanh nút học và hộp thông báo bị cắt. Khi đã thu gọn còn 223 px, trong khi riêng ô tìm kiếm đã rộng 240 px.

| File | Đổi |
| --- | --- |
| `WEB/features/dashboard/components/layout.tsx` | Khung sidebar `hidden md:flex`; bỏ lề và bo góc của khung nội dung dưới `md`; padding `px-4 md:px-10` |
| `WEB/features/dashboard/components/sidebar-nav.tsx` (mới) | Tách danh sách mục điều hướng khỏi `sidebar.tsx` để dùng chung |
| `WEB/features/dashboard/components/mobile-nav-sheet.tsx` (mới) | `Sheet side="left"` mở bằng `usePortal`; chọn mục thì đóng |
| `WEB/features/dashboard/components/header.tsx` | `IconButton` mở menu, `md:hidden`; ô tìm kiếm co theo chỗ trống (`min-w-0 flex-1 md:flex-none`), phím tắt ẩn dưới `sm` |
| `en.json`, `vi.json` | `openMenu` |

Ẩn hiện bằng class Tailwind, không rẽ nhánh JSX theo kích thước màn hình.

AC:
- Khi mở mọi trang chính ở 375 px, tiếng Anh và tiếng Việt, thì `scrollWidth` của tài liệu và của `#main-content` đều không vượt chiều rộng hiển thị, nội dung rộng ít nhất 340 px. Chỉ đo tài liệu là không đủ: bản hiện tại đã qua phép đo đó.
- Khi mở menu bằng bàn phím, thì Escape đóng được và mục đang ở được đánh dấu.
- Khi xem ở 1440 px, thì bố cục như trước.
- Khi vào phiên học ở 375 px, thì chữ "Ẩn phím tắt" không đè lên thanh tiến độ (`study-header.tsx`) và nội dung có lề hai bên ít nhất 16 px. Hiện cả hai đều lỗi, xem `study-choice--*--375.jpg`.

Nên làm trước Gói 7, vì tổng quan mới phải kiểm ở 375 px.

### Gói 7. UI-11: tổng quan một việc chính

**Replaced.** Build UI-11 from `dashboard-ui.md` and AC-513 to AC-521 in `backlog.md`. The text below is the old plan, kept for reference.

| File | Đổi |
| --- | --- |
| `WEB/features/dashboard/pages/overview-page.tsx` | Hàng đầu: `md:grid-cols-3`. Thẻ ôn hôm nay đứng đầu, `md:col-span-2`. Cột còn lại xếp dọc chuỗi ngày rồi mục tiêu |
| `hero-action-card.tsx` | Một số lớn "đến hạn", một câu ngắn, một nút. Bỏ Badge, bỏ `/{tổng}`, bỏ thẻ con. Tổng số từ chỉ còn ở `memory-retention-card.tsx` |
| `hero-action-card.tsx` | Có từ đến hạn: `RouteEnum.VOCABULARY_DUE`. Không có: `RouteEnum.VOCABULARY`. Hiện cả hai đều tới `VOCABULARY`. Dùng `useRouter` theo `D-21` |
| `hero-streak-card.tsx` | `Card` mặc định, chữ `text-foreground`, Badge `warning`. Màu ấm do ảnh ngọn lửa mang |
| `today-goal-progress-card.tsx` | Bỏ quầng sáng, bỏ hai thẻ con. Thanh tiến độ một màu: `bg-primary-strong`, đạt thì `bg-success`. Phút còn lại thành một dòng chữ |
| `streak-milestone-card.tsx` | Hai thẻ con thành hai dòng chữ có icon. Thanh tiến độ `bg-warning` |
| `en.json`, `vi.json` | `startReview` bỏ `{count}` |

AC:
- Khi mở tổng quan, thì số từ đến hạn và tổng số từ mỗi số hiện đúng một lần.
- Khi không có từ đến hạn, thì nút chính là "học từ mới" và dẫn tới trang từ vựng.
- Khi tìm `<Card` lồng trong `<Card` ở bốn thẻ trên, thì không còn, kể cả phần skeleton.
- Khi xem ở 375 px, thì thẻ ôn hôm nay nằm trên cùng và nút thấy được không cần cuộn ở chiều cao 812 px.

### Gói 8. UI-05a: giảm chuyển động

| File | Đổi |
| --- | --- |
| `WEB/shared/components/providers/index.tsx` | Bọc bằng `MotionConfig reducedMotion="user"` |
| `UI/styles/globals.css` | Khối CSS bên dưới |
| `WEB/features/auth/components/silk.tsx` | `useReducedMotion` của Framer Motion; bật giảm chuyển động thì `frameloop="demand"`, nền đứng yên |

```css
@media (prefers-reduced-motion: reduce) {
  *,
  ::before,
  ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .animate-spin {
    animation-duration: 1.5s !important;
    animation-iteration-count: infinite !important;
  }
}
```

Vòng xoay chờ được giữ vì nó báo trạng thái. Dialog và Sheet gỡ ngay khi đóng, không chờ hiệu ứng, nên không bị kẹt.

AC:
- Khi bật giảm chuyển động, thì thẻ lật tức thì, nền đăng nhập đứng yên, nút chờ vẫn quay.
- Khi bật giảm chuyển động, thì mở và đóng được dialog, sheet, menu, tooltip và làm trọn một phiên học.

### Gói 9. UI-05b: thang chữ

| Vai trò | Class |
| --- | --- |
| Số liệu chính, từ đang học | `text-3xl` đến `text-5xl font-extrabold` |
| Tiêu đề trang | `text-2xl sm:text-3xl font-bold` |
| Tiêu đề thẻ | `text-base font-semibold` |
| Nội dung | `text-sm`, `font-medium` khi cần nhấn |
| Nhãn, chú thích, Badge | `text-xs`, Badge `font-semibold` |

- Khai báo `--font-heading` ở `@theme` (mục 3.1). Cách này ít đụng file hơn gỡ class ở 25 file và không đổi hình ảnh hiện tại.
- Badge `sm`: `text-xs`, giữ khác biệt với `default` bằng padding ngang.
- Đổi 66 chỗ `text-[9px]` đến `text-[11px]` thành `text-xs`. `heatmap-grid.tsx` cần thêm `leading-none` và kiểm nhãn không đè nhau.
- `font-black` thành `font-extrabold`, vì web không tải weight 900.
- `CardTitle` ở uikit thành `font-semibold`; bỏ `font-bold font-heading` lặp ở các thẻ tổng quan.

AC:
- Khi tìm `text-\[(9|10|10\.5|11)px\]` và `font-black` trong `UI/` và `WEB/` (trừ stories), thì không còn kết quả.
- Khi xem tổng quan ở 375 px và 1440 px bằng tiếng Việt, thì không chữ nào bị cắt hoặc đè lên nhau.

### Gói 10. UI-06: flashcard và lộ trình chủ đề

Chờ SEED-05 và FIX-FE-02. Phần bàn phím không cần chờ dữ liệu, tách commit riêng để làm sớm.

| File | Đổi |
| --- | --- |
| `study-flashcard.tsx` | Bỏ ô nền quanh icon loa. Mặt sau thêm tối đa một câu ví dụ, `text-sm text-muted-foreground`, `line-clamp-2`; không có thì không dựng phần tử |
| `study-flashcard.tsx`, `study-view.tsx` | `inert` cho mặt thẻ và hàng nút đang ẩn |
| `folder-topic-grid.tsx` | Ô chủ đề thành `<button type="button">`, focus `ring-2 ring-ring`, `aria-pressed`. Bỏ `shadow-sm`. Số liệu dùng `text-success`, `text-warning` |
| `folder-topic-grid.tsx` | Badge "Học tiếp" cho **một** chủ đề: chủ đề đầu tiên theo thứ tự danh sách có `learnedCount < count` |
| `folder-card.tsx` | Thẻ thành `<button type="button">` có focus. Lớp phủ `from-black/80 via-black/60` |
| `en.json`, `vi.json` | `continueTopic` |

AC:
- Khi dùng Tab rồi Enter hoặc Space, thì chọn được chủ đề và thư mục, focus nhìn thấy ở hai theme.
- Khi thẻ chưa lật, thì Tab không dừng ở nút của mặt sau hay hàng đánh giá.
- Khi mọi chủ đề đã học xong, thì không có nhãn "Học tiếp".
- Khi từ không có ví dụ, thì mặt sau không có khoảng trống thừa.
- Khi ảnh bìa trắng hoàn toàn, thì tên thư mục vẫn đạt ≥ 4,5 (lớp phủ đen 60% cho 5,74).

### Gói 11a. UI-10: xóa 9 file không dùng

Theo `D-48`: `study-page`, `study-session-action-card`, `review-readiness-chart`, `daily-goal-widget`, `study-goal-consistency-chart`, `neon-gradient-card`, `highlighter`, `flashcard-review`, `flashcard-grade-buttons`. Commit riêng, kèm các khóa dịch chỉ những file này dùng.

AC: theo UI-10 trong `backlog.md`.

### Gói 11. UI-07: màu thô còn lại

| Đang dùng | Thay bằng | File trong `WEB/features` |
| --- | --- | --- |
| `emerald-*` | `success` | `activity-info-dialog`, `weekly-goal-tracker-card`, `streak-freeze-card`, `study-choice-meaning`, `study-choice-term`, `study-completed` |
| `amber-*` | `warning` | `activity-info-dialog`, `study-typing`, `current-learning-folder-card`, `notification-prompt-card`, `plant-mastery-ring` |
| `rose-*` | `destructive` | `weekly-goal-tracker-card`, `study-choice-meaning`, `study-choice-term`, `study-completed` |
| `sky-*`, `blue-*` có nghĩa | `info` | `streak-freeze-card`, `weekly-goal-tracker-card`, `study-completed`, `word-detail-sheet` |
| `blue-*`, `indigo-*` trang trí nền | `primary` | `auth/components/layout`, `welcome-language-page`, `dashboard/components/layout`, `study-view` |
| `slate-*` | `stroke-border` | `plant-mastery-ring` |
| `indigo-*` ở bản đồ hoạt động | `primary-strong` với độ đậm 20, 40, 60, 80, 100%; ô trống `bg-muted/50` | `heatmap.utils.ts` |
| `emerald-400`, `amber-400` trên ảnh bìa | `text-white` cho icon | `folder-card` |

Bản đồ hoạt động: năm mức trên `card` đạt 1,36 / 1,94 / 2,89 / 4,49 / 7,12 ở light và 1,44 / 2,25 / 3,48 / 5,18 / 7,39 ở dark. Mức thấp nhất nhạt có chủ ý; số chính xác nằm trong tooltip mở được bằng bàn phím.

AC:
- Khi tìm màu Tailwind thô trong `WEB/`, thì không còn kết quả, trừ màu thương hiệu của bên thứ ba.
- Khi trả lời trắc nghiệm, thì ô đúng và sai có icon hoặc chữ đi kèm màu.

## 5. Điều cần giữ

- Màu `--primary`, bo góc, bóng, cấu trúc portal, phím tắt trong phiên học.
- Màu chuyển sắc của biểu đồ tròn (`--chart-*`). Các mức cạnh nhau chỉ chênh 1,24–1,46 nên phải giữ danh sách nhãn và số bên dưới.
- Hình cây, cờ, logo Google và panel trái ở trang đăng nhập là minh họa, không đổi sang token.

Tham khảo nguyên tắc, không sao chép hình ảnh hay bố cục, từ các nguồn mà báo cáo đã ghi: Duolingo (một lộ trình rõ, ôn tập nằm trong lộ trình) dẫn tới Gói 7 và nhãn "Học tiếp"; Memrise (nghe trước rồi mới nhắc lại) dẫn tới việc để nút nghe nổi trên thẻ mà không cần hộp nền.

## 6. Phụ thuộc và rủi ro

| Rủi ro | Cách xử lý |
| --- | --- |
| Gói 1 và 3 đổi diện mạo toàn app | Commit riêng, có ảnh trước và sau, chủ xem lại theo `D-37` |
| Revert Gói 3 sau khi Gói 4 và các gói sau đã dùng `info`, variant `-soft` | Revert từ gói sau về trước, hoặc chỉ trả lại giá trị token |
| Đỏ hồng thương hiệu thành hồng sẫm ở light | Bắt buộc để đạt 4,5. Muốn giữ `#ff4395` thì chỉ dùng cho mảng trang trí |
| Gói 2 chạm nhiều file FE đang sửa lỗi | Làm Gói 1 đến 4 khi FE không giữ `word-detail-sheet.tsx` |
| `tailwind-merge` với tên màu mới | `contrast.spec.ts` không bắt được. Kiểm bằng ảnh sau của Badge và nút |

## 7. Ảnh trước và sau

Ảnh trước: `ui-before/`, chụp ngày 2026-12-24 trên bản mốc frontend `e417bc4`, tài khoản test. Ảnh sau: `ui-after/`, cùng tên file.
Tên file: `<man>--<theme>--<rong>.jpg`. Mỗi màn có `light`, `dark` và rộng 1440, 375.

| Màn | Đường dẫn hoặc cách mở | Gói 1 | Gói 3 | Ảnh trước |
| --- | --- | :-: | :-: | --- |
| `login` | `/login` | x | | Đủ |
| `login-error` | `/login`, gửi ô trống | | x | Đủ |
| `welcome` | `/welcome` | x | | Đủ |
| `overview` | `/` | x | x | Đủ |
| `overview-empty` | `/`, tài khoản chưa học | x | x | Đủ |
| `vocabulary` | `/vocabulary` | x | x | Đủ |
| `folders` | `/vocabulary/folders` | x | | Đủ |
| `topics` | `/vocabulary/folders/:id` | x | x | Đủ |
| `words` | `/vocabulary/folders/:id/topics/:topic` | x | | Đủ |
| `word-detail` | Bấm một từ | x | | Đủ |
| `due` | `/vocabulary/due` | x | | **Thiếu dữ liệu:** chỉ có trạng thái rỗng, chưa có từ đến hạn |
| `study-front`, `study-back` | Thẻ ghi nhớ, trước và sau khi lật | | x | Đủ |
| `study-wrong` | Khung phản hồi khi sai (câu nhập từ) | x | x | Đủ |
| `study-choice`, `study-correct` | Câu trắc nghiệm; khung phản hồi khi đúng | x | x | Đủ |
| `study-completed` | Cuối phiên | x | x | Đủ, không có danh sách từ sai |
| `delete-folder` | Hộp xác nhận xóa thư mục của mình | | x | Đủ |
| `notifications` | Mở chuông | | x | **Thiếu dữ liệu:** chưa có thông báo chưa đọc, không thấy chấm số |
| `settings` | `/settings` | x | x | Đủ |

Newer images of the dashboard, from frontend `27abf77` with sample data, are `ui-before/dashboard-*.jpg`; see `dashboard-ui.md`.

Lưu ý khi chụp ảnh sau:
- Tắt tiện ích ép tối (Dark Reader) trên trang, nếu không cả hai theme đều sai màu.
- Chờ dữ liệu tải xong. API giới hạn 100 yêu cầu mỗi phút; mở nhiều trang cùng lúc sẽ bị từ chối và ảnh chỉ có khung chờ.
- Tắt hiệu ứng chuyển màu khi đổi theme rồi chụp ngay.
- Ảnh phục vụ so sánh bằng mắt, là JPEG; không dùng để lấy mã màu.

## 8. Chưa kiểm được

- Tương phản tính từ token; các chỗ có `backdrop-blur`, bóng hoặc ảnh nền chưa đo trên ảnh.
- Lớp phủ thư mục tính cho trường hợp xấu nhất là ảnh trắng, chưa đối chiếu mọi ảnh bìa thật.
- `font-mono` khai báo Cousine nhưng web không tải phông này, nên phiên âm IPA dùng phông mono của máy. Mới xem trên Windows; chưa xem trên macOS và điện thoại.
- `prefers-reduced-motion` và thứ tự Tab chỉ đọc từ code.
- 375 px là khung trình duyệt thu nhỏ trên máy tính, chưa thử trên điện thoại thật.

## 9. Nhận diện

Ba hướng logo và khuyến nghị: `brand/README.md`. Ảnh minh họa: `image-style.md`. Phần dưới dùng chung cho cả ba hướng.

**Tính cách:** sáng sủa, điềm tĩnh, khích lệ. Lumen giống người bạn học kiên nhẫn: nói ngắn, chỉ rõ việc tiếp theo, không thúc ép và không trách khi người học quên hay bỏ lỡ một ngày.

**Màu**

| Vai trò | Nền sáng | Nền tối |
| --- | --- | --- |
| Hình chính của logo | `#2054a8` | `#66abff` |
| Ánh sáng, điểm nhấn | `#ffb422` | `#ffc95c` |
| Chữ "Lumen" | `#002757` | `#f8fafc` |
| Bản một màu | Đen hoặc `#002757` | Trắng |

Vàng chỉ là điểm nhấn: không dùng làm màu chữ, và không dùng thay `--warning`.

**Kiểu hình:** khối phẳng, góc bo mềm, đầu nét tròn, ít chi tiết. Một hình chỉ nói một ý. Logo, banner, ảnh từ và trạng thái rỗng dùng chung bảng màu này.

**Khoảng trống:** quanh logo chừa ít nhất 1/4 chiều cao biểu tượng. Từ 24 px trở xuống chỉ dùng biểu tượng, không kèm tên.

**Nên tránh**
- Chuyển sắc, bóng, viền sáng hoặc hình 3D trong logo và ảnh minh họa.
- Đặt logo trên ảnh chụp, nghiêng, kéo giãn hoặc đổi màu ngoài bảng trên.
- Vẽ lại bằng công cụ tạo ảnh AI. Chỉ sửa từ file SVG.
- Hình giống linh vật hoặc logo của ứng dụng học ngôn ngữ khác.
- Lời hứa, số liệu hoặc lời khen không có thật trên banner và ảnh chia sẻ.
