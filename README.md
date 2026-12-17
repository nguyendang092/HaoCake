# Hảo Cake

Tiệm bánh Hảo Cake: website bán hàng, app mobile và trang quản trị. React + Vite + Tailwind, một file `index.html`.

## Chạy

```
npm install
npm run dev      # mở http://localhost:5173/
npm run build
npm run preview
```

## Các giao diện (một file HTML, chuyển bằng đường dẫn)

| Đường dẫn | Giao diện |
| --- | --- |
| `/#/` | Website: trang chủ |
| `/#/danh-muc`, `/#/danh-muc/socola` | Website: danh mục bánh, 12 loại, lọc theo dịp và giá, sắp xếp |
| `/#/dip/sinh-nhat`, `/#/tim-kiem/<từ khoá>` | Website: bánh theo dịp, kết quả tìm kiếm |
| `/#/dat-banh` | Website: đặt bánh theo yêu cầu |
| `/#/gioi-thieu`, `/#/lien-he` | Website: giới thiệu, liên hệ (bản đồ, form, câu hỏi thường gặp) |
| `/#/san-pham/1` | Website: chi tiết sản phẩm, đánh giá của khách |
| `/#/dang-nhap`, `/#/dang-ky` | Website: đăng nhập, đăng ký |
| `/#/gio-hang` | Website: giỏ hàng |
| `/#/thanh-toan` | Website: thanh toán (cách nhận, ngày giờ, nến, lời chúc, VietQR / đặt cọc / COD) |
| `/#/don-hang/HC…`, `/#/don-hang/YC…` | Website: theo dõi đơn, mã QR chuyển khoản, yêu cầu bánh theo mẫu |
| `/#/tra-cuu-don` | Website: khách tra cứu đơn bằng mã đơn + số điện thoại |
| `/#/tai-khoan` | Website: tài khoản, lịch sử đơn của khách đã đăng nhập |
| `/#/app` | App mobile (`/app/san-pham/1`, `/app/gio-hang`, `/app/thanh-cong`, `/app/dang-nhap`, `/app/dang-ky`) |
| `/#/admin` | Admin: tổng quan |
| `/#/admin/san-pham` | Admin: danh sách bánh, thêm / sửa / ẩn / xoá |
| `/#/admin/danh-muc` | Admin: danh mục bánh |
| `/#/admin/don-hang` | Admin: đơn hàng, lọc trạng thái, tìm mã / số điện thoại / ngày nhận, xử lý từng đơn |
| `/#/admin/banh-theo-mau` | Admin: yêu cầu bánh theo mẫu, xem ảnh, báo giá, tạo đơn |
| `/#/admin/cai-dat` | Admin: lịch khoá ngày, giờ nhận, phí giao, kích thước, tài khoản ngân hàng |
| `/#/design-system` | Màu, chữ, thành phần dùng chung |

## Cấu trúc

```
src/
  main.jsx, App.jsx, router.jsx   điểm vào và chuyển trang
  styles.css                      token màu, font, nút, ô nhập (đổi thương hiệu ở đầu file)
  shared/                         icon, logo, card sản phẩm, dữ liệu mẫu
  web/                            website
  mobile/                         app mobile
  admin/                          trang quản trị (sản phẩm, danh mục, đăng nhập admin)
  shared/catalog.js               nạp dữ liệu từ Supabase, API cho admin
supabase/                         schema.sql (bảng, quyền), seed.sql (dữ liệu mẫu)
  design-system/                  trang design system
```

Thanh chuyển giao diện ở góc phải dưới chỉ để xem bản mẫu, xoá `PreviewSwitcher` trong `App.jsx` khi đưa lên thật.
Số liệu trong `src/shared/data.js` là dữ liệu giả.

## App điện thoại (Android / iOS)

