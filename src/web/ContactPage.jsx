import React, { useState } from "react";
import { Icon } from "../shared/ui";
import { SHOP } from "../shared/data";
import { Link } from "../router";

const TOPICS = ["Tư vấn đặt bánh", "Đơn hàng đã đặt", "Hợp tác, đặt số lượng lớn", "Góp ý"];
const FAQ = [
  ["Cần đặt bánh trước bao lâu?", "Bánh có sẵn trên web: đặt trước 3 giờ. Bánh theo yêu cầu: trước 1 ngày. Bánh cưới và bánh nhiều tầng: trước 2–3 ngày."],
  ["Tiệm giao bánh ở khu vực nào?", "Giao trong bán kính 15km quanh Long Thành, phí 30.000đ. Xa hơn vui lòng gọi tiệm để báo phí."],
  ["Bảo quản bánh kem thế nào?", "Để ngăn mát tủ lạnh 2–6°C, dùng ngon nhất trong 24 giờ. Lấy ra ngoài 10–15 phút trước khi cắt."],
  ["Tôi có thể đổi hoặc huỷ đơn không?", "Đổi hoặc huỷ miễn phí trước giờ nhận 12 tiếng. Bánh theo yêu cầu đã bắt đầu làm thì không huỷ được."],
  ["Thanh toán bằng cách nào?", "Tiền mặt khi nhận bánh hoặc chuyển khoản. Thông tin chuyển khoản được gửi khi tiệm gọi xác nhận đơn."],
];

