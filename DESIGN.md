# Hảo Cake — Design System

Nguồn chuẩn cho mọi giao diện của Hảo Cake: website, app điện thoại, trang quản trị.
Token trong file này khớp 1:1 với [`src/styles.css`](src/styles.css). Đổi một giá trị thì sửa ở cả hai nơi.
Trang xem trực quan: chạy `npm run dev`, mở `/#/design-system`.

**Gu chung:** xanh trời, kính mờ (glass), mềm và sáng. Ảnh bánh là nhân vật chính, giao diện lùi lại phía sau.
Màu nhấn chỉ có một (xanh dương). Chữ viết tay chỉ dùng để trang trí, không dùng cho chữ cần đọc.

---

## 1. Bảng màu

### Primary — Xanh Hảo Cake
| Token | Hex | Dùng cho |
| --- | --- | --- |
| `--hc-primary` | `#155BC4` | Nút chính, giá tiền, liên kết, mục đang chọn, vòng focus |
| `--hc-primary-hover` | `#0F4AA3` | Nút chính khi rê chuột hoặc khi nhấn |
| `--hc-primary-soft` | `#E3EEFE` | Nền mục đang chọn, nền nút phụ, nền ô icon |

Chữ trắng trên `#155BC4` đạt **6,31:1**; trên `#0F4AA3` đạt **8,30:1**.

### Secondary — Xanh trời (nền và lớp phụ)
| Token | Hex | Dùng cho |
| --- | --- | --- |
| `--hc-sky-top` | `#B2D9FD` | Mép trên của nền trời |
| `--hc-bg` | `#D3EAFE` | Nền trời giữa trang |
| `--hc-sky-low` | `#E6F3FE` | Vùng sáng của nền trời |
| `--hc-sidebar` | `#1A4880` | Sidebar admin (chữ trắng 9,20:1) |
| `#D3E4FD` | — | Nền khi rê chuột lên nút ghost và icon |

Nền trời được vẽ một lần trên `body::before`, gồm gradient dọc, quầng sáng trắng và mây mờ ở đáy. Trang không tự vẽ nền riêng.

### Surface — Bề mặt
| Token / lớp | Giá trị | Dùng cho |
| --- | --- | --- |
| `.tile` | `#FFFFFF`, viền `--hc-line` | Card sản phẩm, card danh mục, khối nội dung nhỏ |
| `.glass` / `--hc-surface` | `rgba(246,250,254,.8)` + blur 14px, viền trắng | Khối lớn nằm trên nền trời: hero, dải tính năng, panel |
| `--hc-panel` | `#F3F8FD` | Nền vùng làm việc của admin, đầu bảng |
| Header / footer | trắng 60–65% + blur | Thanh trên cùng, chân trang |
| `--hc-line` | `#D6E4FA` | Viền card, đường kẻ chia (chỉ để trang trí) |
| `--hc-line-strong` | `#7592C6` | Viền ô nhập: đạt 3:1 để thấy được đâu là ô nhập |

Quy tắc kính: nền kính mờ tối thiểu 60% trắng. Không dùng `bg-white/10` trên nền sáng.

### Text — Chữ
| Token | Hex | Dùng cho | Tương phản trên trắng / trên `--hc-bg` |
| --- | --- | --- | --- |
| `--hc-ink` | `#0E2A5E` | Tiêu đề, tên sản phẩm, số liệu | 13,89 / 9,42 (trên `--hc-sky-top`) |
| `--hc-text` | `#334A73` | Chữ thân | 8,87 |
| `--hc-muted` | `#4D6186` | Chữ phụ: ngày, số đánh giá, chú thích | 6,23 / 5,04 |
| placeholder | `#64779C` | Gợi ý trong ô nhập | 4,51 |

Không dùng chữ nhạt hơn `--hc-muted` cho nội dung cần đọc.

### Trạng thái và điểm nhấn
| Token | Chữ / nền | Dùng cho | Tương phản |
| --- | --- | --- | --- |
| `--hc-success` / `--hc-success-bg` | `#15803D` / `#DCFCE7` | Đã giao, giảm giá, "Đã mua hàng" | 4,57 |
| `--hc-warning` / `--hc-warning-bg` | `#B45309` / `#FEF3C7` | Đang xử lý | 4,51 |
| `--hc-danger` / `--hc-danger-bg` | `#B91C1C` / `#FEE2E2` | Lỗi, xoá, số trên giỏ hàng | 5,30 (chữ trắng trên đỏ: 6,47) |
| `--hc-star` | `#F59E0B` | Sao đánh giá; luôn đi kèm số điểm | — |

