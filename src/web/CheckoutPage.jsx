import React, { useEffect, useMemo, useState } from "react";
import { Icon, Img, Loader, vnd } from "../shared/ui";
import { QtyControl, EmptyCart } from "../shared/commerce";
import { SHOP } from "../shared/data";
import { Link, go } from "../router";
import { useAccount } from "../shared/account";
import {
  useSettings, settingsReady, getCalendar, liveItem, quote, placeOrder, lastDelivery, saveLastDelivery, normPhone, PAY_METHOD,
} from "../shared/orders";
import { ChoiceCard, DateSlotPicker, Section, Field, inputCls, ariaOf } from "../shared/orderUi";

const STEPS = ["Thông tin đặt hàng", "Thanh toán", "Hoàn tất"];
const WISHES = ["Happy Birthday", "Chúc mừng sinh nhật", "Mừng tuổi mới", "Chúc mừng kỷ niệm", "Love you"];
const MAX_WISH = 40;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Stepper({ step }) {
  return (
    <ol className="flex items-start max-w-xl mx-auto">
      {STEPS.map((s, i) => {
        const n = i + 1, done = n < step, on = n <= step;
        return (
          <li key={s} className="flex-1 flex flex-col items-center relative text-center" aria-current={n === step ? "step" : undefined}>
            {i > 0 && <span className={"absolute top-4 h-0.5 left-[calc(-50%+24px)] right-[calc(50%+24px)] " + (on ? "bg-[var(--hc-primary)]" : "bg-[var(--hc-line)]")} />}
            <span className={"relative z-10 w-8 h-8 rounded-full grid place-items-center text-[13px] font-bold " + (on ? "bg-[var(--hc-primary)] text-white" : "bg-white border border-[var(--hc-line)] text-[var(--hc-muted)]")}>
              {done ? <Icon name="check" size={16} strokeWidth={2.5} /> : n}
            </span>
            <span className={"mt-2 text-[13px] font-medium " + (n === step ? "text-[var(--hc-primary)]" : "text-[var(--hc-muted)]")}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}

const priceText = (n) => (n > 0 ? vnd(n) : "Miễn phí");

export default function CheckoutPage({ cart, setCart, onDone }) {
  const s = useSettings();
  const me = useAccount();
  const last = useMemo(lastDelivery, []);
  const hasBank = !!(s.bank_bin && s.bank_account);
  const [f, setF] = useState({
    name: last.name || "", phone: last.phone || "", email: "",
    fulfillment: last.fulfillment || "pickup", zone: last.zone || "", address: last.address || "",
    day: "", slot: "", wish: "", candle: "none", candleCount: 1, candleNumber: "", cutlery: 1, note: "",
    payment: "vietqr_deposit",
  });
  const [errors, setErrors] = useState({});
  const [formErr, setFormErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [cal, setCal] = useState(null);
  const [calErr, setCalErr] = useState("");

  const set = (k) => (v) => { setF((x) => ({ ...x, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e)); setFormErr(""); };
  const loadCal = () => { setCalErr(""); getCalendar().then(setCal).catch((e) => setCalErr(e.message)); };
  useEffect(loadCal, []);

  // Đã đăng nhập: điền sẵn họ tên, số điện thoại, email (không ghi đè chữ khách đã gõ)
  useEffect(() => {
    if (!me.user) return;
    setF((x) => ({ ...x, name: x.name || me.user.name || "", phone: x.phone || me.user.phone || "", email: x.email || me.user.email || "" }));
  }, [me.user?.id]);
  // Tiệm chưa cài tài khoản ngân hàng: chỉ còn trả khi nhận
  useEffect(() => { if (settingsReady() && !hasBank) setF((x) => ({ ...x, payment: "cod" })); }, [hasBank]);
  // Ngày đang chọn bị khoá sau khi tải lịch (kín đơn, nghỉ): bỏ chọn
  useEffect(() => {
    if (!cal || !f.day) return;
    if (cal.blocked.has(f.day) || cal.full.has(f.day)) setF((x) => ({ ...x, day: "", slot: "" }));
  }, [cal]);

  const items = cart.map((it) => liveItem(it, s));
  const broken = items.filter((it) => it.gone || it.badSize);
  const q = quote({ items: items.filter((it) => !it.gone), fulfillment: f.fulfillment, zoneId: f.zone, candleType: f.candle, candleCount: f.candleCount, candleNumber: f.candleNumber, cutlery: f.cutlery, payment: f.payment }, s);

  if (cart.length === 0)
    return (
      <div className="max-w-xl mx-auto px-4 pt-12">
        <EmptyCart cta={<Link to="/danh-muc" className="btn btn-primary mt-5">Xem các mẫu bánh</Link>} />
        <p className="text-center text-[14px] mt-4">Đã đặt rồi? <Link to="/tra-cuu-don" className="ul-link font-semibold text-[var(--hc-primary)]">Tra cứu đơn hàng</Link></p>
      </div>
    );

  const validate = () => {
    const e = {};
    if (f.name.trim().length < 2) e.name = "Nhập họ tên người nhận";
    if (!/^0\d{9}$/.test(normPhone(f.phone))) e.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    if (f.email.trim() && !EMAIL.test(f.email.trim())) e.email = "Email chưa đúng dạng ten@email.com";
    if (f.fulfillment === "delivery") {
      if (!f.zone) e.zone = "Chọn khu vực để tính phí giao";
      if (f.address.trim().length < 8) e.address = "Nhập địa chỉ cụ thể: số nhà, đường, ấp/khu phố";
    }
    if (!f.day || !f.slot) e.when = !f.day ? "Chọn ngày nhận bánh" : "Chọn khung giờ nhận bánh";
    if (f.candle === "number" && !/^\d{1,3}$/.test(f.candleNumber)) e.candleNumber = "Nhập 1 đến 3 chữ số, ví dụ 25";
    if (broken.length) e.items = "Có bánh cần xử lý trong giỏ";
    return e;
  };
  const focusOf = { name: "co-name", phone: "co-phone", email: "co-email", zone: "co-zone", address: "co-address", when: f.day ? "pick-slot" : "pick-day", candleNumber: "co-candle-number", items: "co-items" };

  const submit = async () => {
    const e = validate();
    setErrors(e); setFormErr("");
    const first = Object.keys(e)[0];
    if (first) {
      const el = document.getElementById(focusOf[first]);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => (el?.querySelector("button:not(:disabled)") || el)?.focus({ preventScroll: true }), 300);
      return;
    }
    setBusy(true);
    try {
      const r = await placeOrder({
        customer_name: f.name.trim(), phone: normPhone(f.phone), email: f.email.trim() || null,
        fulfillment: f.fulfillment, zone_id: f.fulfillment === "delivery" ? f.zone : null, address: f.fulfillment === "delivery" ? f.address.trim() : null,
        receive_date: f.day, receive_slot: f.slot,
        cake_message: f.wish.trim() || null, candle_type: f.candle, candle_count: f.candle === "plain" ? f.candleCount : 0,
        candle_number: f.candle === "number" ? f.candleNumber : null, cutlery_sets: f.cutlery, note: f.note.trim() || null,
        payment_method: f.payment,
        items: items.map((it) => ({ product_id: it.id, size: it.size, qty: it.qty })),
      });
      saveLastDelivery({ name: f.name.trim(), phone: normPhone(f.phone), fulfillment: f.fulfillment, zone: f.zone, address: f.address.trim() });
      sessionStorage.setItem("hc-just-placed", r.order_code);
      onDone();
      go("/don-hang/" + r.order_code);
    } catch (x) {
      setFormErr(x.message);
      if (/ngày|giờ|đủ đơn|nghỉ/i.test(x.message)) loadCal();
      setBusy(false);
    }
  };

  const removeAt = (i) => setCart((c) => c.filter((_, j) => j !== i));

  return (
    <div className="wrap pt-8">
      <h1 className="text-[28px] font-bold text-[var(--hc-ink)] mb-6">Thanh toán</h1>
      <div className="glass rounded-3xl p-5 mb-6"><Stepper step={1} /></div>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_460px] gap-6 items-start">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 min-w-0">
          <Section n={1} title="Người nhận"
            aside={!me.user && <Link to="/dang-nhap" className="text-[13px] font-semibold text-[var(--hc-primary)] ul-link py-1">Đăng nhập để điền nhanh</Link>}>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field id="co-name" label="Họ và tên" error={errors.name}>
                <input id="co-name" className={inputCls(errors.name)} {...ariaOf("co-name", errors.name)} value={f.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" placeholder="Nguyễn Thị Phương Thảo" />
              </Field>
              <Field id="co-phone" label="Số điện thoại" error={errors.phone} hint="Tiệm gọi số này để xác nhận đơn">
                <input id="co-phone" className={inputCls(errors.phone)} {...ariaOf("co-phone", errors.phone)} value={f.phone} onChange={(e) => set("phone")(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="0912 345 678" />
              </Field>
            </div>
            <Field id="co-email" label="Email" optional error={errors.email} hint="Nhận thông tin đơn qua email">
              <input id="co-email" type="email" className={inputCls(errors.email)} {...ariaOf("co-email", errors.email)} value={f.email} onChange={(e) => set("email")(e.target.value)} inputMode="email" autoComplete="email" placeholder="ten@email.com" />
            </Field>
          </Section>

          <Section n={2} title="Cách nhận bánh">
            <div className="grid sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Cách nhận bánh">
              <ChoiceCard on={f.fulfillment === "pickup"} onClick={() => set("fulfillment")("pickup")} icon="home" title="Nhận tại tiệm" desc={SHOP.address} aside="Miễn phí" />
              <ChoiceCard on={f.fulfillment === "delivery"} onClick={() => set("fulfillment")("delivery")} icon="truck" title="Giao tận nơi" desc="Phí giao tính theo khu vực" />
            </div>
            {f.fulfillment === "delivery" && (
              <div className="grid gap-4 auth-msg">
                <Field id="co-zone" label="Khu vực giao" error={errors.zone}>
                  <div id="co-zone" tabIndex={-1} role="radiogroup" aria-label="Khu vực giao" className="grid sm:grid-cols-2 gap-2 outline-none">
                    {s.zones.map((z) => (
                      <ChoiceCard key={z.id} on={f.zone === z.id} onClick={() => set("zone")(z.id)} title={z.name} aside={priceText(z.fee)} />
                    ))}
                  </div>
                </Field>
                <Field id="co-address" label="Địa chỉ giao" error={errors.address}>
                  <input id="co-address" className={inputCls(errors.address)} {...ariaOf("co-address", errors.address)} value={f.address} onChange={(e) => set("address")(e.target.value)} autoComplete="street-address" placeholder="Số nhà, đường, ấp/khu phố, xã/phường" />
                </Field>
              </div>
            )}
          </Section>

          <Section n={3} title="Ngày giờ nhận bánh">
            {calErr ? (
              <div role="alert" className="rounded-2xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 flex flex-wrap items-center gap-3 text-[14px]">
                <Icon name="alert" size={18} /><span className="flex-1">{calErr}</span>
                <button type="button" onClick={loadCal} className="btn btn-sm bg-white text-[var(--hc-danger)]">Thử lại</button>
              </div>
            ) : !cal ? (
              <div className="grid gap-3" aria-label="Đang tải lịch nhận bánh">
                <div className="flex gap-2">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton w-[76px] h-[78px] rounded-2xl shrink-0" />)}</div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-12 rounded-xl" />)}</div>
              </div>
            ) : (
              <DateSlotPicker settings={s} cal={cal} lead={s.lead_hours} day={f.day} slot={f.slot} error={errors.when}
                onDay={(d) => { setF((x) => ({ ...x, day: d, slot: "" })); setErrors((e) => ({ ...e, when: undefined })); setFormErr(""); }}
                onSlot={(v) => { setF((x) => ({ ...x, slot: v })); setErrors((e) => ({ ...e, when: undefined })); setFormErr(""); }} />
            )}
          </Section>

          <Section n={4} title="Tùy chọn cho bánh sinh nhật">
            <Field id="co-wish" label="Lời chúc ghi trên bánh" optional counter={<span className="text-[12px] text-[var(--hc-muted)] tabular-nums">{f.wish.length}/{MAX_WISH}</span>} hint="Ghi chữ miễn phí. Để trống nếu không cần.">
              <input id="co-wish" className="field h-12" maxLength={MAX_WISH} value={f.wish} onChange={(e) => set("wish")(e.target.value)} placeholder="Ví dụ: Happy Birthday Mẹ yêu" />
              <div className="flex flex-wrap gap-1.5 mt-1" aria-label="Gợi ý lời chúc">
                {WISHES.map((w) => (
                  <button key={w} type="button" onClick={() => set("wish")(w)} aria-pressed={f.wish === w} className={"chip " + (f.wish === w ? "chip-on" : "")}>{w}</button>
                ))}
              </div>
            </Field>

            <div className="grid gap-2">
              <span className="text-[14px] font-medium text-[var(--hc-ink)]">Nến sinh nhật</span>
              <div className="grid sm:grid-cols-3 gap-2" role="radiogroup" aria-label="Nến sinh nhật">
                <ChoiceCard on={f.candle === "none"} onClick={() => set("candle")("none")} title="Không cần" />
                <ChoiceCard on={f.candle === "plain"} onClick={() => set("candle")("plain")} title="Nến thường" desc={s.plain_candle_price ? vnd(s.plain_candle_price) + " / cây" : "Miễn phí"} />
                <ChoiceCard on={f.candle === "number"} onClick={() => set("candle")("number")} title="Nến số" desc={vnd(s.number_candle_price) + " / chữ số"} />
              </div>
              {f.candle === "plain" && (
                <div className="flex items-center gap-4 auth-msg mt-1">
                  <span className="text-[14px]">Số cây nến</span>
                  <div className="tile rounded-xl px-1"><QtyControl value={f.candleCount} onChange={(v) => set("candleCount")(Math.min(50, v))} /></div>
                </div>
              )}
              {f.candle === "number" && (
                <div className="auth-msg mt-1 max-w-xs">
                  <Field id="co-candle-number" label="Số trên nến" error={errors.candleNumber} hint="Ví dụ 25 = hai cây nến số 2 và 5">
                    <input id="co-candle-number" className={inputCls(errors.candleNumber) + " tabular-nums text-[18px] font-semibold tracking-widest"} {...ariaOf("co-candle-number", errors.candleNumber)}
                      value={f.candleNumber} onChange={(e) => set("candleNumber")(e.target.value.replace(/\D/g, "").slice(0, 3))} inputMode="numeric" placeholder="25" />
                  </Field>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/70 border border-[var(--hc-line)] px-4 py-3">
              <div>
                <div className="text-[14px] font-medium text-[var(--hc-ink)]">Bộ dao, dĩa, thìa</div>
                <div className="text-[13px] text-[var(--hc-muted)]">{s.cutlery_price ? vnd(s.cutlery_price) + " / bộ" : "Miễn phí"} · mỗi bộ dùng cho 1 người</div>
              </div>
              <div className="tile rounded-xl px-1"><QtyControl value={f.cutlery} onChange={(v) => set("cutlery")(Math.min(20, v))} min={0} /></div>
            </div>

            <Field id="co-note" label="Ghi chú cho tiệm" optional counter={<span className="text-[12px] text-[var(--hc-muted)] tabular-nums">{f.note.length}/500</span>}>
              <textarea id="co-note" className="field h-24 py-3 resize-none" maxLength={500} value={f.note} onChange={(e) => set("note")(e.target.value)} placeholder="Ví dụ: ít ngọt, gọi trước khi giao 15 phút" />
            </Field>
          </Section>

          <Section n={5} title="Thanh toán">
            <div className="grid gap-2" role="radiogroup" aria-label="Cách thanh toán">
              <ChoiceCard on={f.payment === "vietqr_full"} onClick={() => set("payment")("vietqr_full")} disabled={!hasBank} icon={PAY_METHOD.vietqr_full.icon}
                title={PAY_METHOD.vietqr_full.label} desc="Quét mã VietQR sau khi đặt, đúng số tiền và nội dung" aside={vnd(q.total)} />
              <ChoiceCard on={f.payment === "vietqr_deposit"} onClick={() => set("payment")("vietqr_deposit")} disabled={!hasBank} icon={PAY_METHOD.vietqr_deposit.icon}
                title={`Đặt cọc ${s.deposit_percent}% qua chuyển khoản`}
                desc={<>Cọc trước <b className="text-[var(--hc-ink)] tabular-nums">{vnd(Math.min(q.total, Math.ceil((q.total * s.deposit_percent) / 100 / 1000) * 1000))}</b>, còn lại trả khi nhận bánh</>} />
              <ChoiceCard on={f.payment === "cod"} onClick={() => set("payment")("cod")} icon={PAY_METHOD.cod.icon}
                title={PAY_METHOD.cod.label} desc={f.fulfillment === "pickup" ? "Trả khi tới tiệm lấy bánh" : "Trả cho người giao bánh"} />
            </div>
            {!hasBank && settingsReady() && <p className="text-[13px] text-[var(--hc-muted)]">Tiệm chưa mở nhận chuyển khoản online, bạn thanh toán khi nhận bánh nhé.</p>}
          </Section>
        </div>

        <aside className="glass rounded-3xl p-5 lg:sticky lg:top-24" aria-label="Tóm tắt đơn hàng">
          <h2 className="text-[16px] font-semibold text-[var(--hc-ink)] mb-1">Đơn hàng của bạn</h2>
          <ul id="co-items" tabIndex={-1} className="outline-none">
            {items.map((it, i) => (
              <li key={it.id + it.size} className="flex items-center gap-3 py-3 border-b border-[var(--hc-line)]">
                <Img src={it.img} alt={it.name} className="w-14 h-14 rounded-xl shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-semibold text-[var(--hc-ink)] truncate">{it.name}</div>
                  {it.gone || it.badSize ? (
                    <div className="text-[13px] text-[var(--hc-danger)] flex items-center gap-2">
                      {it.gone ? "Bánh này không còn bán" : `Kích thước ${it.size} không còn`}
                      <button type="button" onClick={() => removeAt(i)} className="ul-link font-semibold">Xoá</button>
                    </div>
                  ) : <div className="text-[13px] text-[var(--hc-muted)]">{it.size !== "Tiêu chuẩn" ? it.size + " · " : ""}x{it.qty}</div>}
                </div>
                {!it.gone && <span className="price text-[14px]">{vnd(it.price * it.qty)}</span>}
              </li>
            ))}
          </ul>
          {errors.items && <p className="text-[13px] text-[var(--hc-danger)] mt-2 auth-msg">{errors.items}</p>}
          <dl className="text-[14px] grid gap-2.5 pt-4">
            <div className="flex justify-between"><dt>Tạm tính</dt><dd className="tabular-nums font-medium text-[var(--hc-ink)]">{vnd(q.subtotal)}</dd></div>
            <div className="flex justify-between gap-3"><dt>Phí giao hàng</dt><dd className="tabular-nums font-medium text-[var(--hc-ink)] text-right">{f.fulfillment === "pickup" ? "Miễn phí" : q.zone ? vnd(q.ship) : "Chọn khu vực"}</dd></div>
            {q.extras > 0 && <div className="flex justify-between"><dt>Nến, dao dĩa</dt><dd className="tabular-nums font-medium text-[var(--hc-ink)]">{vnd(q.extras)}</dd></div>}
            <div className="flex justify-between items-baseline pt-2.5 border-t border-[var(--hc-line)]">
              <dt className="font-semibold text-[var(--hc-ink)]">Tổng cộng</dt><dd className="price text-[22px]">{vnd(q.total)}</dd>
            </div>
            {f.payment !== "cod" && (
              <div className="flex justify-between rounded-xl bg-[var(--hc-primary-soft)] px-3 py-2 text-[13px]">
                <dt className="text-[var(--hc-ink)]">{f.payment === "vietqr_deposit" ? "Chuyển cọc trước" : "Chuyển khoản"}</dt>
                <dd className="tabular-nums font-bold text-[var(--hc-primary)]">{vnd(q.deposit)}</dd>
              </div>
            )}
          </dl>
          {(f.day && f.slot) && <p className="text-[13px] text-[var(--hc-ink)] mt-3 flex items-center gap-2"><Icon name="calendar" size={16} className="text-[var(--hc-primary)]" />Nhận {f.day.split("-").reverse().slice(0, 2).join("/")} · {f.slot.replace("-", " – ")}</p>}
          {formErr && (
            <div role="alert" className="auth-msg rounded-xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 text-[14px] flex gap-2.5 mt-4">
              <Icon name="alert" size={18} className="mt-0.5 shrink-0" /><span>{formErr}</span>
            </div>
          )}
          <button className="btn btn-primary btn-lg w-full mt-5" onClick={submit} disabled={busy} aria-busy={busy}>
            <span>Đặt hàng · {vnd(q.total)}</span><Icon name="right" size={18} />
          </button>
          <p className="text-[12px] text-[var(--hc-muted)] text-center mt-3">Tiệm gọi xác nhận trong 15 phút (08:00–20:00)</p>
        </aside>
      </div>
      {busy && <div className="fixed inset-0 z-[55] bg-white/40 backdrop-blur-[2px] grid place-items-center"><Loader label="Đang gửi đơn" sub="Đừng đóng trang nhé" delay={false} /></div>}
    </div>
  );
}
