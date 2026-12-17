import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Icon, vnd } from "../shared/ui";
import { Link, go } from "../router";
import { adminRequests, adminOrders, QUOTE_STATUS, fmtDay, fmtTime, slotText, normPhone } from "../shared/orders";
import { QuoteBadge, ReceiveInfo } from "../shared/orderUi";
import { Modal, PageHead, FormField, PriceInput, useToast } from "./ui";

const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
const FILTERS = [["all", "Tất cả"], ...Object.entries(QUOTE_STATUS).map(([k, v]) => [k, v.label])];

/* Xem ảnh to: phím trái phải để chuyển, Esc để đóng */
function Lightbox({ urls, index, onClose, onIndex }) {
  useEffect(() => {
    const k = (e) => {
      if (["Escape", "ArrowRight", "ArrowLeft"].includes(e.key)) e.stopPropagation(); // không để hộp thoại bên dưới đóng theo
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % urls.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + urls.length) % urls.length);
    };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [index, urls.length]);
  return createPortal(
    <div className="fixed inset-0 z-[80] bg-[#0b1c3d]/90 flex items-center justify-center p-4 modal-fade" role="dialog" aria-modal="true" aria-label="Xem ảnh mẫu">
      <button className="absolute inset-0" onClick={onClose} aria-label="Đóng" tabIndex={-1} />
      <img src={urls[index]} alt={`Ảnh mẫu ${index + 1}`} className="relative max-w-full max-h-[86dvh] rounded-2xl object-contain shadow-[0_30px_60px_-20px_rgba(0,0,0,.6)]" />
      <button onClick={onClose} className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/15 text-white grid place-items-center hover:bg-white/25" aria-label="Đóng"><Icon name="x" size={22} /></button>
      {urls.length > 1 && (
        <>
          <button onClick={() => onIndex((index - 1 + urls.length) % urls.length)} className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 text-white grid place-items-center hover:bg-white/25" aria-label="Ảnh trước"><Icon name="left" size={22} /></button>
          <button onClick={() => onIndex((index + 1) % urls.length)} className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 text-white grid place-items-center hover:bg-white/25" aria-label="Ảnh sau"><Icon name="right" size={22} /></button>
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-white/85 text-[14px] tabular-nums">{index + 1} / {urls.length}</div>
        </>
      )}
    </div>,
    document.body
  );
}