Màu không bao giờ là tín hiệu duy nhất: trạng thái luôn có chữ, lỗi luôn có câu mô tả.

---

## 2. Font chữ

| Vai trò | Font | Độ đậm | Ghi chú |
| --- | --- | --- | --- |
| **Heading** | Be Vietnam Pro | 700 (tiêu đề), 600 (tên card) | Đủ dấu tiếng Việt, nét tròn nhẹ, đọc rõ ở cỡ nhỏ |
| **Body** | Be Vietnam Pro | 400, 500 | Một họ font cho cả trang, nhịp chữ đồng đều |
| Chữ viết tay (trang trí) | Dancing Script | 600–700 | Khẩu hiệu, "Happy Day!", lời cảm ơn. Không dùng cho nút, giá, nhãn |
| Logo | HaoCakeLogo (`src/assets/fonts`) | — | Chỉ dùng cho chữ "Hảo Cake" |

Token: `--hc-font`, `--hc-script`, `--hc-logo`. Nạp từ Google Fonts trong `index.html`.

Đã cân nhắc các cặp do skill ui-ux-pro-max gợi ý (Varela Round + Nunito Sans, Caveat + Quicksand, Great Vibes + Cormorant) và không chọn:
- Varela Round và Great Vibes thiếu dấu tiếng Việt.
- Cặp serif hợp với trang cưới hơn là một tiệm bánh thân thiện.

### Thang cỡ chữ
| Cấp | Cỡ / dòng | Dùng cho |
| --- | --- | --- |
| Display (script) | 56–88px | Chữ "Hảo Cake" ở hero (font logo) |
| H1 | 28–32px / 1.2, 700 | Tên trang, tên sản phẩm |
| H2 (`.h-sec`) | 20–22px / 1.3, 700 | Tên khối: "Bánh bán chạy", "Đánh giá" |
| H3 | 15–17px / 1.35, 600 | Tên card, tên mục |
| Body | 14–15px / 1.6 | Mô tả, đoạn văn (16px trên điện thoại khi là đoạn dài) |
| Small | 13px | Chú thích, số đánh giá, nhãn phụ |
| Micro | 11–12px | Badge, số trên giỏ. Không nhỏ hơn 11px |
| Giá | 17–28px, 700, `tabular-nums` | Luôn dùng `.price` |

- Đoạn văn tối đa khoảng 70 ký tự mỗi dòng (`max-w-prose`, hoặc `max-w-xl` cho mô tả ngắn).
- Số tiền viết dạng `299.000đ`; điểm dùng dấu phẩy, ví dụ `4,9`.

---

## 3. Khoảng cách (spacing)

Bước 4px. Chỉ dùng các giá trị trong thang:

| Token | px | Tailwind | Dùng cho |
| --- | --- | --- | --- |
| `space-1` | 4 | `1` | Icon với chữ trong badge |
| `space-2` | 8 | `2` | Icon với chữ trong nút, các dòng trong một nhóm |
| `space-3` | 12 | `3` | Khe giữa các card trên điện thoại, padding card nhỏ |
| `space-4` | 16 | `4` | Khe lưới card, padding card |
| `space-5` | 20 | `5` | Padding khối nội dung |
| `space-6` | 24 | `6` | Padding panel lớn, khoảng giữa tiêu đề khối và nội dung |
| `space-8` | 32 | `8` | Khoảng giữa các nhóm trong một khối |
| `space-10` | 40 | `10` | Khoảng giữa hai cột lớn |
| `space-12` | 48 | `12` | **Khoảng giữa các khối của trang** (`pt-12`) |
| `space-16` | 64 | `16` | Trước footer, lề ngang màn rất rộng |

**Khung trang (`.wrap`):** rộng tối đa 1760px, căn giữa. Lề ngang theo bề rộng màn:

| Màn | < 640px | ≥ 640px | ≥ 1024px | ≥ 1536px |
| --- | --- | --- | --- | --- |
| Lề ngang | 16px | 24px | 40px | 64px |

**Lưới sản phẩm:**

| Màn | Điện thoại | ≥ 768px | ≥ 1024px | ≥ 1536px |
| --- | --- | --- | --- | --- |
| Số cột | 2 | 3 | 4 | 5–6 |

