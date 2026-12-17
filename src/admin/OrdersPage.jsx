import React, { useEffect, useMemo, useState } from "react";
import { Icon, vnd } from "../shared/ui";
import { Link } from "../router";
import {
  adminOrders, STATUS, PAY_METHOD, flowOf, nextStatus, stepLabel, fmtDay, fmtTime, slotText, vnNow, normPhone,
} from "../shared/orders";
import { OrderBadge, PayBadge, OrderProgress, OrderLines, ReceiveInfo, CopyBtn } from "../shared/orderUi";
import { Modal, PageHead, FormField, useToast } from "./ui";

const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
const FILTERS = [["all", "Tất cả"], ["new", "Mới"], ["confirmed", "Đã xác nhận"], ["making", "Đang làm"], ["delivering", "Đang giao"], ["completed", "Hoàn tất"], ["cancelled", "Đã huỷ"]];
const today = () => vnNow().slice(0, 10);
const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

function ErrorBar({ text, onRetry }) {
  return (
    <div role="alert" className="rounded-2xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 flex flex-wrap items-center gap-3 text-[14px]">
      <Icon name="alert" size={18} /><span className="flex-1">{text}</span>
      {onRetry && <button onClick={onRetry} className="btn btn-sm bg-white text-[var(--hc-danger)]">Thử lại</button>}
    </div>
  );
}

/* =====================================================================
   DANH SÁCH ĐƠN
   ===================================================================== */
