import React from "react";
import { Icon, Loader } from "../shared/ui";
import { SHOP } from "../shared/data";
import { Link } from "../router";
import { useAccount } from "../shared/account";
import { DeleteAccount } from "./AuthPage";

/* Chính sách quyền riêng tư và trang xoá tài khoản.
   Google Play bắt buộc có hai đường dẫn này (dán vào Play Console → App content). */

const UPDATED = "17/12/2026";

function Doc({ icon, title, lead, children }) {
  return (
    <div className="wrap pt-8 max-w-[860px]">
      <div className="glass rounded-3xl p-5 sm:p-8">
        <span className="w-12 h-12 rounded-2xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name={icon} size={24} /></span>
        <h1 className="text-[26px] sm:text-[30px] font-bold text-[var(--hc-ink)] mt-4 leading-tight">{title}</h1>
        {lead && <p className="text-[15px] mt-2">{lead}</p>}
        <div className="policy mt-6 grid gap-6 text-[15px] leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

const H = ({ children }) => <h2 className="text-[18px] font-semibold text-[var(--hc-ink)] mb-2">{children}</h2>;
const UL = ({ children }) => <ul className="list-disc pl-5 grid gap-1.5">{children}</ul>;

function Contact() {
  return (
    <ul className="grid gap-2">
      <li className="flex gap-2.5"><Icon name="phone" size={18} className="text-[var(--hc-primary)] mt-0.5 shrink-0" /><span>Điện thoại, Zalo: <a href={"tel:" + SHOP.tel} className="font-semibold text-[var(--hc-ink)] tabular-nums ul-link">{SHOP.phone}</a></span></li>
      <li className="flex gap-2.5"><Icon name="pin" size={18} className="text-[var(--hc-primary)] mt-0.5 shrink-0" /><span>Địa chỉ: {SHOP.address}</span></li>
      <li className="flex gap-2.5"><Icon name="calendar" size={18} className="text-[var(--hc-primary)] mt-0.5 shrink-0" /><span>Giờ làm việc: {SHOP.hours}</span></li>
    </ul>
  );
}

export function PrivacyPage() {
  return (
    <Doc icon="shield" title="Chính sách quyền riêng tư" lead={`Áp dụng cho website và ứng dụng Hảo Cake. Cập nhật ngày ${UPDATED}.`}>
      <section>
        <p>Hảo Cake là tiệm bánh tại {SHOP.address}. Trang này nói rõ tiệm thu thông tin gì khi bạn đặt bánh, dùng để làm gì, lưu ở đâu và bạn có quyền gì với thông tin của mình.</p>
      </section>

      <section>
        <H>1. Thông tin tiệm thu</H>
        <UL>
          <li><b>Khi tạo tài khoản:</b> họ tên, email, số điện thoại và mật khẩu. Mật khẩu được mã hoá, tiệm không xem được.</li>
          <li><b>Khi đặt bánh:</b> tên người nhận, số điện thoại, email (nếu bạn ghi), cách nhận bánh, địa chỉ giao, ngày giờ nhận, lời chúc trên bánh, ghi chú và cách thanh toán.</li>
          <li><b>Khi đặt bánh theo mẫu:</b> ảnh mẫu bạn tải lên và mô tả bạn viết.</li>
          <li><b>Trên máy của bạn:</b> giỏ hàng, thông tin giao bánh lần trước và mã các đơn gần đây được lưu ngay trên điện thoại hoặc trình duyệt để lần sau đặt nhanh hơn. Bạn xoá được bằng cách xoá dữ liệu trình duyệt hoặc gỡ ứng dụng.</li>
        </UL>
        <p className="mt-2">Tiệm <b>không</b> thu số thẻ ngân hàng, mật khẩu ngân hàng, vị trí GPS, danh bạ hay dữ liệu quảng cáo. Khi chuyển khoản, bạn tự chuyển bằng ứng dụng ngân hàng của mình.</p>
      </section>

      <section>
        <H>2. Tiệm dùng thông tin để làm gì</H>
        <UL>
          <li>Làm bánh, gọi xác nhận đơn, giao bánh hoặc hẹn giờ bạn tới lấy.</li>
          <li>Gửi email xác nhận đơn và báo khi đơn đổi trạng thái.</li>
          <li>Đối chiếu tiền chuyển khoản, báo giá bánh theo mẫu.</li>
          <li>Giữ sổ sách bán hàng theo quy định về kế toán, thuế.</li>
        </UL>
        <p className="mt-2">Tiệm không bán, không cho thuê thông tin của bạn và không gửi quảng cáo khi bạn chưa đồng ý.</p>
      </section>

      <section>
        <H>3. Bên cung cấp dịch vụ cho tiệm</H>
        <p>Để website và ứng dụng chạy được, một số thông tin đi qua các dịch vụ sau. Họ chỉ xử lý thông tin để phục vụ tiệm:</p>
        <UL>
          <li><b>Supabase:</b> lưu tài khoản, đơn hàng và ảnh mẫu.</li>
          <li><b>Cloudflare:</b> chạy website.</li>
          <li><b>Google (Gmail):</b> gửi email xác nhận đơn.</li>
          <li><b>VietQR:</b> tạo mã QR chuyển khoản. Mã chỉ chứa số tài khoản của tiệm, số tiền và mã đơn.</li>
        </UL>
      </section>

      <section>
        <H>4. Lưu bao lâu</H>
        <UL>
          <li>Tài khoản: tới khi bạn xoá tài khoản.</li>
          <li>Đơn hàng: tiệm giữ lại để giao bánh, giải quyết khiếu nại và theo quy định về sổ sách, kể cả khi bạn đã xoá tài khoản. Đơn khi đó không còn gắn với tài khoản của bạn.</li>
          <li>Ảnh mẫu bánh: giữ cùng đơn hoặc yêu cầu đó.</li>
        </UL>
      </section>

      <section>
        <H>5. Quyền của bạn</H>
        <UL>
          <li>Xem và sửa họ tên, số điện thoại trong trang Tài khoản.</li>
          <li>Xoá tài khoản ngay trong ứng dụng hoặc website. Xem cách làm ở trang <Link to="/xoa-tai-khoan" className="ul-link font-semibold text-[var(--hc-primary)]">Xoá tài khoản</Link>.</li>
          <li>Yêu cầu tiệm cho xem, sửa hoặc xoá thông tin trong đơn hàng bằng cách liên hệ bên dưới.</li>
        </UL>
      </section>

      <section>
        <H>6. Bảo vệ thông tin</H>
        <p>Dữ liệu truyền qua kết nối mã hoá (HTTPS). Chỉ chủ tiệm đăng nhập tài khoản quản trị mới xem được danh sách đơn. Khách chỉ xem được đơn của mình, hoặc đơn khớp đúng mã đơn và số điện thoại.</p>
      </section>

      <section>
        <H>7. Trẻ em</H>
        <p>Website và ứng dụng dành cho người từ 16 tuổi. Tiệm không cố ý thu thông tin của trẻ em. Nếu bạn biết trẻ em đã gửi thông tin cho tiệm, hãy báo để tiệm xoá.</p>
      </section>

      <section>
        <H>8. Thay đổi chính sách</H>
        <p>Khi chính sách thay đổi, tiệm cập nhật trang này và ghi ngày cập nhật ở đầu trang.</p>
      </section>

      <section>
        <H>9. Liên hệ</H>
        <Contact />
      </section>
    </Doc>
  );
}

export function DeleteAccountPage({ done }) {
  const me = useAccount();
  if (done)
    return (
      <Doc icon="check" title="Đã xoá tài khoản" lead="Tài khoản của bạn đã được xoá. Cảm ơn bạn đã đặt bánh ở Hảo Cake.">
        <p>Đơn đã đặt vẫn tra cứu được bằng mã đơn và số điện thoại. Cần hỗ trợ thì gọi tiệm nhé.</p>
        <div className="grid sm:grid-cols-2 gap-2">
          <Link to="/" className="btn btn-primary btn-lg">Về trang chủ</Link>
          <Link to="/tra-cuu-don" className="btn btn-outline btn-lg">Tra cứu đơn hàng</Link>
        </div>
      </Doc>
    );
  return (
    <Doc icon="trash" title="Xoá tài khoản Hảo Cake" lead="Bạn tự xoá được tài khoản bất cứ lúc nào, trong ứng dụng hoặc trên website.">
      <section>
        <H>Cách xoá</H>
        <ol className="list-decimal pl-5 grid gap-1.5">
          <li>Đăng nhập tài khoản Hảo Cake.</li>
          <li>Mở <b>Tài khoản</b>, kéo xuống cuối, bấm <b>Xoá tài khoản</b>.</li>
          <li>Bấm <b>Xoá vĩnh viễn</b> để xác nhận.</li>
        </ol>
        <p className="mt-2">Không đăng nhập được? Gọi hoặc nhắn Zalo cho tiệm theo số {SHOP.phone}, báo email đã đăng ký. Tiệm xoá giúp trong vòng 7 ngày.</p>
      </section>

      <section>
        <H>Những gì bị xoá, những gì được giữ</H>
        <UL>
          <li><b>Xoá ngay:</b> họ tên, email, số điện thoại và mật khẩu của tài khoản.</li>
          <li><b>Được giữ lại:</b> các đơn đã đặt (tên người nhận, số điện thoại, địa chỉ giao, món bánh, số tiền) để giao bánh, đối soát và theo quy định về sổ sách. Đơn không còn gắn với tài khoản.</li>
        </UL>
        <p className="mt-2">Muốn xoá cả thông tin trong các đơn cũ, bạn liên hệ tiệm. Tiệm xoá những gì không bắt buộc phải lưu.</p>
      </section>

      <section className="rounded-2xl bg-white/70 border border-[var(--hc-line)] p-4 sm:p-5">
        {!me.ready ? (
          <Loader label="Đang kiểm tra tài khoản" />
        ) : me.user ? (
          <>
            <p className="text-[14px]">Đang đăng nhập: <b className="text-[var(--hc-ink)] break-all">{me.user.email}</b></p>
            <DeleteAccount />
          </>
        ) : (
          <div className="grid gap-3">
            <p className="text-[14px]">Bạn chưa đăng nhập. Đăng nhập rồi quay lại trang này, hoặc vào Tài khoản để xoá.</p>
            <div className="grid sm:grid-cols-2 gap-2">
              <Link to="/dang-nhap" className="btn btn-primary btn-lg">Đăng nhập</Link>
              <a href={"tel:" + SHOP.tel} className="btn btn-outline btn-lg"><Icon name="phone" size={18} />Gọi {SHOP.phone}</a>
            </div>
          </div>
        )}
      </section>

      <section>
        <H>Liên hệ</H>
        <Contact />
      </section>
    </Doc>
  );
}