**Dải trượt ngang (`<Rail>`):** dùng khi một nhóm thẻ chỉ được chiếm một dòng (Danh mục bánh ở trang chủ). Số thẻ thấy cùng lúc: điện thoại 2,3 (thẻ thứ ba lộ một phần để biết còn vuốt được), ≥640px 4, ≥1024px 5, ≥1280px 6, ≥1536px 7. Nút trước / sau tròn 44px đặt cạnh "Xem tất cả" ở đầu khối (ẩn trên điện thoại, ở đó vuốt bằng tay). Mỗi lần bấm trượt đúng một trang thẻ, có điểm dừng ở mép thẻ. Nút mờ đi ở hai đầu, mép mờ chỉ hiện ở phía còn thẻ. Đủ chỗ cho mọi thẻ thì ẩn hai nút. Thêm `auto` thì dải tự trôi chậm từ phải sang trái (28px/giây) và nối vòng liền mạch. Dải dừng khi rê chuột, chạm hoặc focus bằng bàn phím, rồi chạy lại sau 2 giây. Không tự trôi khi người dùng bật giảm chuyển động.

**Điện thoại:** lề màn 16px, khe giữa các card 12px. Cộng thêm `env(safe-area-inset-*)` cho tai thỏ và thanh home.

---

## 4. Bo góc

| Token | px | Tailwind | Dùng cho |
| --- | --- | --- | --- |
| `radius-sm` | 8 | `rounded-lg` | Chip, mục trong menu |
| `radius-md` | 12 | `rounded-xl` | **Nút, ô nhập**, ảnh nhỏ, nút icon |
| `radius-lg` | 16 | `rounded-2xl` | **Card sản phẩm**, card danh mục, dropdown |
| `radius-xl` | 24 | `rounded-3xl` | Panel lớn, khối kính, ảnh lớn |
| `radius-2xl` | 32 | `rounded-[32px]` | Khung ảnh hero |
| `radius-device` | 40 / 48 | — | Khung điện thoại (bản mẫu) |
| `radius-full` | 9999 | `rounded-full` | Badge, avatar, chấm trạng thái |

**Quy tắc lồng nhau:** khối bên trong luôn bo nhỏ hơn khối bao ngoài một bậc.
Ví dụ: card `rounded-2xl` (16px) chứa ảnh `rounded-xl` (12px); panel `rounded-3xl` (24px) chứa card `rounded-2xl`.

---

## 5. Độ nổi, lớp chồng

| Mức | Bóng | Dùng cho |
| --- | --- | --- |
| 0 | không | `.tile` khi đứng yên |
| 1 | `0 14px 34px -20px rgba(21,91,196,.55)` | `.glass` |
| 2 | `0 22px 40px -22px rgba(21,91,196,.55)` | Card khi rê chuột |
| 3 | `0 30px 60px -30px rgba(21,91,196,.7)` | Dropdown, menu, khung điện thoại |

Bóng luôn mang sắc xanh, không dùng bóng đen xám.

**Thứ tự lớp (z-index):**

| z-index | Lớp |
| --- | --- |
| 10 | Nội dung nổi trong card |
| 30 | Dropdown |
| 40 | Header dính |
| 50 | Menu điện thoại, modal, thanh chuyển giao diện |
| 60 | Thanh tiến trình chuyển trang |

---

## 6. Quy tắc trạng thái

Chuyển động dùng một đường cong `--hc-ease: cubic-bezier(.22,1,.36,1)`, ở hai tốc độ:
- `--hc-fast` (220ms): đổi màu, viền.
- `--hc-slow` (700ms): đổi dáng (nhấc lên, phóng ảnh).

Chỉ đổi `transform`, `opacity`, `color`, `box-shadow`; không đổi `width`, `height`, `margin`.

### Hover (chỉ trên thiết bị có chuột: `@media (hover: hover)`)
| Phần tử | Khi rê chuột |
| --- | --- |
| Nút chính | Nền `--hc-primary-hover`, nhấc 2px, bóng đậm hơn, vệt sáng lướt qua 900ms, mũi tên nhích 3px |
| Nút viền / nút phụ | Nền `--hc-primary-soft` / `#D3E4FD`, nhấc 2px |
| Nút ghost, nút icon | Nền `#D3E4FD`, chữ `--hc-primary` |
| Card bấm được | Nhấc 5px, viền `#9CC0F2`, bóng mức 2; ảnh bên trong phóng 1,06 trong 1,1 giây |
| Liên kết menu | Chữ `--hc-primary`, gạch chân 2px trượt từ trái |
| Liên kết trong chữ | Gạch chân chạy từ trái (`.ul-link`) |
| Chip | Viền `#9CC0F2`, chữ `--hc-primary` |

Mọi thứ bấm được đều có `cursor: pointer`, và hover không làm xô lệch các phần tử khác.