function InfoCard({ icon, title, children }) {
  return (
    <div className="glass rounded-3xl p-5 flex gap-4">
      <span className="w-11 h-11 shrink-0 rounded-xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name={icon} size={21} /></span>
      <div className="min-w-0">
        <h2 className="text-[14px] font-semibold text-[var(--hc-muted)]">{title}</h2>
        <div className="text-[15px] text-[var(--hc-ink)] font-medium mt-0.5">{children}</div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  const [f, setF] = useState({ name: "", phone: "", topic: TOPICS[0], msg: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => { const v = e.target.value; setF((s) => ({ ...s, [k]: v })); setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er)); };

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = "Nhập tên của bạn";
    if (!/^0\d{9}$/.test(f.phone.replace(/\s/g, ""))) er.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    if (!f.msg.trim()) er.msg = "Nhập nội dung cần hỗ trợ";
    setErrors(er);
    if (Object.keys(er).length === 0) setSent(true);
    else document.getElementById("c-" + Object.keys(er)[0])?.focus();
  };

  return (
    <div className="wrap pt-6">
      <nav className="flex items-center gap-1 text-[14px] text-[var(--hc-muted)] mb-4" aria-label="Đường dẫn">
        <Link to="/" className="py-1.5 hover:text-[var(--hc-primary)]">Trang chủ</Link>
        <Icon name="chevRight" size={14} />
        <span className="text-[var(--hc-ink)] font-medium">Liên hệ</span>
      </nav>

      <header className="mb-6">
        <h1 className="text-[28px] sm:text-[32px] font-bold text-[var(--hc-ink)]">Liên hệ Hảo Cake</h1>
        <p className="text-[15px] mt-1">Gọi điện để được tư vấn nhanh nhất, hoặc để lại lời nhắn, tiệm sẽ gọi lại cho bạn.</p>
      </header>

      <div className="grid sm:grid-cols-3 gap-4">
        <InfoCard icon="pin" title="Địa chỉ">{SHOP.address}</InfoCard>
        <InfoCard icon="phone" title="Điện thoại">
          <a href={"tel:" + SHOP.tel} className="text-[var(--hc-primary)] hover:underline tabular-nums">{SHOP.phone}</a>
        </InfoCard>
        <InfoCard icon="calendar" title="Giờ mở cửa">{SHOP.hours}</InfoCard>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[1.1fr_1fr] gap-6 mt-6 items-start">
        <section className="glass rounded-3xl p-5 sm:p-6">
          <h2 className="text-[18px] font-bold text-[var(--hc-ink)] mb-4">Gửi lời nhắn</h2>
          {sent ? (
            <div className="tile rounded-2xl py-10 px-6 text-center">
              <span className="mx-auto w-14 h-14 rounded-full bg-[var(--hc-success-bg)] text-[var(--hc-success)] grid place-items-center"><Icon name="check" size={28} strokeWidth={2.5} /></span>
              <div className="text-[17px] font-semibold text-[var(--hc-ink)] mt-4">Đã gửi lời nhắn</div>
              <p className="text-[14px] mt-1">Hảo Cake sẽ gọi lại số <b className="tabular-nums text-[var(--hc-ink)]">{f.phone}</b> trong giờ mở cửa.</p>
              <button onClick={() => { setSent(false); setF({ name: "", phone: "", topic: TOPICS[0], msg: "" }); }} className="btn btn-soft mt-5">Gửi lời nhắn khác</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="grid gap-1.5">
                  <span className="text-[14px] font-semibold text-[var(--hc-ink)]">Họ và tên</span>
                  <input id="c-name" aria-invalid={!!errors.name} className={"field " + (errors.name ? "border-[var(--hc-danger)]" : "")} value={f.name} onChange={set("name")} autoComplete="name" placeholder="Nguyễn Văn An" />
                  {errors.name && <span className="text-[13px] text-[var(--hc-danger)]">{errors.name}</span>}
                </label>
                <label className="grid gap-1.5">
                  <span className="text-[14px] font-semibold text-[var(--hc-ink)]">Số điện thoại</span>
                  <input id="c-phone" type="tel" inputMode="tel" aria-invalid={!!errors.phone} className={"field " + (errors.phone ? "border-[var(--hc-danger)]" : "")} value={f.phone} onChange={set("phone")} autoComplete="tel" placeholder="0912 345 678" />
                  {errors.phone && <span className="text-[13px] text-[var(--hc-danger)]">{errors.phone}</span>}
                </label>
              </div>
              <label className="grid gap-1.5">
                <span className="text-[14px] font-semibold text-[var(--hc-ink)]">Bạn cần hỗ trợ về</span>
                <select className="field cursor-pointer" value={f.topic} onChange={set("topic")}>
                  {TOPICS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className="grid gap-1.5">
                <span className="text-[14px] font-semibold text-[var(--hc-ink)]">Nội dung</span>
                <textarea id="c-msg" className={"field h-32 py-3 resize-none " + (errors.msg ? "border-[var(--hc-danger)]" : "")} value={f.msg} onChange={set("msg")} placeholder="Ví dụ: Mình muốn đặt 30 hộp cupcake cho tiệc công ty ngày 20/12…" />
                {errors.msg && <span className="text-[13px] text-[var(--hc-danger)]">{errors.msg}</span>}
              </label>
              <div className="flex gap-2 flex-wrap">
                <button className="btn btn-primary btn-lg">Gửi lời nhắn <Icon name="right" size={18} /></button>
                <Link to="/dat-banh" className="btn btn-ghost btn-lg">Đặt bánh theo yêu cầu</Link>
              </div>
            </form>
          )}
        </section>

        <section className="glass rounded-3xl p-3 overflow-hidden">
          <iframe
            title={"Bản đồ: " + SHOP.address}
            src={"https://maps.google.com/maps?q=" + encodeURIComponent(SHOP.mapQuery) + "&z=14&output=embed"}
            className="w-full h-[360px] lg:h-[430px] rounded-2xl border-0 bg-[var(--hc-primary-soft)]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(SHOP.mapQuery)} target="_blank" rel="noreferrer" className="btn btn-soft w-full mt-3">
            <Icon name="pin" size={17} />Mở chỉ đường trên Google Maps
          </a>
        </section>
      </div>

      <section className="glass rounded-3xl p-5 sm:p-6 mt-6">
        <h2 className="text-[20px] font-bold text-[var(--hc-ink)] mb-2">Câu hỏi thường gặp</h2>
        <div className="divide-y divide-[var(--hc-line)]">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-1">
              <summary className="flex items-center justify-between gap-4 min-h-[52px] cursor-pointer list-none text-[15px] font-semibold text-[var(--hc-ink)] [&::-webkit-details-marker]:hidden">
                {q}
                <Icon name="chevDown" size={18} className="text-[var(--hc-muted)] group-open:rotate-180" />
              </summary>
              <p className="text-[14px] leading-relaxed pb-4 pr-8">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
