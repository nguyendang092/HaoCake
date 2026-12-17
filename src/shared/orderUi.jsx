// Khối giao diện dùng chung cho đặt hàng: web (thanh toán, xem đơn, tài khoản) và trang quản trị.
import React, { useRef, useState } from "react";
import { Icon, Img, vnd } from "./ui";
import {
  STATUS, PAY_STATUS, PAY_METHOD, QUOTE_STATUS, flowOf, stepLabel, bookingDays, slotStates, slotText,
  fmtDayLong, vietqrUrl, bankName, claimPayment,
} from "./orders";

/* ---------- Nhãn trạng thái ---------- */
export const OrderBadge = ({ status }) => <span className={"badge " + STATUS[status].cls}>{STATUS[status].label}</span>;
export const PayBadge = ({ status }) => <span className={"badge " + PAY_STATUS[status].cls}>{PAY_STATUS[status].label}</span>;
export const QuoteBadge = ({ status }) => <span className={"badge " + QUOTE_STATUS[status].cls}>{QUOTE_STATUS[status].label}</span>;

/* ---------- Thẻ lựa chọn dạng nút tròn (radio) — cùng kiểu với trang thanh toán cũ ---------- */
export function Radio({ on }) {
  return (
    <span className={"w-[18px] h-[18px] shrink-0 rounded-full border-2 grid place-items-center transition-colors " + (on ? "border-[var(--hc-primary)]" : "border-[var(--hc-line-strong)]")}>
      {on && <span className="w-2 h-2 rounded-full bg-[var(--hc-primary)]" />}
    </span>
  );
}
export function ChoiceCard({ on, onClick, icon, title, desc, aside, disabled, children }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onClick} disabled={disabled}
      className={"w-full flex items-start gap-3 min-h-[56px] py-3 px-4 rounded-2xl text-left text-[14px] border transition-colors duration-200 disabled:opacity-45 disabled:pointer-events-none " +
        (on ? "border-[var(--hc-primary)] bg-[var(--hc-primary-soft)]" : "border-[var(--hc-line)] bg-white hover:border-[#9cc0f2]")}>
      <span className="mt-0.5"><Radio on={on} /></span>
      <span className="flex-1 min-w-0">
        <span className={"flex items-center gap-2 font-semibold " + (on ? "text-[var(--hc-primary)]" : "text-[var(--hc-ink)]")}>
          {icon && <Icon name={icon} size={18} className={on ? "" : "text-[var(--hc-muted)]"} />}{title}
        </span>
        {desc && <span className="block text-[13px] text-[var(--hc-text)] mt-0.5">{desc}</span>}
        {children}
      </span>
      {aside && <span className="shrink-0 tabular-nums font-semibold text-[var(--hc-ink)]">{aside}</span>}
    </button>
  );
}

