import React, { useEffect, useState } from "react";
import { Icon, Loader, vnd } from "../shared/ui";
import { SHOP } from "../shared/data";
import { Link, go } from "../router";
import { useAccount } from "../shared/account";
import {
  getOrder, getRequest, phoneFor, remember, normPhone, normCode, CODE_RE, recentOnDevice, fmtDayLong, fmtTime, slotText, PAY_METHOD,
} from "../shared/orders";
import { OrderBadge, PayBadge, QuoteBadge, OrderProgress, PaymentBox, OrderLines, ReceiveInfo, CopyBtn, Field, inputCls, ariaOf } from "../shared/orderUi";
import { Stepper } from "./CheckoutPage";

/* ---------- Tra cứu bằng mã + số điện thoại (dùng ở trang tra cứu và khi mở đơn trên máy khác) ---------- */
export function LookupForm({ initialCode = "", onFound, compact }) {
  const [code, setCode] = useState(initialCode);
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const c = normCode(code);
    const er = {};
    if (!CODE_RE.test(c)) er.code = "Mã đơn có dạng HCK_261217_001 (đơn hàng) hoặc YC2612177K3Q (bánh theo mẫu)";
    if (!/^0\d{9}$/.test(normPhone(phone))) er.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    setErrors(er); setMsg("");
    if (Object.keys(er).length) { document.getElementById("lk-" + Object.keys(er)[0])?.focus(); return; }
    setBusy(true);
    try {
      const found = c.startsWith("YC") ? await getRequest(c, phone) : await getOrder(c, phone);
      if (!found) setMsg("Không tìm thấy đơn nào khớp mã và số điện thoại này. Bạn kiểm tra lại, hoặc gọi " + SHOP.phone + ".");
      else { remember(c, phone); onFound(c); }
    } catch (x) { setMsg(x.message); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} noValidate className={"grid gap-4 " + (compact ? "" : "sm:grid-cols-[1fr_1fr_auto] sm:items-start")}>
      <Field id="lk-code" label="Mã đơn" error={errors.code}>
        <input id="lk-code" className={inputCls(errors.code) + " uppercase tabular-nums"} {...ariaOf("lk-code", errors.code)} value={code} onChange={(e) => { setCode(e.target.value); setErrors((x) => ({ ...x, code: undefined })); }} placeholder="HCK_261217_001" autoCapitalize="characters" spellCheck={false} />
      </Field>
      <Field id="lk-phone" label="Số điện thoại đặt hàng" error={errors.phone}>
        <input id="lk-phone" className={inputCls(errors.phone)} {...ariaOf("lk-phone", errors.phone)} value={phone} onChange={(e) => { setPhone(e.target.value); setErrors((x) => ({ ...x, phone: undefined })); }} inputMode="tel" autoComplete="tel" placeholder="0912 345 678" />
      </Field>
      <button className={"btn btn-primary btn-lg " + (compact ? "w-full" : "sm:mt-[26px]")} disabled={busy} aria-busy={busy}><Icon name="search" size={18} /><span>Tra cứu</span></button>
      {msg && <p role="alert" className={"auth-msg rounded-xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 text-[14px] " + (compact ? "" : "sm:col-span-3")}>{msg}</p>}
    </form>
  );
}