function RequestModal({ r, onClose, onSaved }) {
  const toast = useToast();
  const [urls, setUrls] = useState(null);
  const [photoErr, setPhotoErr] = useState("");
  const [zoom, setZoom] = useState(-1);
  const [f, setF] = useState({ quoted_price: r.quoted_price, quote_status: r.quote_status, admin_note: r.admin_note || "" });
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    adminRequests.photoUrls(r.image_paths).then(setUrls).catch((e) => { setUrls([]); setPhotoErr(e.message); });
  }, [r.id]);

  const converted = r.quote_status === "converted";
  const dirty = f.quoted_price !== r.quoted_price || f.quote_status !== r.quote_status || f.admin_note !== (r.admin_note || "");

  const save = async () => {
    setErr("");
    if (f.quote_status === "quoted" && !f.quoted_price) return setErr("Nhập giá báo cho khách trước khi chọn \"Đã báo giá\"");
    setBusy("save");
    try {
      const x = await adminRequests.update(r.id, { quoted_price: f.quoted_price || null, quote_status: f.quote_status, admin_note: f.admin_note.trim() || null });
      onSaved(x); toast(`Đã lưu ${r.request_code}`);
    } catch (e) { setErr(e.message); }
    setBusy("");
  };
  const convert = async () => {
    setErr("");
    if (!f.quoted_price) return setErr("Nhập giá báo trước khi tạo đơn");
    setBusy("convert");
    try {
      if (dirty) await adminRequests.update(r.id, { quoted_price: f.quoted_price, quote_status: f.quote_status === "new" ? "accepted" : f.quote_status, admin_note: f.admin_note.trim() || null });
      const code = await adminRequests.convert(r.id);
      toast(`Đã tạo đơn ${code}`);
      onClose(); go("/admin/don-hang/" + code);
    } catch (e) { setErr(e.message); setBusy(""); }
  };

  const details = [
    ["Kích thước", r.size_text], ["Vị, kem, màu", r.flavor_text], ["Chữ trên bánh", r.cake_message && `“${r.cake_message}”`],
    ["Giá tạm tính trên web", r.estimate ? vnd(r.estimate) : ""], ["Phí giao", r.fulfillment === "delivery" ? vnd(r.shipping_fee || 0) : ""],
  ].filter((x) => x[1]);

  return (
    <Modal open onClose={onClose} wide title={`Yêu cầu ${r.request_code}`}
      footer={converted ? (
        <Link to={"/admin/don-hang/" + r.order_code} onClick={onClose} className="btn btn-primary btn-lg">Xem đơn {r.order_code} <Icon name="right" size={18} /></Link>
      ) : (<>
        <button className="btn btn-ghost btn-lg" onClick={onClose}>Đóng</button>
        <button className="btn btn-soft btn-lg" disabled={!!busy || !dirty} aria-busy={busy === "save"} onClick={save}><span>Lưu</span></button>
        <button className="btn btn-primary btn-lg" disabled={!!busy} aria-busy={busy === "convert"} onClick={convert}><Icon name="receipt" size={18} /><span>Tạo đơn hàng</span></button>
      </>)}>
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center gap-2 text-[13px] text-[var(--hc-muted)]"><QuoteBadge status={r.quote_status} /><span>Gửi lúc {fmtTime(r.created_at)}</span></div>

        <section>
          <h3 className="text-[14px] font-semibold text-[var(--hc-ink)] mb-2">Ảnh mẫu ({r.image_paths?.length || 0})</h3>
          {!r.image_paths?.length ? <p className="text-[14px]">Khách không gửi ảnh, chỉ mô tả bằng chữ.</p>
            : urls === null ? <div className="flex gap-2">{r.image_paths.map((p) => <div key={p} className="skeleton w-24 h-24 rounded-xl" />)}</div>
            : photoErr ? <p className="text-[13px] text-[var(--hc-danger)]">{photoErr}</p>
            : (
              <ul className="flex flex-wrap gap-2">
                {urls.map((u, i) => (
                  <li key={u}><button onClick={() => setZoom(i)} className="block rounded-xl overflow-hidden border border-[var(--hc-line)] hover:border-[var(--hc-primary)] transition-colors" aria-label={`Phóng to ảnh mẫu ${i + 1}`}>
                    <img src={u} alt="" className="w-24 h-24 object-cover" loading="lazy" />
                  </button></li>
                ))}
              </ul>
            )}
        </section>

        <section>
          <h3 className="text-[14px] font-semibold text-[var(--hc-ink)] mb-2">Ý tưởng của khách</h3>
          <p className="text-[14px] text-[var(--hc-ink)] whitespace-pre-line rounded-2xl bg-[var(--hc-primary-soft)] px-4 py-3">{r.description}</p>
          {details.length > 0 && (
            <dl className="grid gap-1.5 text-[14px] mt-3">
              {details.map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-40 shrink-0">{k}</dt><dd className="flex-1 min-w-0 font-medium text-[var(--hc-ink)]">{v}</dd></div>)}
            </dl>
          )}
        </section>

        <section>
          <h3 className="text-[14px] font-semibold text-[var(--hc-ink)] mb-2">Nhận bánh</h3>
          <ReceiveInfo order={r} />
          <div className="flex flex-wrap gap-2 mt-3">
            <a href={"tel:" + r.phone} className="btn btn-soft btn-sm"><Icon name="phone" size={15} />Gọi báo giá</a>
            <a href={"https://zalo.me/" + r.phone} target="_blank" rel="noopener" className="btn btn-soft btn-sm">Nhắn Zalo</a>
          </div>
        </section>

        {!converted && (
          <section className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[var(--hc-line)]">
            <FormField id="q-price" label="Giá báo cho khách" hint="Chưa tính phí giao.">
              <PriceInput id="q-price" value={f.quoted_price} onChange={(v) => { setF((x) => ({ ...x, quoted_price: v, quote_status: x.quote_status === "new" && v ? "quoted" : x.quote_status })); setErr(""); }} />
            </FormField>
            <FormField id="q-status" label="Trạng thái báo giá">
              <select id="q-status" className="field h-12 cursor-pointer" value={f.quote_status} onChange={(e) => { setF((x) => ({ ...x, quote_status: e.target.value })); setErr(""); }}>
                {["new", "quoted", "accepted", "rejected"].map((k) => <option key={k} value={k}>{QUOTE_STATUS[k].label}</option>)}
              </select>
            </FormField>
            <div className="sm:col-span-2">
              <FormField id="q-note" label="Ghi chú nội bộ" optional>
                <textarea id="q-note" className="field h-20 py-3 resize-none" maxLength={1000} value={f.admin_note} onChange={(e) => setF((x) => ({ ...x, admin_note: e.target.value }))} placeholder="Ví dụ: đã gọi khách 14:30, chốt cốt socola, giảm ngọt" />
              </FormField>
            </div>
            <p className="sm:col-span-2 text-[13px] text-[var(--hc-muted)]">"Tạo đơn hàng" dùng giá báo + phí giao, đơn ở trạng thái Đã xác nhận{" "}và khách đặt cọc qua chuyển khoản. Khách tra mã đơn mới để thanh toán.</p>
          </section>
        )}
        {converted && r.admin_note && <p className="text-[14px]"><b className="text-[var(--hc-ink)]">Ghi chú:</b> {r.admin_note}</p>}
        {err && <div role="alert" className="auth-msg rounded-xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 text-[14px] flex gap-2"><Icon name="alert" size={18} className="mt-0.5 shrink-0" />{err}</div>}
      </div>
      {zoom >= 0 && urls?.length > 0 && <Lightbox urls={urls} index={zoom} onIndex={setZoom} onClose={() => setZoom(-1)} />}
    </Modal>
  );
}