### Focus (bàn phím)
- `outline: 2px solid var(--hc-primary); outline-offset: 2px`, dùng `:focus-visible` để chỉ hiện khi dùng bàn phím.
- Ô nhập khi focus: viền `--hc-primary` và quầng `0 0 0 3px rgba(21,91,196,.15)`.
- Không bao giờ chỉ viết `outline: none` mà không có thứ thay thế.
- Thứ tự Tab theo thứ tự nhìn. Phím Esc đóng menu và modal.

### Active (đang nhấn)
- Nút thu về `scale(.97)` trong 120ms.
- Mục đang chọn: nền `--hc-primary-soft`, chữ `--hc-primary`, kèm `aria-current="page"` hoặc `aria-pressed`.

### Disabled
- `opacity: .45`, bỏ bóng, `pointer-events: none`.
- Dùng thuộc tính `disabled` (hoặc `aria-disabled="true"` khi vẫn cần focus để đọc lý do).
- Có lý do thì ghi ngay cạnh, ví dụ "Chọn kích thước trước". Không để người dùng đoán.

### Loading
Một hệ thống cho web, app và admin: cùng màu xanh `--hc-primary`, cùng nhịp xoay 0,9s, cùng sóng sáng 1,6s. Chọn theo việc đang chờ, không tự chế kiểu mới:

| Tình huống | Dùng | Cách hiện |
| --- | --- | --- |
| Biết trước hình nội dung (danh sách, card, ảnh) | `.skeleton` | Khối `#dfeafb` đúng hình nội dung thật. **Một sóng sáng chung** chạy qua mọi khối trên màn (`background-attachment: fixed`), nên nhiều khối trông như một lớp, không nhấp nháy lệch nhau |
| Ảnh | `<Img>` | Khung là `.skeleton` trong lúc tải; tải xong ảnh hiện dần từ nhoè (blur 12px) sang nét trong 600ms. `loading="lazy"`, khung có sẵn tỉ lệ |
| Chờ cả màn, chưa biết nội dung | `<Loader>` | Vòng sáng xoay quanh cupcake "thở" trong khối kính tròn, chữ "Đang …" kèm ba chấm nảy. Chỉ hiện sau 260ms để chờ ngắn không bị chớp. Màn chờ trong `index.html` là bản HTML thuần của đúng dáng này |
| Nút đang gửi | `aria-busy="true"` + `disabled` | Chữ ẩn, vòng xoay 20px ở giữa, nút giữ nguyên bề rộng. Nút chính **không mờ đi** như nút khoá mà có vệt sáng chạy qua. Chặn bấm lần hai |
| Chờ nhỏ trong dòng, trong ô | `<Spin>` / `.hc-spin` | Vòng có đuôi mờ dần, 3 cỡ: `sm` 16px, mặc định 20px, `lg` 28px |
| Chuyển trang | `.route-bar` | Trang cũ mờ dần (280ms), trang mới trồi lên (620ms), thanh xanh 3px có quầng sáng ở mép trên. Header đứng yên |
| Việc lâu hơn 3 giây | | Ghi chữ cụ thể, ví dụ "Đang gửi đơn…", thay vì chỉ có vòng xoay |

### Lỗi và rỗng
- **Lỗi ô nhập:** viền `--hc-danger`, câu lỗi 13px ngay dưới ô (nói cách sửa), ô có `aria-invalid`. Lỗi tự xoá khi người dùng sửa ô đó.
- **Danh sách rỗng:** icon, một câu giải thích và một nút dẫn đi tiếp, ví dụ "Xem các mẫu bánh".

### Giảm chuyển động
Khi bật `prefers-reduced-motion: reduce`, mọi hiệu ứng rút về 1ms và khối cuộn tới hiện ngay.

---

## 7. Quy tắc riêng cho điện thoại

- **Vùng chạm** tối thiểu 44×44px. Nút chính cao 48px, đặt ở đáy màn trong tầm ngón cái.
- **Ô nhập** chữ 16px, để iPhone không tự phóng to khi chạm vào.
- **Thanh tab dưới:** 4 mục, mỗi mục icon 24px kèm nhãn 11–12px; mục đang chọn màu `--hc-primary`.
- **Safe area:** `index.html` có `viewport-fit=cover`. Dùng các lớp có sẵn trong `styles.css`, không tự viết `env()` rải rác:

  | Lớp | Đặt ở đâu | Giá trị |
  | --- | --- | --- |
  | `.safe-t`, `.safe-x` | Khung ngoài cùng của app | Né tai thỏ, né hai mép khi xoay ngang |
  | `.safe-b-tab` | Thanh tab dưới | `max(12px, env(safe-area-inset-bottom))` |
  | `.safe-b-bar` | Thanh nút dưới (Thêm vào giỏ, Đặt ngay) | `max(24px, inset + 8px)` |
  | `.safe-b-page` | Màn không có thanh dưới (đăng nhập, đặt hàng xong) | `max(32px, inset + 16px)` |

  Nền của thanh dưới phải kéo xuống tận mép máy, chỉ nội dung mới được đẩy lên.