export function LookupPage() {
  const recent = recentOnDevice();
  return (
    <div className="wrap pt-8 max-w-[960px]">
      <h1 className="text-[28px] font-bold text-[var(--hc-ink)]">Tra cứu đơn hàng</h1>
      <p className="text-[15px] mt-1">Nhập mã đơn trong tin nhắn xác nhận và số điện thoại lúc đặt để xem trạng thái, mã thanh toán.</p>
      <section className="glass rounded-3xl p-5 sm:p-6 mt-6">
        <LookupForm onFound={(c) => go("/don-hang/" + c)} />
      </section>
      {recent.length > 0 && (
        <section className="mt-8">
          <h2 className="h-sec mb-3">Đơn đã đặt trên máy này</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {recent.map((r) => (
              <li key={r.code}>
                <Link to={"/don-hang/" + r.code} className="tile rounded-2xl p-4 flex items-center gap-3">
                  <span className="w-11 h-11 rounded-xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center shrink-0"><Icon name={r.code.startsWith("YC") ? "image" : "receipt"} size={20} /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-semibold text-[var(--hc-ink)] tabular-nums">{r.code}</span>
                    <span className="block text-[13px] text-[var(--hc-muted)]">{r.code.startsWith("YC") ? "Bánh theo mẫu" : "Đơn hàng"} · {new Date(r.at).toLocaleDateString("vi-VN")}</span>
                  </span>
                  <Icon name="chevRight" size={18} className="text-[var(--hc-muted)]" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* ---------- Trang một đơn ---------- */
export default function OrderPage({ code }) {
  const me = useAccount();
  const [phone, setPhone] = useState(() => phoneFor(code));
  const [data, setData] = useState(undefined); // undefined: đang tải, null: không xem được
  const [err, setErr] = useState("");
  const [justPlaced] = useState(() => sessionStorage.getItem("hc-just-placed") === code);
  const isReq = code.startsWith("YC");

  const load = async (quiet) => {
    if (!quiet) setErr("");
    try { setData(await (isReq ? getRequest(code, phone) : getOrder(code, phone))); }
    catch (x) { if (!quiet) { setErr(x.message); setData(null); } }
  };
  useEffect(() => { if (me.ready) load(); }, [code, phone, me.ready, me.user?.id]);
  useEffect(() => () => { if (justPlaced) sessionStorage.removeItem("hc-just-placed"); }, []);
  // Tự cập nhật khi tiệm đổi trạng thái: mỗi 30 giây và khi quay lại tab
  useEffect(() => {
    if (!data || isReq || ["completed", "cancelled"].includes(data.status)) return;
    const t = setInterval(() => load(true), 30000);
    const onFocus = () => document.visibilityState === "visible" && load(true);
    document.addEventListener("visibilitychange", onFocus);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", onFocus); };
  }, [data?.status, data?.payment_status]);

  if (data === undefined && !err) return <div className="wrap py-24 grid place-items-center"><Loader label="Đang mở đơn hàng" /></div>;

  if (!data)
    return (
      <div className="wrap pt-10 max-w-[640px]">
        <div className="glass rounded-3xl p-6 sm:p-8">
          <span className="w-14 h-14 rounded-2xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name="lock" size={26} /></span>
          <h1 className="text-[24px] font-bold text-[var(--hc-ink)] mt-4">{err ? "Chưa mở được đơn" : "Xác nhận số điện thoại"}</h1>
          <p className="text-[15px] mt-1">{err || <>Để bảo vệ thông tin, nhập số điện thoại đã dùng khi đặt đơn <b className="text-[var(--hc-ink)] tabular-nums">{code}</b>.</>}</p>
          <div className="mt-5"><LookupForm compact initialCode={code} onFound={() => { setPhone(phoneFor(code)); setData(undefined); }} /></div>
        </div>
      </div>
    );

  if (isReq) return <RequestView r={data} />;

  const o = data;
  const needPay = o.payment_method !== "cod" && o.payment_status === "unpaid" && o.status !== "cancelled";
  return (
    <div className="wrap pt-8">
      {justPlaced && (
        <div className="glass rounded-3xl p-5 sm:p-8 mb-6 text-center auth-swap">
          <Stepper step={needPay ? 2 : 3} />
          <div className="relative w-20 h-20 mx-auto mt-8">
            <span className="absolute inset-0 rounded-full bg-[var(--hc-primary)] opacity-15 auth-ring" />
            <span className="relative w-20 h-20 rounded-full bg-[var(--hc-primary)] text-white grid place-items-center shadow-[0_12px_24px_-10px_rgba(21,91,196,.9)]"><Icon name="check" size={40} strokeWidth={2.6} /></span>
          </div>
          <div className="font-script text-[26px] text-[var(--hc-primary)] mt-5">Cảm ơn bạn đã chọn Hảo Cake!</div>
          <h1 className="text-[26px] font-bold text-[var(--hc-ink)] mt-1">Đặt hàng thành công</h1>
          <p className="text-[15px] mt-2 max-w-lg mx-auto">
            {needPay ? <>Bước cuối: chuyển khoản <b className="price">{vnd(o.deposit_amount)}</b> bằng mã QR bên dưới để tiệm giữ lịch làm bánh.</> : <>Tiệm sẽ gọi <b className="text-[var(--hc-ink)] tabular-nums">{o.phone}</b> để xác nhận trong 15 phút.</>}
          </p>
          <p className="text-[13px] text-[var(--hc-muted)] mt-2">Lưu lại mã đơn <b className="text-[var(--hc-ink)] tabular-nums">{o.order_code}</b> để tra cứu sau.</p>
        </div>
      )}

      <header className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <div className="text-[13px] text-[var(--hc-muted)]">Đặt lúc {fmtTime(o.created_at)}{o.kind === "custom" ? " · Bánh theo mẫu" : ""}</div>
          <h1 className={(justPlaced ? "text-[22px]" : "text-[28px]") + " font-bold text-[var(--hc-ink)] flex items-center gap-2 flex-wrap"}>
            Đơn <span className="tabular-nums">{o.order_code}</span><CopyBtn value={o.order_code} label="mã đơn" />
          </h1>
        </div>
        <div className="flex gap-2"><OrderBadge status={o.status} /><PayBadge status={o.payment_status} /></div>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
        <div className="grid gap-5 min-w-0">
          {needPay || o.payment_status === "claimed" ? <PaymentBox order={o} phone={phone} onChange={() => load(true)} /> : null}
          <section className="glass rounded-3xl p-5 sm:p-6">
            <h2 className="text-[17px] font-bold text-[var(--hc-ink)] mb-5">Tiến trình</h2>
            <OrderProgress order={o} />
          </section>
          <section className="glass rounded-3xl p-5 sm:p-6">
            <h2 className="text-[17px] font-bold text-[var(--hc-ink)] mb-1">Bánh đã đặt</h2>
            <OrderLines order={o} />
          </section>
          {!(needPay || o.payment_status === "claimed") && <PaymentBox order={o} phone={phone} onChange={() => load(true)} />}
        </div>
        <aside className="grid gap-5 lg:sticky lg:top-24">
          <section className="glass rounded-3xl p-5">
            <h2 className="text-[16px] font-semibold text-[var(--hc-ink)] mb-4">Nhận bánh</h2>
            <ReceiveInfo order={o} />
            <div className="text-[13px] text-[var(--hc-muted)] mt-4 pt-4 border-t border-[var(--hc-line)]">Thanh toán: {PAY_METHOD[o.payment_method].label}</div>
          </section>
          <section className="glass rounded-3xl p-5">
            <h2 className="text-[16px] font-semibold text-[var(--hc-ink)]">Cần đổi giờ hay huỷ đơn?</h2>
            <p className="text-[14px] mt-1">Gọi tiệm trước giờ nhận ít nhất 6 tiếng.</p>
            <a href={"tel:" + SHOP.tel} className="btn btn-outline btn-lg w-full mt-4"><Icon name="phone" size={18} />Gọi {SHOP.phone}</a>
          </section>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/danh-muc" className="btn btn-soft">Đặt thêm bánh</Link>
            <Link to={me.user ? "/tai-khoan" : "/tra-cuu-don"} className="btn btn-ghost">{me.user ? "Đơn của tôi" : "Tra cứu đơn khác"}</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ---------- Yêu cầu bánh theo mẫu ---------- */
function RequestView({ r }) {
  return (
    <div className="wrap pt-8 max-w-[880px]">
      <header className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <div className="text-[13px] text-[var(--hc-muted)]">Gửi lúc {fmtTime(r.created_at)} · Bánh theo mẫu</div>
          <h1 className="text-[28px] font-bold text-[var(--hc-ink)] flex items-center gap-2 flex-wrap">Yêu cầu <span className="tabular-nums">{r.request_code}</span><CopyBtn value={r.request_code} label="mã yêu cầu" /></h1>
        </div>
        <QuoteBadge status={r.quote_status} />
      </header>
      <div className="grid gap-5">
        <section className="glass rounded-3xl p-5 sm:p-6">
          {r.quote_status === "new" && <p className="text-[15px]">Thợ bánh đang xem yêu cầu của bạn. Tiệm sẽ gọi <b className="text-[var(--hc-ink)] tabular-nums">{r.phone}</b> để tư vấn và báo giá.</p>}
          {(r.quote_status === "quoted" || r.quote_status === "accepted") && r.quoted_price != null && (
            <div>
              <div className="text-[14px]">Tiệm báo giá</div>
              <div className="price text-[30px]">{vnd(r.quoted_price)}</div>
              {r.shipping_fee > 0 && <div className="text-[13px] text-[var(--hc-muted)]">Chưa gồm phí giao {vnd(r.shipping_fee)}</div>}
              <p className="text-[14px] mt-2">Đồng ý thì gọi hoặc nhắn tiệm để chốt, tiệm tạo đơn và gửi mã thanh toán cho bạn.</p>
              <a href={"tel:" + SHOP.tel} className="btn btn-primary btn-lg mt-4"><Icon name="phone" size={18} />Gọi chốt đơn {SHOP.phone}</a>
            </div>
          )}
          {r.quote_status === "converted" && r.order_code && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[15px]">Yêu cầu đã thành đơn hàng <b className="text-[var(--hc-ink)] tabular-nums">{r.order_code}</b>.</p>
              <Link to={"/don-hang/" + r.order_code} className="btn btn-primary">Xem đơn và thanh toán <Icon name="right" size={18} /></Link>
            </div>
          )}
          {r.quote_status === "rejected" && <p className="text-[15px]">Yêu cầu đã đóng. Cần đặt lại, bạn gửi yêu cầu mới hoặc gọi {SHOP.phone}.</p>}
        </section>
        <section className="glass rounded-3xl p-5 sm:p-6">
          <h2 className="text-[17px] font-bold text-[var(--hc-ink)] mb-4">Bạn đã gửi</h2>
          <dl className="grid gap-2.5 text-[14px]">
            {[
              ["Ý tưởng", r.description],
              ["Kích thước", r.size_text],
              ["Cốt, kem, trang trí", r.flavor_text],
              ["Chữ trên bánh", r.cake_message],
              ["Ảnh mẫu", r.image_count ? r.image_count + " ảnh" : "Không có"],
              ["Cần lúc", `${fmtDayLong(r.receive_date)} · ${slotText(r.receive_slot)}`],
              ["Nhận bánh", r.fulfillment === "delivery" ? `Giao tới ${r.address}${r.zone_name ? " (" + r.zone_name + ")" : ""}` : "Tại tiệm"],
              ["Giá tạm tính", r.estimate ? vnd(r.estimate) : null],
            ].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex gap-4"><dt className="w-40 shrink-0 text-[var(--hc-muted)]">{k}</dt><dd className="flex-1 min-w-0 text-[var(--hc-ink)] font-medium break-words whitespace-pre-line">{v}</dd></div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