/* ---------- Bộ chọn ngày và khung giờ nhận bánh ---------- */
export function DateSlotPicker({ settings, cal, lead, day, slot, onDay, onSlot, error, idPrefix = "pick" }) {
  const days = bookingDays(settings, cal, lead);
  const slots = day ? slotStates(settings, cal, day, lead) : [];
  const row = useRef(null);
  const scroll = (d) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="min-w-0">
        <div className="flex items-center justify-between mb-2">
          <span id={idPrefix + "-day-label"} className="text-[14px] font-medium text-[var(--hc-ink)]">Ngày nhận</span>
          <span className="hidden sm:flex gap-1.5">
            <button type="button" onClick={() => scroll(-1)} className="rail-btn w-9 h-9 rounded-full grid place-items-center" aria-label="Xem ngày trước"><Icon name="left" size={16} /></button>
            <button type="button" onClick={() => scroll(1)} className="rail-btn w-9 h-9 rounded-full grid place-items-center" aria-label="Xem ngày sau"><Icon name="right" size={16} /></button>
          </span>
        </div>
        <div ref={row} id={idPrefix + "-day"} tabIndex={-1} role="radiogroup" aria-labelledby={idPrefix + "-day-label"}
          className="flex gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-1 px-1 py-1 outline-none">
          {days.map((d) => {
            const on = d.day === day;
            return (
              <button key={d.day} type="button" role="radio" aria-checked={on} disabled={d.disabled} onClick={() => onDay(d.day)}
                title={d.reason || undefined}
                className={"snap-start shrink-0 w-[76px] rounded-2xl border py-2.5 px-1 text-center transition-colors duration-200 " +
                  (on ? "border-[var(--hc-primary)] bg-[var(--hc-primary)] text-white shadow-[0_8px_18px_-10px_rgba(21,91,196,.9)]"
                    : d.disabled ? "border-[var(--hc-line)] bg-[var(--hc-panel)] text-[var(--hc-muted)] cursor-not-allowed"
                    : "border-[var(--hc-line)] bg-white text-[var(--hc-ink)] hover:border-[#9cc0f2]")}>
                <span className={"block text-[12px] font-medium " + (on ? "text-white/90" : "")}>{d.wd}</span>
                <span className="block text-[17px] font-bold tabular-nums leading-tight mt-0.5">{d.dm}</span>
                <span className={"block text-[11px] mt-0.5 h-4 " + (on ? "text-white/90" : d.disabled ? "text-[var(--hc-danger)] font-medium" : "text-[var(--hc-muted)]")}>
                  {d.disabled ? d.reason : "Còn nhận"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <span id={idPrefix + "-slot-label"} className="block text-[14px] font-medium text-[var(--hc-ink)] mb-2">Khung giờ</span>
        {!day ? (
          <p className="text-[13px] text-[var(--hc-muted)]">Chọn ngày trước, rồi chọn khung giờ.</p>
        ) : (
          <div id={idPrefix + "-slot"} role="radiogroup" aria-labelledby={idPrefix + "-slot-label"} className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
            {slots.map((s) => {
              const on = s.slot === slot;
              return (
                <button key={s.slot} type="button" role="radio" aria-checked={on} disabled={s.disabled} onClick={() => onSlot(s.slot)}
                  className={"h-12 rounded-xl border text-[14px] font-semibold tabular-nums transition-colors duration-200 " +
                    (on ? "border-[var(--hc-primary)] bg-[var(--hc-primary-soft)] text-[var(--hc-primary)]"
                      : s.disabled ? "border-[var(--hc-line)] bg-[var(--hc-panel)] text-[var(--hc-muted)] line-through cursor-not-allowed"
                      : "border-[var(--hc-line)] bg-white text-[var(--hc-ink)] hover:border-[#9cc0f2]")}>
                  {slotText(s.slot)}
                </button>
              );
            })}
          </div>
        )}
        <p className="text-[13px] text-[var(--hc-muted)] mt-2">Đặt trước ít nhất {lead} giờ. Khung giờ quá gấp đã được khoá.</p>
      </div>
      {error && <p id={idPrefix + "-err"} className="text-[13px] text-[var(--hc-danger)] auth-msg flex items-start gap-1.5"><Icon name="alert" size={15} className="mt-0.5 shrink-0" />{error}</p>}
    </div>
  );
}

/* ---------- Tiến trình đơn: Mới → … → Hoàn tất ---------- */
export function OrderProgress({ order, compact }) {
  if (order.status === "cancelled")
    return (
      <div className="rounded-2xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 flex items-start gap-2.5 text-[14px]">
        <Icon name="x" size={18} className="mt-0.5 shrink-0" />
        <span><b>Đơn đã huỷ.</b>{order.cancel_reason ? " " + order.cancel_reason : ""}</span>
      </div>
    );
  const flow = flowOf(order);
  const at = flow.indexOf(order.status);
  if (compact)
    return (
      <div aria-label={"Tiến trình: " + stepLabel(order.status, order)}>
        <div className="flex gap-1">{flow.map((s, i) => <span key={s} className={"h-1.5 flex-1 rounded-full " + (i <= at ? "bg-[var(--hc-primary)]" : "bg-[var(--hc-line)]")} />)}</div>
      </div>
    );
  return (
    <ol className="flex items-start" aria-label="Tiến trình đơn hàng">
      {flow.map((s, i) => {
        const done = i < at, on = i === at;
        return (
          <li key={s} className="flex-1 flex flex-col items-center relative text-center min-w-0" aria-current={on ? "step" : undefined}>
            {i > 0 && <span className={"absolute top-[18px] h-0.5 left-[calc(-50%+22px)] right-[calc(50%+22px)] " + (i <= at ? "bg-[var(--hc-primary)]" : "bg-[var(--hc-line)]")} />}
            <span className={"relative z-10 w-9 h-9 rounded-full grid place-items-center " +
              (on ? "bg-[var(--hc-primary)] text-white shadow-[0_0_0_5px_rgba(21,91,196,.15)]" : done ? "bg-[var(--hc-primary)] text-white" : "bg-white border border-[var(--hc-line)] text-[var(--hc-muted)]")}>
              <Icon name={done ? "check" : STATUS[s].icon} size={16} strokeWidth={done ? 2.6 : 2} />
            </span>
            <span className={"mt-2 text-[12px] sm:text-[13px] leading-tight px-1 " + (on ? "font-semibold text-[var(--hc-primary)]" : done ? "text-[var(--hc-ink)]" : "text-[var(--hc-muted)]")}>{stepLabel(s, order)}</span>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Nút chép nhanh ---------- */
export function CopyBtn({ value, label }) {
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(String(value)); }
    catch { const t = document.createElement("textarea"); t.value = value; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
    setOk(true); setTimeout(() => setOk(false), 1600);
  };
  return (
    <button type="button" onClick={copy} className={"shrink-0 h-9 px-3 rounded-lg inline-flex items-center gap-1.5 text-[13px] font-semibold transition-colors " + (ok ? "bg-[var(--hc-success-bg)] text-[var(--hc-success)]" : "text-[var(--hc-primary)] hover:bg-[var(--hc-primary-soft)]")} aria-label={"Chép " + label}>
      <Icon name={ok ? "check" : "copy"} size={15} />{ok ? "Đã chép" : "Chép"}
      <span className="sr-only" aria-live="polite">{ok ? "Đã chép " + label : ""}</span>
    </button>
  );
}

/* ---------- Khối thanh toán VietQR ---------- */
export function PaymentBox({ order, phone, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [qrOk, setQrOk] = useState(true);
  const m = order.payment_method;
  const amount = order.deposit_amount;
  const rest = order.total - amount;
  if (order.status === "cancelled") return null;

  if (m === "cod")
    return (
      <section className="glass rounded-3xl p-5 sm:p-6">
        <h2 className="text-[17px] font-bold text-[var(--hc-ink)] flex items-center gap-2"><Icon name="cash" size={20} className="text-[var(--hc-primary)]" />Thanh toán khi nhận bánh</h2>
        <p className="text-[15px] mt-2">Bạn trả <b className="price">{vnd(order.total)}</b> {order.fulfillment === "pickup" ? "khi tới tiệm lấy bánh" : "cho người giao bánh"}, tiền mặt hoặc chuyển khoản đều được.</p>
        <div className="mt-3"><PayBadge status={order.payment_status} /></div>
      </section>
    );

  const done = ["paid", "deposit_paid", "refunded"].includes(order.payment_status);
  const bank = order.bank || {};
  const info = order.order_code;
  const qr = vietqrUrl(bank, amount, info);
  const claim = async () => {
    setBusy(true); setErr("");
    try { await claimPayment(order.order_code, phone); onChange?.(); } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <section className="glass rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[17px] font-bold text-[var(--hc-ink)] flex items-center gap-2"><Icon name="card" size={20} className="text-[var(--hc-primary)]" />{PAY_METHOD[m].label}</h2>
        <PayBadge status={order.payment_status} />
      </div>

      {done ? (
        <p className="text-[15px] mt-3">
          {order.payment_status === "deposit_paid" ? <>Tiệm đã nhận tiền cọc <b className="price">{vnd(amount)}</b>. Còn lại <b className="price">{vnd(rest)}</b> trả khi nhận bánh.</>
            : order.payment_status === "paid" ? <>Tiệm đã nhận đủ <b className="price">{vnd(order.total)}</b>. Cảm ơn bạn!</> : "Tiệm đã hoàn tiền cho đơn này."}
        </p>
      ) : (
        <div className="grid md:grid-cols-[220px_1fr] gap-5 mt-4 items-start">
          <div className="tile rounded-2xl p-3 text-center">
            {qr && qrOk ? (
              <Img src={qr} alt={`Mã VietQR chuyển ${vnd(amount)} tới ${bank.holder}`} className="w-full aspect-square rounded-xl [&>img]:object-contain" />
            ) : (
              <div className="aspect-square rounded-xl bg-[var(--hc-panel)] grid place-items-center text-[13px] text-[var(--hc-muted)] p-4">Không tải được mã QR, bạn chuyển khoản theo thông tin bên cạnh nhé.</div>
            )}
            {qr && <img src={qr} alt="" className="hidden" onError={() => setQrOk(false)} />}
            <p className="text-[12px] text-[var(--hc-muted)] mt-2">Mở app ngân hàng, chọn quét mã QR</p>
          </div>
          <div className="grid gap-3 min-w-0">
            <div className="rounded-2xl bg-[var(--hc-primary-soft)] px-4 py-3">
              <div className="text-[13px] text-[var(--hc-text)]">{m === "vietqr_deposit" ? "Số tiền cọc cần chuyển" : "Số tiền cần chuyển"}</div>
              <div className="flex items-center justify-between gap-2"><span className="price text-[26px]">{vnd(amount)}</span><CopyBtn value={amount} label="số tiền" /></div>
              {m === "vietqr_deposit" && <div className="text-[13px] text-[var(--hc-ink)]">Còn lại <b className="tabular-nums">{vnd(rest)}</b> trả khi nhận bánh</div>}
            </div>
            <dl className="tile rounded-2xl divide-y divide-[var(--hc-line)] text-[14px]">
              {[
                ["Ngân hàng", bank.name || bankName(bank.bin), null],
                ["Số tài khoản", bank.account, "số tài khoản"],
                ["Chủ tài khoản", bank.holder, null],
                ["Nội dung", info, "nội dung chuyển khoản"],
              ].map(([k, v, copy]) => (
                <div key={k} className="flex items-center gap-3 px-4 min-h-[48px] py-1.5">
                  <dt className="w-28 shrink-0 text-[var(--hc-muted)]">{k}</dt>
                  <dd className="flex-1 min-w-0 font-semibold text-[var(--hc-ink)] break-all tabular-nums">{v}</dd>
                  {copy && <CopyBtn value={v} label={copy} />}
                </div>
              ))}
            </dl>
            <p className="text-[13px] text-[var(--hc-text)]">Ghi đúng nội dung <b className="text-[var(--hc-ink)]">{info}</b> để tiệm đối soát nhanh.</p>
            {order.payment_status === "claimed" ? (
              <div role="status" className="rounded-2xl bg-[var(--hc-warning-bg)] text-[#7c2d12] px-4 py-3 text-[14px] flex gap-2.5">
                <Icon name="clock" size={18} className="mt-0.5 shrink-0 text-[var(--hc-warning)]" />
                <span>Tiệm đang kiểm tra tài khoản. Bạn sẽ nhận cuộc gọi xác nhận trong ít phút.</span>
              </div>
            ) : (
              <button type="button" onClick={claim} disabled={busy} aria-busy={busy} className="btn btn-primary btn-lg w-full"><span>Tôi đã chuyển khoản</span></button>
            )}
            {err && <p role="alert" className="text-[13px] text-[var(--hc-danger)] auth-msg">{err}</p>}
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------- Danh sách món, tùy chọn và tiền ---------- */
export function candleText(o) {
  if (o.candle_type === "plain") return `${o.candle_count} nến thường`;
  if (o.candle_type === "number") return `Nến số “${o.candle_number}”`;
  return "";
}
export function OrderLines({ order, items }) {
  const list = items || order.items || order.order_items || [];
  const extras = [
    order.cake_message && ["Lời chúc trên bánh", `“${order.cake_message}”`],
    candleText(order) && ["Nến", candleText(order)],
    order.cutlery_sets > 0 && ["Bộ dao, dĩa, thìa", `${order.cutlery_sets} bộ`],
    order.note && ["Ghi chú", order.note],
  ].filter(Boolean);
  return (
    <div>
      <ul className="divide-y divide-[var(--hc-line)]">
        {list.map((it) => (
          <li key={it.id} className="flex items-center gap-3 py-3">
            <Img src={it.image_url} alt={it.name} className="w-14 h-14 rounded-xl shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-[14px] font-semibold text-[var(--hc-ink)] line-clamp-2">{it.name}</div>
              <div className="text-[13px] text-[var(--hc-muted)]">{it.size && it.size !== "Tiêu chuẩn" ? it.size + " · " : ""}{vnd(it.unit_price)} × {it.qty}</div>
            </div>
            <span className="price text-[14px] shrink-0">{vnd(it.unit_price * it.qty)}</span>
          </li>
        ))}
      </ul>
      {extras.length > 0 && (
        <dl className="rounded-2xl bg-[var(--hc-primary-soft)] px-4 py-3 mt-2 grid gap-1.5 text-[14px]">
          {extras.map(([k, v]) => (
            <div key={k} className="flex gap-3"><dt className="w-36 shrink-0 text-[var(--hc-text)]">{k}</dt><dd className="flex-1 min-w-0 font-medium text-[var(--hc-ink)] break-words">{v}</dd></div>
          ))}
        </dl>
      )}
      <dl className="grid gap-2 text-[14px] mt-4">
        <div className="flex justify-between"><dt>Tạm tính</dt><dd className="tabular-nums font-medium text-[var(--hc-ink)]">{vnd(order.subtotal)}</dd></div>
        {order.fulfillment === "delivery" && <div className="flex justify-between"><dt>Phí giao hàng{order.zone_name ? ` (${order.zone_name})` : ""}</dt><dd className="tabular-nums font-medium text-[var(--hc-ink)]">{vnd(order.shipping_fee)}</dd></div>}
        {order.extras_fee > 0 && <div className="flex justify-between"><dt>Nến, dao dĩa</dt><dd className="tabular-nums font-medium text-[var(--hc-ink)]">{vnd(order.extras_fee)}</dd></div>}
        <div className="flex justify-between items-baseline pt-2 border-t border-[var(--hc-line)]">
          <dt className="font-semibold text-[var(--hc-ink)]">Tổng cộng</dt><dd className="price text-[20px]">{vnd(order.total)}</dd>
        </div>
        {order.payment_method === "vietqr_deposit" && (
          <div className="flex justify-between text-[13px]"><dt>Cọc trước / còn lại khi nhận</dt><dd className="tabular-nums font-medium text-[var(--hc-ink)]">{vnd(order.deposit_amount)} / {vnd(order.total - order.deposit_amount)}</dd></div>
        )}
      </dl>
    </div>
  );
}

/* ---------- Thông tin nhận bánh ---------- */
export function ReceiveInfo({ order }) {
  return (
    <ul className="grid gap-3 text-[14px]">
      <li className="flex gap-3"><Icon name="calendar" size={18} className="text-[var(--hc-primary)] shrink-0 mt-0.5" /><span><b className="text-[var(--hc-ink)]">{fmtDayLong(order.receive_date)}</b> · {slotText(order.receive_slot)}</span></li>
      <li className="flex gap-3"><Icon name={order.fulfillment === "delivery" ? "truck" : "home"} size={18} className="text-[var(--hc-primary)] shrink-0 mt-0.5" />
        <span>{order.fulfillment === "delivery" ? <>Giao tới <b className="text-[var(--hc-ink)]">{order.address}</b>{order.zone_name ? ` (${order.zone_name})` : ""}</> : "Nhận tại tiệm"}</span></li>
      <li className="flex gap-3"><Icon name="user" size={18} className="text-[var(--hc-primary)] shrink-0 mt-0.5" /><span><b className="text-[var(--hc-ink)]">{order.customer_name}</b> · <span className="tabular-nums">{order.phone}</span>{order.email ? " · " + order.email : ""}</span></li>
    </ul>
  );
}

/* ---------- Khối form có số thứ tự (dùng chung cho thanh toán và đặt bánh theo mẫu) ---------- */
export function Section({ n, title, children, aside }) {
  return (
    <section className="glass rounded-3xl p-5 sm:p-6 min-w-0">
      <div className="flex items-center justify-between gap-3 mb-5">
        <h2 className="flex items-center gap-3 text-[17px] font-bold text-[var(--hc-ink)]">
          <span className="w-8 h-8 rounded-full bg-[var(--hc-primary)] text-white grid place-items-center text-[14px] shrink-0">{n}</span>
          {title}
        </h2>
        {aside}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">{children}</div>
    </section>
  );
}

/* ---------- Ô nhập có nhãn, đếm ký tự, câu lỗi ---------- */
export function Field({ id, label, optional, error, hint, counter, children }) {
  return (
    <div className="grid gap-1.5 content-start">
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-medium text-[var(--hc-ink)]">
          {label}{optional && <span className="font-normal text-[var(--hc-muted)]"> (không bắt buộc)</span>}
        </label>
        {counter}
      </div>
      {children}
      {error ? (
        <p id={id + "-err"} className="text-[13px] text-[var(--hc-danger)] flex items-start gap-1.5 auth-msg"><Icon name="alert" size={14} className="mt-0.5 shrink-0" />{error}</p>
      ) : hint ? <p className="text-[13px] text-[var(--hc-muted)]">{hint}</p> : null}
    </div>
  );
}
export const inputCls = (err) => "field h-12 " + (err ? "border-[var(--hc-danger)]" : "");
export const ariaOf = (id, err) => ({ "aria-invalid": !!err, "aria-describedby": err ? id + "-err" : undefined });