export default function RequestsPage() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(null);

  const load = () => { setErr(""); adminRequests.list().then(setItems).catch((e) => setErr(e.message)); };
  useEffect(() => {
    load();
    return adminOrders.subscribe((kind, row) => { if (kind === "request") { toast(`Yêu cầu mới ${row.request_code} của ${row.customer_name}`); load(); } });
  }, []);

  const counts = useMemo(() => { const c = { all: (items || []).length }; (items || []).forEach((r) => { c[r.quote_status] = (c[r.quote_status] || 0) + 1; }); return c; }, [items]);
  const list = useMemo(() => {
    const t = q.trim(); const digits = t.replace(/\D/g, "");
    return (items || []).filter((r) => (status === "all" || r.quote_status === status) &&
      (!t || norm(r.request_code).includes(norm(t)) || norm(r.customer_name).includes(norm(t)) || (digits.length >= 3 && r.phone.includes(digits.length > 9 ? normPhone(digits) : digits))));
  }, [items, q, status]);
  const current = open && items?.find((x) => x.id === open);

  return (
    <div className="grid gap-5">
      <PageHead title="Bánh theo mẫu" sub={items ? `${counts.all} yêu cầu · ${counts.new || 0} chờ báo giá` : "Đang tải…"} />

      <div className="tile rounded-2xl p-3 grid gap-3">
        <label className="relative block">
          <span className="sr-only">Tìm yêu cầu</span>
          <Icon name="search" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--hc-muted)] pointer-events-none" />
          <input className="field h-11 pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo mã YC, số điện thoại hoặc tên khách" />
        </label>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1" role="radiogroup" aria-label="Lọc theo trạng thái">
          {FILTERS.map(([k, t]) => (
            <button key={k} role="radio" aria-checked={status === k} onClick={() => setStatus(k)} className={"chip h-11 shrink-0 " + (status === k ? "chip-on" : "")}>{t}<span className="ml-1.5 tabular-nums text-[12px]">{counts[k] || 0}</span></button>
          ))}
        </div>
      </div>

      {err && <div role="alert" className="rounded-2xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 flex flex-wrap items-center gap-3 text-[14px]"><Icon name="alert" size={18} /><span className="flex-1">{err}</span><button onClick={load} className="btn btn-sm bg-white text-[var(--hc-danger)]">Thử lại</button></div>}

      {!items && !err && <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4" aria-label="Đang tải yêu cầu">{[0, 1, 2].map((i) => <div key={i} className="tile rounded-2xl p-4 grid gap-3"><div className="skeleton h-4 w-32" /><div className="skeleton h-4 w-full" /><div className="skeleton h-4 w-2/3" /></div>)}</div>}

      {items && list.length === 0 && (
        <div className="tile rounded-2xl px-6 py-12 text-center">
          <span className="w-14 h-14 mx-auto rounded-2xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name="image" size={26} /></span>
          <h2 className="text-[17px] font-semibold text-[var(--hc-ink)] mt-4">{q || status !== "all" ? "Không có yêu cầu nào khớp" : "Chưa có yêu cầu bánh theo mẫu"}</h2>
          <p className="text-[14px] mt-1">Khách gửi ở trang "Đặt bánh theo yêu cầu" trên web.</p>
        </div>
      )}

      {items && list.length > 0 && (
        <ul className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((r) => (
            <li key={r.id}>
              <button onClick={() => setOpen(r.id)} className="tile rounded-2xl p-4 w-full text-left grid gap-2 h-full transition-colors hover:border-[#a9c4ee]">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--hc-ink)] tabular-nums">{r.request_code}</div>
                    <div className="text-[13px] truncate">{r.customer_name} · <span className="tabular-nums">{r.phone}</span></div>
                  </div>
                  <QuoteBadge status={r.quote_status} />
                </div>
                <p className="text-[14px] text-[var(--hc-ink)] line-clamp-2">{r.description}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] mt-auto pt-2 border-t border-[var(--hc-line)]">
                  <span className="flex items-center gap-1.5 tabular-nums"><Icon name="calendar" size={14} className="text-[var(--hc-primary)]" />{fmtDay(r.receive_date)} · {slotText(r.receive_slot)}</span>
                  {r.image_paths?.length > 0 && <span className="flex items-center gap-1.5"><Icon name="image" size={14} className="text-[var(--hc-primary)]" />{r.image_paths.length} ảnh</span>}
                  <span className="ml-auto font-semibold text-[var(--hc-ink)] tabular-nums">{r.quoted_price ? vnd(r.quoted_price) : r.estimate ? "~" + vnd(r.estimate) : ""}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {current && <RequestModal key={current.id} r={current} onClose={() => setOpen(null)} onSaved={(x) => setItems((s) => s.map((y) => (y.id === x.id ? { ...y, ...x } : y)))} />}
    </div>
  );
}