App được đóng gói bằng [Capacitor](https://capacitorjs.com): lấy đúng phần `src/mobile` và chạy toàn màn hình, không có khung điện thoại, không có thanh chuyển giao diện.

| Lệnh | Việc |
| --- | --- |
| `npm run dev:phone` | Mở dev server trong mạng LAN; trên điện thoại vào `http://<IP máy tính>:5173/#/app` |
| `npm run build:app` | Build bản app vào `dist-app/` |
| `npm run android` | Build, đồng bộ vào `android/`, mở Android Studio |
| `npm run ios` | Build, đồng bộ vào `ios/`, mở Xcode (chỉ chạy trên máy Mac) |

- Mã định danh app: `com.haocake.app` trong `capacitor.config.json`. Phải chốt trước lần đầu đưa lên store, sau đó không đổi được.
- Android: trong Android Studio chọn **Build → Generate Signed App Bundle**, rồi tải file `.aab` lên Google Play Console. Giữ kỹ file keystore, mất là không cập nhật app được nữa.
- iOS: trong Xcode chọn Team, rồi **Product → Archive → Distribute App**, sau đó gửi duyệt trên App Store Connect.

## Nối Supabase (lưu bánh thật, sửa không cần đụng code)

Chưa nối thì trang chạy bằng dữ liệu mẫu, admin ở **chế độ thử**: sửa được nhưng mất khi tải lại trang.
Nối xong, mọi thay đổi trong `/#/admin` hiện ngay trên web và app, không cần build lại hay nộp lại app lên store.

1. **Tạo dự án:** vào [supabase.com](https://supabase.com), đăng nhập, bấm **New project**, chọn vùng **Singapore** cho gần Việt Nam. Gói Free là đủ cho một tiệm.
2. **Tạo bảng:** vào **SQL Editor → New query**, dán toàn bộ `supabase/schema.sql`, bấm **Run**.
3. **Nạp 28 bánh mẫu** (không bắt buộc): làm như bước 2 với `supabase/seed.sql`.
4. **Điền khoá:** chép `.env.example` thành `.env.local`, rồi điền **Project URL** và **anon public key** lấy ở **Project Settings → API**.
   - Không dán key `service_role` vào đây.
   - Đưa lên hosting (Vercel, Netlify…) thì khai hai biến này trong phần Environment Variables của hosting.
5. **Tạo tài khoản admin:**
   - Vào **Authentication → Users → Add user**, nhập email và mật khẩu, tích **Auto Confirm User**.
   - Mở SQL Editor, chạy lệnh sau (thay email):
     ```sql
     insert into public.admins (user_id, note)
     select id, 'Chủ tiệm' from auth.users where email = 'email-cua-ban@gmail.com'
     on conflict (user_id) do nothing;
     ```
   - Thêm người quản trị khác: lặp lại bước này với email của họ.
6. **Chạy:** `npm run dev`, mở `/#/admin` và đăng nhập bằng tài khoản vừa tạo.

## Bật bán hàng (đơn hàng, thanh toán, thông báo)

Làm sau khi đã nối Supabase ở trên.

1. **Tạo bảng đơn hàng:** SQL Editor → New query → dán toàn bộ `supabase/orders.sql` → **Run**. Chạy lại nhiều lần vẫn an toàn.
   File này tạo các bảng `orders`, `order_items`, `custom_cake_requests`, `store_settings`, `blocked_dates`, luật bảo mật, hàm đặt đơn và kho ảnh riêng `custom-cakes`.
2. **Điền thông tin tiệm:** mở `/#/admin/cai-dat`, chọn ngân hàng, nhập số tài khoản, tên chủ tài khoản → **Lưu cài đặt**. Quét thử mã QR xem trước bằng app ngân hàng.
   Chưa điền ngân hàng thì khách chỉ chọn được "Thanh toán khi nhận bánh".
3. **Kiểm tra phí giao, khung giờ, giới hạn đơn mỗi ngày** cũng ở trang Cài đặt. Bấm vào ngày trên lịch để khoá ngày nghỉ.
4. **Đăng nhập khách:** Authentication → URL Configuration: đặt **Site URL** là địa chỉ web thật, thêm địa chỉ đó vào **Redirect URLs**.
   Muốn khách đăng ký xong dùng ngay thì tắt **Confirm email** (Authentication → Providers → Email), hoặc cài SMTP để gửi được email xác nhận.

### Email cho khách và báo đơn cho tiệm (Edge Function `notify`)

- **Khách** (nếu có ghi email lúc đặt): nhận thư xác nhận đã nhận đơn, kèm mã QR chuyển khoản. Sau đó nhận thư mỗi khi tiệm chuyển đơn sang Đã xác nhận, Đang giao, Hoàn tất hoặc Đã huỷ.
- **Tiệm**: nhận báo đơn mới và yêu cầu bánh theo mẫu qua Telegram và/hoặc email.
- Mỗi thư chỉ gửi một lần. Kênh nào chưa khai thì hàm bỏ qua kênh đó.

1. **Chạy lại `supabase/orders.sql`** để có cột `mailed_status`. Chạy lại không mất dữ liệu.
2. **Email qua Gmail:** dùng lại đúng Gmail và **mật khẩu ứng dụng** đã khai ở Authentication → SMTP. Edge Function chỉ gửi được qua cổng **465** (Supabase chặn 25 và 587).
   Có tên miền riêng thì có thể dùng Resend thay cho SMTP.
3. **Telegram (không bắt buộc):**
   - Nhắn `@BotFather` lệnh `/newbot`, đặt tên, lấy **token**.
   - Nhắn cho bot một câu bất kỳ (hoặc thêm bot vào nhóm của tiệm).
   - Mở `https://api.telegram.org/bot<TOKEN>/getUpdates`, tìm `"chat":{"id":…}` để lấy **chat id**. Nhóm thì id có dấu trừ.
4. **Đưa hàm lên:** Dashboard → **Edge Functions → Deploy a new function → Via editor**.
   - Đặt tên `notify`, dán nội dung `supabase/functions/notify/index.ts`, bấm **Deploy**. Sửa code sau này thì mở hàm, dán lại, bấm Deploy.
   - Vào **Details** của hàm, **tắt "Verify JWT"**. Web dùng publishable key, không phải JWT, nên để bật thì hàm từ chối.
   - Hoặc dùng CLI: `supabase functions deploy notify --no-verify-jwt`.
5. **Khai biến bí mật:** Edge Functions → **Secrets**, thêm các biến trong `supabase/functions/notify/.env.example`:
   - Email: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `NOTIFY_EMAIL_TO`
   - Telegram: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`
   - Link trong thư: `SITE_URL`
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` có sẵn, không cần khai.
6. **Thử:** đặt một đơn trên web, có ghi email. Thư xác nhận tới trong vài giây (xem cả Spam). Vào admin bấm **Xác nhận đơn**, khách nhận thư thứ hai.
   Không thấy thư: Edge Functions → `notify` → **Logs**, hàm ghi rõ từng thư "đã gửi" hay "lỗi SMTP …".
7. **Chắc ăn hơn (không bắt buộc):** Database → Webhooks → tạo hook cho sự kiện **Insert** trên bảng `orders` và `custom_cake_requests`, gọi Edge Function `notify`. Khách tắt trang ngay sau khi đặt vẫn có thông báo; hàm tự bỏ qua đơn đã báo.

### Luồng đơn hàng
- **Trạng thái:** Mới → Đã xác nhận → Đang làm → Đang giao (chỉ đơn giao tận nơi) → Hoàn tất. Đơn có thể huỷ kèm lý do; khách thấy lý do khi tra cứu.
- **Thanh toán:** khách bấm "Tôi đã chuyển khoản" thì đơn hiện "Chờ xác nhận CK". Tiệm kiểm tra tài khoản theo nội dung là mã đơn, rồi bấm "Đã nhận cọc" hoặc "Đã nhận đủ tiền".
- **Giá:** máy chủ tự tính lại toàn bộ tiền (bánh, cỡ, phí giao, nến, dao dĩa, tiền cọc), không tin số từ trình duyệt.
- **Lịch:** máy chủ chặn khung giờ quá gần (theo số giờ đặt trước), ngày đã khoá, và ngày đã đủ giới hạn đơn.
- **Bánh theo mẫu:** khách gửi ảnh (tối đa 5, tự thu nhỏ dưới 5MB) vào kho riêng, chỉ admin xem được. Admin báo giá rồi bấm **Tạo đơn hàng**; đơn mới ở trạng thái Đã xác nhận, khách tra mã đơn để chuyển cọc.

### Thêm một mẫu bánh mới
Vào **Admin → Sản phẩm → Thêm bánh**:
- Điền tên, chọn danh mục và dịp.
- Kéo thả ảnh vào khung tải ảnh. Ảnh chụp điện thoại tự thu nhỏ còn khoảng 200–400KB trước khi tải lên.
- Nhập giá, rồi bấm **Thêm bánh**.

Bánh hiện ngay ở danh mục, trang tìm kiếm và trang chi tiết.

Một số thao tác khác:
- **Tạm ngừng bán:** tắt công tắc **Đang bán**, không cần xoá.
- **Đưa lên trang chủ app:** bật **Nổi bật**.
- **Đổi ảnh bìa:** bấm nút ảnh bên dưới tấm ảnh muốn dùng, hoặc đổi thứ tự bằng hai mũi tên.

### Ghi chú
- **Ai được sửa:** khách chỉ đọc được bánh đang bán. Chỉ tài khoản có tên trong bảng `admins` mới thêm, sửa, xoá được; luật bảo mật ở cuối `supabase/schema.sql`.
- **Dịp:** danh sách 6 dịp (sinh nhật, cưới hỏi…) cố định trong `src/shared/data.js`.
- **Chưa nối Supabase:** đơn hàng lưu trong trình duyệt (chế độ thử) để xem thử toàn bộ luồng; đánh giá của khách và hai biểu đồ ở trang Tổng quan admin vẫn là dữ liệu mẫu.
- **Khi mất mạng:** web và app hiện bản đã tải lần trước. Nếu chưa từng tải thì hiện dữ liệu mẫu.
- **Làm lại dữ liệu mẫu:** `node scripts/make-seed.mjs` tạo lại `supabase/seed.sql` từ `src/shared/data.js`.