export default function OrdersPage() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [day, setDay] = useState("");

  const load = () => { setErr(""); adminOrders.list().then(setItems).catch((e) => setErr(e.message)); };
  useEffect(() => {
    load();
    // Đơn mới tới khi đang mở trang: báo và tải lại
    return adminOrders.subscribe((kind, row) => {
      if (kind !== "order") return;
      toast(`Đơn mới ${row.order_code} của ${row.customer_name}`);
      load();
    });
  }, []);

  const counts = useMemo(() => {
    const c = { all: 0 };
    (items || []).forEach((o) => { if (!day || o.receive_date === day) { c.all++; c[o.status] = (c[o.status] || 0) + 1; } });
    return c;
  }, [items, day]);

  const list = useMemo(() => {
    const t = q.trim();
    const digits = t.replace(/\D/g, "");
    return (items || []).filter((o) =>
      (status === "all" || o.status === status) &&
      (!day || o.receive_date === day) &&
      (!t || o.order_code.replace(/_/g, "").toLowerCase().includes(norm(t).replace(/[\s_#-]/g, "")) || norm(o.customer_name).includes(norm(t)) || (digits.length >= 3 && o.phone.includes(digits.length > 9 ? normPhone(digits) : digits)))
    );
  }, [items, q, status, day]);

  const filtered = q || day || status !== "all";
  const waiting = (items || []).filter((o) => o.status === "new").length;
  const claimed = (items || []).filter((o) => o.payment_status === "claimed" && o.status !== "cancelled").length;

  return (
    <div className="grid gap-5">
      <PageHead
        title="Đơn hàng"
        sub={items ? `${items.length} đơn · ${waiting} đơn mới chờ xác nhận${claimed ? ` · ${claimed} đơn báo đã chuyển khoản` : ""}` : "Đang tải…"}
        actions={<button onClick={load} className="btn btn-soft btn-lg"><Icon name="clock" size={17} />Tải lại</button>}
      />

      <div className="tile rounded-2xl p-3 grid gap-3">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] items-center">
          <label className="relative block">
            <span className="sr-only">Tìm đơn</span>
            <Icon name="search" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--hc-muted)] pointer-events-none" />
            <input className="field h-11 pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo mã đơn, số điện thoại hoặc tên khách" />
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[13px] text-[var(--hc-muted)] mr-1">Ngày nhận</span>
            {[["Hôm nay", today()], ["Ngày mai", addDays(today(), 1)]].map(([t, d]) => (
              <button key={t} aria-pressed={day === d} onClick={() => setDay(day === d ? "" : d)} className={"chip h-11 " + (day === d ? "chip-on" : "")}>{t}</button>
            ))}
            <label className="relative">
              <span className="sr-only">Chọn ngày nhận</span>
              <input type="date" className="field h-11 w-[160px] tabular-nums" value={day} onChange={(e) => setDay(e.target.value)} />
            </label>
            {day && <button onClick={() => setDay("")} className="w-11 h-11 grid place-items-center rounded-xl text-[var(--hc-muted)] hover:bg-[var(--hc-primary-soft)]" aria-label="Bỏ lọc ngày"><Icon name="x" size={17} /></button>}
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1" role="radiogroup" aria-label="Lọc theo trạng thái">
          {FILTERS.map(([k, t]) => (
            <button key={k} role="radio" aria-checked={status === k} onClick={() => setStatus(k)} className={"chip h-11 shrink-0 " + (status === k ? "chip-on" : "")}>
              {t}<span className="ml-1.5 tabular-nums text-[12px]">{counts[k] || 0}</span>
            </button>
          ))}
        </div>
      </div>

      {err && <ErrorBar text={err} onRetry={load} />}

      {!items && !err && (
        <div className="tile rounded-2xl p-4 grid gap-4" aria-label="Đang tải danh sách đơn">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="flex items-center gap-4"><div className="skeleton h-4 w-28" /><div className="skeleton h-4 flex-1 max-w-[260px]" /><div className="skeleton h-6 w-24 rounded-full ml-auto" /></div>)}
        </div>
      )}

      {items && list.length === 0 && (
        <div className="tile rounded-2xl px-6 py-12 text-center">
          <span className="w-14 h-14 mx-auto rounded-2xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name="receipt" size={26} /></span>
          <h2 className="text-[17px] font-semibold text-[var(--hc-ink)] mt-4">{filtered ? "Không có đơn nào khớp" : "Chưa có đơn hàng nào"}</h2>
          <p className="text-[14px] mt-1">{filtered ? "Thử từ khoá khác hoặc bỏ bớt bộ lọc." : "Khách đặt trên web, đơn sẽ hiện ở đây ngay lập tức."}</p>
          {filtered && <button className="btn btn-soft mt-5" onClick={() => { setQ(""); setDay(""); setStatus("all"); }}>Bỏ lọc</button>}
        </div>
      )}

      {items && list.length > 0 && (
        <>
          <div className="hidden md:block tile rounded-2xl overflow-hidden">
            <table className="w-full text-[14px]">
              <thead>
                <tr className="text-left text-[12px] text-[var(--hc-muted)] bg-[var(--hc-panel)]">
                  <th className="font-medium px-4 h-10">Mã đơn</th>
                  <th className="font-medium px-3">Khách hàng</th>
                  <th className="font-medium px-3">Nhận bánh</th>
                  <th className="font-medium px-3 text-right">Tổng tiền</th>
                  <th className="font-medium px-3 hidden xl:table-cell">Thanh toán</th>
                  <th className="font-medium px-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {list.map((o) => (
                  <tr key={o.id} className={"border-t border-[var(--hc-line)] transition-colors hover:bg-[#f5f9ff] " + (o.status === "cancelled" ? "opacity-70" : "")}>
                    <td className="px-4 py-3">
                      <Link to={"/admin/don-hang/" + o.order_code} className="block font-semibold text-[var(--hc-ink)] tabular-nums hover:text-[var(--hc-primary)]">{o.order_code}</Link>
                      <span className="block text-[12px] text-[var(--hc-muted)] tabular-nums">{fmtTime(o.created_at)}{o.kind === "custom" && " · Theo mẫu"}</span>
                    </td>
                    <td className="px-3 py-3 max-w-[220px]">
                      <span className="block font-medium text-[var(--hc-ink)] truncate">{o.customer_name}</span>
                      <span className="block text-[12px] text-[var(--hc-muted)] tabular-nums">{o.phone}</span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className={"block font-medium tabular-nums " + (o.receive_date === today() ? "text-[var(--hc-primary)]" : "text-[var(--hc-ink)]")}>{o.receive_date === today() ? "Hôm nay" : fmtDay(o.receive_date)} · {slotText(o.receive_slot)}</span>
                      <span className="flex items-center gap-1 text-[12px] text-[var(--hc-muted)]"><Icon name={o.fulfillment === "delivery" ? "truck" : "home"} size={13} />{o.fulfillment === "delivery" ? o.zone_name || "Giao tận nơi" : "Nhận tại tiệm"}</span>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums font-semibold text-[var(--hc-ink)] whitespace-nowrap">{vnd(o.total)}</td>
                    <td className="px-3 py-3 hidden xl:table-cell"><PayBadge status={o.payment_status} /><span className="block text-[12px] text-[var(--hc-muted)] mt-1">{PAY_METHOD[o.payment_method]?.short}</span></td>
                    <td className="px-3 py-3"><OrderBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="md:hidden grid gap-3">
            {list.map((o) => (
              <li key={o.id}>
                <Link to={"/admin/don-hang/" + o.order_code} className={"tile rounded-2xl p-4 block " + (o.status === "cancelled" ? "opacity-70" : "")}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-[var(--hc-ink)] tabular-nums">{o.order_code}</div>
                      <div className="text-[13px] truncate">{o.customer_name} · <span className="tabular-nums">{o.phone}</span></div>
                    </div>
                    <OrderBadge status={o.status} />
                  </div>
                  <div className="flex items-center justify-between gap-3 mt-3 pt-3 border-t border-[var(--hc-line)] text-[13px]">
                    <span className="flex items-center gap-1.5 text-[var(--hc-ink)] tabular-nums"><Icon name={o.fulfillment === "delivery" ? "truck" : "home"} size={14} className="text-[var(--hc-primary)]" />{o.receive_date === today() ? "Hôm nay" : fmtDay(o.receive_date)} · {slotText(o.receive_slot)}</span>
                    <b className="price text-[15px]">{vnd(o.total)}</b>
                  </div>
                  {o.payment_status !== "unpaid" && <div className="mt-2"><PayBadge status={o.payment_status} /></div>}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/* =====================================================================
   CHI TIẾT ĐƠN
   ===================================================================== */
const PAY_ACTIONS = {
  vietqr_full: [["paid", "Đã nhận đủ tiền"]],
  vietqr_deposit: [["deposit_paid", "Đã nhận cọc"], ["paid", "Đã thu đủ"]],
  cod: [["paid", "Đã thu tiền"]],
};

export function OrderDetail({ code }) {
  const toast = useToast();
  const [o, setO] = useState(undefined);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const [cancel, setCancel] = useState(null);
  const [finish, setFinish] = useState(false);
  const [note, setNote] = useState("");

  const load = () => { setErr(""); adminOrders.get(code).then((x) => { setO(x); setNote(x?.admin_note || ""); }).catch((e) => setErr(e.message)); };
  useEffect(load, [code]);

  const save = async (patch, msg, key) => {
    setBusy(key);
    try { const x = await adminOrders.update(o.id, patch); setO(x); toast(msg); return true; }
    catch (e) { toast(e.message, "error"); return false; }
    finally { setBusy(""); }
  };

  const back = <Link to="/admin/don-hang" className="inline-flex items-center gap-1 h-9 text-[14px] text-[var(--hc-muted)] hover:text-[var(--hc-primary)] mb-1"><Icon name="left" size={16} />Đơn hàng</Link>;

  if (err) return <div className="grid gap-5"><PageHead title={code} back={back} /><ErrorBar text={err} onRetry={load} /></div>;
  if (o === undefined)
    return (
      <div className="grid gap-5" aria-label="Đang tải đơn">
        <PageHead title={code} back={back} />
        <div className="grid lg:grid-cols-[1fr_360px] gap-5">
          <div className="tile rounded-2xl p-5 grid gap-4">{[0, 1, 2].map((i) => <div key={i} className="flex gap-3"><div className="skeleton w-14 h-14 rounded-xl" /><div className="skeleton h-4 flex-1 max-w-[300px]" /></div>)}</div>
          <div className="tile rounded-2xl p-5 grid gap-3"><div className="skeleton h-11 rounded-xl" /><div className="skeleton h-11 rounded-xl" /></div>
        </div>
      </div>
    );
  if (!o)
    return (
      <div className="grid gap-5"><PageHead title={code} back={back} />
        <div className="tile rounded-2xl px-6 py-12 text-center">
          <h2 className="text-[17px] font-semibold text-[var(--hc-ink)]">Không tìm thấy đơn {code}</h2>
          <Link to="/admin/don-hang" className="btn btn-soft mt-5">Về danh sách đơn</Link>
        </div>
      </div>
    );

  const next = o.status !== "cancelled" ? nextStatus(o) : null;
  const goNext = () => {
    if (next === "completed" && o.payment_status !== "paid") return setFinish(true);
    save({ status: next }, `Đơn ${o.order_code}: ${stepLabel(next, o)}`, "status");
  };

  return (
    <div className="grid gap-5">
      <PageHead
        back={back}
        title={<span className="inline-flex flex-wrap items-center gap-2"><span className="tabular-nums">{o.order_code}</span><CopyBtn value={o.order_code} label="Chép mã đơn" /></span>}
        sub={`Đặt lúc ${fmtTime(o.created_at)}${o.kind === "custom" ? " · Bánh theo mẫu" : ""}`}
        actions={<><OrderBadge status={o.status} /><PayBadge status={o.payment_status} /></>}
      />

      <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
        <div className="grid gap-5 min-w-0">
          <section className="tile rounded-2xl p-5">
            <OrderProgress order={o} />
            {o.status === "cancelled" && o.cancel_reason && <p className="text-[14px] mt-3"><b className="text-[var(--hc-ink)]">Lý do huỷ:</b> {o.cancel_reason}</p>}
          </section>
          <section className="tile rounded-2xl p-5">
            <h2 className="text-[15px] font-semibold text-[var(--hc-ink)] mb-1">Bánh và tuỳ chọn</h2>
            <OrderLines order={o} />
          </section>
          <section className="tile rounded-2xl p-5">
            <h2 className="text-[15px] font-semibold text-[var(--hc-ink)] mb-3">Người nhận</h2>
            <ReceiveInfo order={o} />
            <div className="flex flex-wrap gap-2 mt-4">
              <a href={"tel:" + o.phone} className="btn btn-soft"><Icon name="phone" size={16} />Gọi khách</a>
              <a href={"https://zalo.me/" + o.phone} target="_blank" rel="noopener" className="btn btn-soft">Nhắn Zalo</a>
              {o.fulfillment === "delivery" && o.address && <a href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(o.address + (o.zone_name ? ", " + o.zone_name : "") + ", Đồng Nai")} target="_blank" rel="noopener" className="btn btn-soft"><Icon name="pin" size={16} />Xem bản đồ</a>}
            </div>
          </section>
        </div>

        <aside className="grid gap-5 lg:sticky lg:top-6">
          <section className="tile rounded-2xl p-5">
            <h2 className="text-[15px] font-semibold text-[var(--hc-ink)]">Xử lý đơn</h2>
            {o.status === "cancelled" ? (
              <>
                <p className="text-[14px] mt-2">Đơn đã huỷ{o.cancel_reason ? `: ${o.cancel_reason}` : "."}</p>
                <button className="btn btn-soft btn-lg w-full mt-4" disabled={!!busy} aria-busy={busy === "status"} onClick={() => save({ status: "new", cancel_reason: null }, "Đã mở lại đơn", "status")}><span>Mở lại đơn</span></button>
              </>
            ) : next ? (
              <>
                <p className="text-[14px] mt-2">Bước tiếp theo: <b className="text-[var(--hc-ink)]">{stepLabel(next, o)}</b></p>
                <button className="btn btn-primary btn-lg w-full mt-4" disabled={!!busy} aria-busy={busy === "status"} onClick={goNext}>
                  <Icon name={STATUS[next].icon} size={18} /><span>{next === "confirmed" ? "Xác nhận đơn" : next === "making" ? "Bắt đầu làm bánh" : next === "delivering" ? "Giao cho shipper" : o.fulfillment === "pickup" ? "Khách đã nhận bánh" : "Đã giao xong"}</span>
                </button>
              </>
            ) : (
              <p className="text-[14px] mt-2">Đơn đã hoàn tất.</p>
            )}
            {o.status !== "cancelled" && o.status !== "completed" && (
              <button className="btn btn-ghost w-full mt-2 text-[var(--hc-danger)] hover:bg-[var(--hc-danger-bg)]" onClick={() => setCancel("")} disabled={!!busy}>Huỷ đơn</button>
            )}
            {o.status !== "cancelled" && (
              <label className="block mt-4">
                <span className="text-[13px] text-[var(--hc-muted)]">Chuyển thẳng tới bước</span>
                <select className="field h-11 mt-1 cursor-pointer" value={o.status} disabled={!!busy} onChange={(e) => save({ status: e.target.value }, `Đơn ${o.order_code}: ${stepLabel(e.target.value, o)}`, "status")}>
                  {flowOf(o).map((s) => <option key={s} value={s}>{stepLabel(s, o)}</option>)}
                </select>
              </label>
            )}
          </section>

          <section className="tile rounded-2xl p-5">
            <h2 className="text-[15px] font-semibold text-[var(--hc-ink)]">Thanh toán</h2>
            <dl className="grid gap-2 text-[14px] mt-3">
              <div className="flex justify-between gap-3"><dt>Cách trả</dt><dd className="font-medium text-[var(--hc-ink)] text-right">{PAY_METHOD[o.payment_method]?.label}</dd></div>
              {o.payment_method !== "cod" && <div className="flex justify-between gap-3"><dt>{o.payment_method === "vietqr_deposit" ? "Cọc trước" : "Cần chuyển"}</dt><dd className="font-semibold text-[var(--hc-ink)] tabular-nums">{vnd(o.deposit_amount)}</dd></div>}
              {o.payment_method === "vietqr_deposit" && <div className="flex justify-between gap-3"><dt>Thu khi nhận</dt><dd className="font-semibold text-[var(--hc-ink)] tabular-nums">{vnd(o.total - o.deposit_amount)}</dd></div>}
              <div className="flex justify-between gap-3"><dt>Nội dung CK</dt><dd className="font-semibold text-[var(--hc-ink)] tabular-nums">{o.order_code}</dd></div>
            </dl>
            {o.payment_status === "claimed" && (
              <div className="rounded-xl bg-[var(--hc-warning-bg)] text-[#7c2d12] px-3 py-2.5 mt-3 text-[13px] flex gap-2">
                <Icon name="bell" size={16} className="mt-0.5 shrink-0 text-[var(--hc-warning)]" />
                <span>Khách báo đã chuyển khoản{o.paid_claimed_at ? ` lúc ${fmtTime(o.paid_claimed_at)}` : ""}. Kiểm tra tài khoản ngân hàng với nội dung <b>{o.order_code}</b> rồi xác nhận.</span>
              </div>
            )}
            <div className="grid gap-2 mt-4">
              {o.status !== "cancelled" && (PAY_ACTIONS[o.payment_method] || []).filter(([k]) => k !== o.payment_status && !(k === "deposit_paid" && o.payment_status === "paid")).map(([k, t]) => (
                <button key={k} className="btn btn-soft" disabled={!!busy} aria-busy={busy === "pay" + k} onClick={() => save({ payment_status: k }, `${o.order_code}: ${t.toLowerCase()}`, "pay" + k)}><Icon name="check" size={16} /><span>{t}</span></button>
              ))}
              {o.payment_status === "claimed" && <button className="btn btn-ghost" disabled={!!busy} onClick={() => save({ payment_status: "unpaid" }, "Đã đánh dấu chưa nhận được tiền", "payx")}>Chưa thấy tiền về</button>}
              {o.status === "cancelled" && ["paid", "deposit_paid"].includes(o.payment_status) && <button className="btn btn-soft" disabled={!!busy} onClick={() => save({ payment_status: "refunded" }, "Đã ghi nhận hoàn tiền", "payr")}>Đã hoàn tiền cho khách</button>}
            </div>
          </section>

          <section className="tile rounded-2xl p-5">
            <FormField id="admin-note" label="Ghi chú nội bộ" hint="Chỉ tiệm thấy, khách không thấy.">
              <textarea id="admin-note" className="field h-24 py-3 resize-none" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ví dụ: khách dặn gọi trước 15 phút, đã báo thợ làm ít ngọt" />
            </FormField>
            <button className="btn btn-soft w-full mt-3" disabled={!!busy || note === (o.admin_note || "")} aria-busy={busy === "note"} onClick={() => save({ admin_note: note.trim() || null }, "Đã lưu ghi chú", "note")}><span>Lưu ghi chú</span></button>
          </section>
        </aside>
      </div>

      <Modal open={cancel !== null} onClose={() => setCancel(null)} title={`Huỷ đơn ${o.order_code}?`}
        footer={<>
          <button className="btn btn-ghost btn-lg" onClick={() => setCancel(null)}>Không huỷ</button>
          <button className="btn btn-lg bg-[var(--hc-danger)] text-white hover:bg-[#991b1b]" disabled={!!busy || !(cancel || "").trim()} aria-busy={busy === "cancel"}
            onClick={async () => { if (await save({ status: "cancelled", cancel_reason: cancel.trim() }, `Đã huỷ đơn ${o.order_code}`, "cancel")) setCancel(null); }}><span>Huỷ đơn</span></button>
        </>}>
        <FormField id="cancel-reason" label="Lý do huỷ" hint="Khách thấy lý do này khi tra cứu đơn.">
          <textarea id="cancel-reason" className="field h-24 py-3 resize-none" maxLength={300} value={cancel || ""} onChange={(e) => setCancel(e.target.value)} placeholder="Ví dụ: khách đổi ý, hết nguyên liệu, không liên lạc được" />
        </FormField>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {["Khách đổi ý", "Không liên lạc được khách", "Tiệm kín lịch", "Khách đặt trùng đơn"].map((r) => <button key={r} type="button" className="chip" onClick={() => setCancel(r)}>{r}</button>)}
        </div>
        {["paid", "deposit_paid", "claimed"].includes(o.payment_status) && <p className="text-[13px] text-[var(--hc-warning)] mt-3">Khách đã chuyển tiền cho đơn này. Nhớ hoàn tiền rồi bấm "Đã hoàn tiền cho khách".</p>}
      </Modal>

      <Modal open={finish} onClose={() => setFinish(false)} title="Hoàn tất đơn"
        footer={<>
          <button className="btn btn-ghost btn-lg" disabled={!!busy} onClick={async () => { if (await save({ status: "completed" }, `Đơn ${o.order_code}: hoàn tất`, "status")) setFinish(false); }}>Chỉ hoàn tất</button>
          <button className="btn btn-primary btn-lg" disabled={!!busy} aria-busy={busy === "finish"} onClick={async () => { if (await save({ status: "completed", payment_status: "paid" }, `Đơn ${o.order_code}: hoàn tất, đã thu đủ`, "finish")) setFinish(false); }}><span>Hoàn tất, đã thu đủ</span></button>
        </>}>
        <p className="text-[15px]">Đơn này chưa ghi nhận thu đủ tiền. Khách đã trả {o.payment_method === "vietqr_deposit" && o.payment_status === "deposit_paid" ? <>phần còn lại <b className="price">{vnd(o.total - o.deposit_amount)}</b></> : <>đủ <b className="price">{vnd(o.total)}</b></>} khi nhận bánh chưa?</p>
      </Modal>
    </div>
  );
}