- **Chuyển màn:** màn mới trượt vào từ phải (560ms), không dùng hiệu ứng nảy.
- **Không có hover:** mọi thông tin phải thấy được mà không cần rê chuột.

---

## 8. Mẫu màn: Đăng nhập / Đăng ký

- **Đường dẫn:** web `/#/dang-nhap`, `/#/dang-ky`, `/#/tai-khoan`, `/#/dat-lai-mat-khau` (`src/web/AuthPage.jsx`); app `/#/app/dang-nhap`, `/#/app/dang-ky`. Kiểm tra form ở `src/shared/auth.js`, gọi Supabase Auth ở `src/shared/account.js`.
- **Bố cục web:** trang đứng riêng, không có header và footer của shop. Bên trái là ảnh bánh trong khung vòm (như tủ kính), quanh đó có các thẻ kính trôi chậm 6,5–8,5 giây. Bên phải là card form. Dưới 1024px thì ảnh vòm thay bằng dải ảnh ngắn đặt trên form.
- **Một khung, hai chế độ:** nút gạt có viên nền trượt (500ms). Form đổi tại chỗ, địa chỉ đổi bằng `replace()` của router, không chạy hiệu ứng chuyển trang.
- **Đăng ký:** đồng hồ độ mạnh mật khẩu 4 vạch, luôn kèm chữ (Yếu / Tạm được / Mạnh / Rất mạnh). Email bắt buộc (dùng để đăng nhập và lấy lại mật khẩu), số điện thoại bắt buộc (để tiệm gọi xác nhận đơn). Ô đồng ý điều khoản bắt buộc.
- **Gửi form:** lỗi thì focus vào ô sai đầu tiên. Hợp lệ thì nút chuyển sang `aria-busy`, xong thì hiện màn thành công có vòng toả. Lỗi máy chủ gắn được vào một ô thì hiện dưới ô đó, còn lại hiện thành khung đỏ ngay trên nút.
- **Đăng nhập bằng email.** Đăng nhập bằng số điện thoại cần dịch vụ SMS trả phí, chưa bật.
- **Còn chờ xác nhận email:** hiện màn "Kiểm tra hộp thư" có nút gửi lại. Nút Google chỉ hiện khi đã bật Google trong Supabase.

---

## 9. Nên và không nên

| Nên | Không nên |
| --- | --- |
| Icon SVG nét (bộ `Icon` trong `src/shared/ui.jsx`), cỡ 18–24px | Dùng emoji làm icon |
| Một màu nhấn xanh; đỏ chỉ dành cho lỗi, xoá, số trên giỏ | Thêm màu nhấn thứ hai cho đẹp |
| Ảnh chụp bánh thật, cùng tông sáng | Ảnh minh hoạ vẽ, ảnh tối mờ |
| Chữ viết tay cho câu trang trí | Chữ viết tay trên nút, giá, nhãn form |
| Nút có 4 dạng: primary, outline, soft, ghost | Tự đặt thêm kiểu nút mới |
| Kính trắng ≥ 60% trên nền trời | Kính gần trong suốt làm chìm chữ |

---

## 10. Bản đồ code

| Thứ | Ở đâu |
| --- | --- |
| Token màu, font, chuyển động; lớp `.btn`, `.field`, `.chip`, `.glass`, `.tile`, `.skeleton` | `src/styles.css` |
| Icon, Logo, Img, Stars, Rating, StatusBadge, Loader, Spin, Rail | `src/shared/ui.jsx` |
| ProductCard, Totals, QtyControl, EmptyCart | `src/shared/commerce.jsx` |
| Trang xem design system | `src/design-system/DesignSystemPage.jsx` (`/#/design-system`) |

**Đổi thương hiệu:**
- Màu nhấn: `--hc-primary` và `--hc-primary-hover`.
- Nền: `--hc-sky-top`, `--hc-bg`, `--hc-sky-low`.
- Font: `--hc-font`, `--hc-script` (nhớ đổi cả link Google Fonts trong `index.html`).
