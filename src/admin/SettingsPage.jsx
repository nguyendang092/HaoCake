import React, { useEffect, useMemo, useState } from "react";
import { Icon, vnd } from "../shared/ui";
import { adminSettings, adminOrders, fetchSettings, DEFAULT_SETTINGS, BANKS, bankName, vietqrUrl, vnNow, slotText } from "../shared/orders";
import { PageHead, FormField, PriceInput, useToast } from "./ui";

const KEYS = Object.keys(DEFAULT_SETTINGS);
const pad = (n) => String(n).padStart(2, "0");
const WD = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const noMark = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toUpperCase();

function Card({ title, sub, children, aside }) {
  return (
    <section className="tile rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[16px] font-semibold text-[var(--hc-ink)]">{title}</h2>
          {sub && <p className="text-[13px] text-[var(--hc-muted)] mt-0.5">{sub}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

function NumField({ id, label, hint, value, onChange, min = 0, max = 999, unit }) {
  return (
    <FormField id={id} label={label} hint={hint}>
      <span className="relative block">
        <input id={id} type="number" inputMode="numeric" min={min} max={max} className={"field h-12 tabular-nums " + (unit ? "pr-14" : "")} value={value}
          onChange={(e) => onChange(e.target.value === "" ? "" : Math.max(min, Math.min(max, Math.round(Number(e.target.value)))))} />
        {unit && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-[var(--hc-muted)] pointer-events-none">{unit}</span>}
      </span>
    </FormField>
  );
}

const DelBtn = ({ onClick, label }) => (
  <button type="button" onClick={onClick} className="w-11 h-11 shrink-0 grid place-items-center rounded-xl text-[var(--hc-muted)] hover:bg-[var(--hc-danger-bg)] hover:text-[var(--hc-danger)] transition-colors" aria-label={label}><Icon name="trash" size={17} /></button>
);

/* ---------- Lịch tháng: bấm một ngày để khoá / mở nhận đơn ---------- */
function BlockCalendar({ limit }) {
  const toast = useToast();
  const today = vnNow().slice(0, 10);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [blocked, setBlocked] = useState(null);
  const [counts, setCounts] = useState({});
  const [reason, setReason] = useState("Tiệm nghỉ");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");

  const [y, m] = month.split("-").map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const from = `${month}-01`, to = `${month}-${pad(days)}`;

  const load = () => {
    setErr("");
    Promise.all([adminSettings.blocked(), adminOrders.countsByDay(from, to)])
      .then(([b, c]) => { setBlocked(new Map(b.map((x) => [x.day, x.reason]))); setCounts(c); })
      .catch((e) => setErr(e.message));
  };
  useEffect(load, [month]);

  const shift = (n) => { const d = new Date(Date.UTC(y, m - 1 + n, 1)); setMonth(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`); };
  const toggle = async (day) => {
    setBusy(day);
    const was = blocked.get(day);
    try {
      if (was !== undefined) { await adminSettings.unblock(day); blocked.delete(day); toast(`Mở lại nhận đơn ngày ${day.slice(8)}/${day.slice(5, 7)}`); }
      else { await adminSettings.block(day, reason.trim() || null); blocked.set(day, reason.trim() || null); toast(`Đã khoá ngày ${day.slice(8)}/${day.slice(5, 7)}`); }
      setBlocked(new Map(blocked));
      fetchSettings(true);
    } catch (e) { toast(e.message, "error"); }
    setBusy("");
  };
  const upcoming = blocked ? [...blocked.entries()].filter(([d]) => d >= today).sort() : [];

  return (
    <Card title="Lịch nhận bánh" sub="Bấm vào một ngày để khoá hoặc mở lại. Ngày khoá thì khách không chọn được."
      aside={<label className="flex items-center gap-2 text-[13px]"><span className="text-[var(--hc-muted)] whitespace-nowrap">Lý do khi khoá</span><input className="field h-10 w-[180px]" value={reason} maxLength={60} onChange={(e) => setReason(e.target.value)} /></label>}>
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => shift(-1)} disabled={month <= today.slice(0, 7)} className="w-11 h-11 grid place-items-center rounded-xl hover:bg-[var(--hc-primary-soft)] disabled:opacity-40" aria-label="Tháng trước"><Icon name="left" size={18} /></button>
        <div className="text-[15px] font-semibold text-[var(--hc-ink)]">Tháng {m}/{y}</div>
        <button onClick={() => shift(1)} className="w-11 h-11 grid place-items-center rounded-xl hover:bg-[var(--hc-primary-soft)]" aria-label="Tháng sau"><Icon name="right" size={18} /></button>
      </div>
      {err && <p role="alert" className="text-[14px] text-[var(--hc-danger)] mb-3">{err} <button onClick={load} className="underline font-semibold">Thử lại</button></p>}
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {WD.map((d) => <div key={d} className="text-[12px] font-medium text-[var(--hc-muted)] py-1">{d}</div>)}
        {Array.from({ length: lead }, (_, i) => <div key={"e" + i} />)}
        {Array.from({ length: days }, (_, i) => {
          const day = `${month}-${pad(i + 1)}`;
          const past = day < today;
          const isBlocked = blocked?.has(day);
          const n = counts[day] || 0;
          const full = limit > 0 && n >= limit;
          if (!blocked) return <div key={day} className="skeleton h-16 rounded-xl" />;
          return (
            <button key={day} disabled={past || busy === day} aria-busy={busy === day} aria-pressed={isBlocked} onClick={() => toggle(day)}
              title={isBlocked ? `Đang khoá${blocked.get(day) ? ": " + blocked.get(day) : ""}. Bấm để mở lại.` : "Bấm để khoá ngày này"}
              className={"h-16 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-colors disabled:cursor-default " +
                (past ? "border-transparent text-[var(--hc-muted)] opacity-50" : isBlocked ? "border-[var(--hc-danger)] bg-[var(--hc-danger-bg)] text-[var(--hc-danger)]" : "border-[var(--hc-line)] bg-white hover:border-[var(--hc-primary)]") +
                (day === today ? " ring-2 ring-[var(--hc-primary)] ring-offset-1" : "")}>
              <span className={"text-[15px] font-semibold tabular-nums " + (isBlocked ? "" : "text-[var(--hc-ink)]")}>{i + 1}</span>
              <span className={"text-[11px] tabular-nums " + (isBlocked ? "font-semibold" : full ? "text-[var(--hc-warning)] font-semibold" : n ? "text-[var(--hc-primary)]" : "text-[var(--hc-muted)]")}>
                {isBlocked ? "Nghỉ" : n ? (limit > 0 ? `${n}/${limit}` : `${n} đơn`) : "·"}
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-[var(--hc-muted)] mt-3">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[var(--hc-danger-bg)] border border-[var(--hc-danger)]" />Đã khoá</span>
        <span className="flex items-center gap-1.5"><b className="text-[var(--hc-primary)] tabular-nums">3/{limit || "∞"}</b>Số đơn / giới hạn ngày</span>
        <span className="flex items-center gap-1.5"><b className="text-[var(--hc-warning)] tabular-nums">{limit || 25}/{limit || 25}</b>Đủ giới hạn, web tự ngừng nhận</span>
      </div>
      {upcoming.length > 0 && (
        <div className="mt-4 pt-4 border-t border-[var(--hc-line)]">
          <div className="text-[13px] font-medium text-[var(--hc-ink)] mb-2">Ngày đang khoá sắp tới</div>
          <div className="flex flex-wrap gap-1.5">
            {upcoming.map(([d, r]) => (
              <span key={d} className="chip h-9 pr-1 gap-1">{d.slice(8)}/{d.slice(5, 7)}{r ? ` · ${r}` : ""}
                <button onClick={() => toggle(d)} disabled={busy === d} className="w-7 h-7 grid place-items-center rounded-lg hover:bg-[var(--hc-danger-bg)] hover:text-[var(--hc-danger)]" aria-label={`Mở lại ngày ${d}`}><Icon name="x" size={14} /></button>
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

export default function SettingsPage() {
  const toast = useToast();
  const [s, setS] = useState(null);
  const [orig, setOrig] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [slotFrom, setSlotFrom] = useState("");
  const [slotTo, setSlotTo] = useState("");

  const load = () => {
    setErr("");
    fetchSettings(true).then((x) => { if (x.missing) return setErr("Chưa có bảng cài đặt tiệm. Chạy file supabase/orders.sql trong Supabase SQL Editor rồi bấm Thử lại."); const v = Object.fromEntries(KEYS.map((k) => [k, x[k] ?? DEFAULT_SETTINGS[k]])); setS(v); setOrig(JSON.stringify(v)); }).catch((e) => setErr(e.message));
  };
  useEffect(load, []);
  const set = (k) => (v) => { setS((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const dirty = s && JSON.stringify(s) !== orig;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const qr = useMemo(() => s && vietqrUrl({ bin: s.bank_bin, account: s.bank_account, holder: s.bank_holder }, 100000, "HC TEST"), [s?.bank_bin, s?.bank_account, s?.bank_holder]);

  const addSlot = () => {
    if (!slotFrom || !slotTo || slotTo <= slotFrom) return setErrors((e) => ({ ...e, slots: "Giờ kết thúc phải sau giờ bắt đầu" }));
    const v = `${slotFrom}-${slotTo}`;
    if (s.slots.includes(v)) return setErrors((e) => ({ ...e, slots: "Khung giờ này đã có" }));
    set("slots")([...s.slots, v].sort());
    setSlotFrom(""); setSlotTo("");
  };

  const save = async () => {
    const er = {};
    ["lead_hours", "custom_lead_hours", "booking_days", "daily_limit", "deposit_percent"].forEach((k) => { if (s[k] === "") er[k] = "Nhập một số"; });
    if (s.deposit_percent !== "" && (s.deposit_percent < 10 || s.deposit_percent > 100)) er.deposit_percent = "Từ 10 đến 100%";
    if (s.booking_days !== "" && s.booking_days < 1) er.booking_days = "Ít nhất 1 ngày";
    if (!s.slots.length) er.slots = "Cần ít nhất một khung giờ";
    if (s.zones.some((z) => !z.name.trim())) er.zones = "Khu vực nào cũng cần tên";
    if (s.size_options.some((o) => !o.label.trim())) er.size_options = "Kích thước nào cũng cần tên, ví dụ 16cm";
    if (new Set(s.size_options.map((o) => o.label.trim())).size !== s.size_options.length) er.size_options = "Hai kích thước bị trùng tên";
    if ((s.bank_bin || s.bank_account || s.bank_holder) && !(s.bank_bin && /^\d{6,19}$/.test(s.bank_account) && s.bank_holder.trim()))
      er.bank = "Điền đủ ngân hàng, số tài khoản (chỉ số) và tên chủ tài khoản, hoặc để trống cả ba để chỉ nhận trả khi nhận bánh";
    setErrors(er);
    if (Object.keys(er).length) { toast("Còn chỗ chưa đúng, xem các dòng báo đỏ", "error"); return; }
    // Khu vực mới: tạo mã từ tên, không trùng
    const used = new Set();
    const zones = s.zones.map((z) => {
      let id = z.id || slug(z.name) || "khu-vuc";
      while (used.has(id)) id += "-2";
      used.add(id);
      return { id, name: z.name.trim(), fee: Number(z.fee) || 0 };
    });
    const patch = {
      ...s, zones,
      size_options: s.size_options.map((o) => ({ label: o.label.trim(), people: o.people.trim(), extra: Number(o.extra) || 0 })),
      bank_name: bankName(s.bank_bin), bank_holder: noMark(s.bank_holder.trim()), bank_account: s.bank_account.trim(),
      plain_candle_price: Number(s.plain_candle_price) || 0, number_candle_price: Number(s.number_candle_price) || 0, cutlery_price: Number(s.cutlery_price) || 0,
    };
    setBusy(true);
    try {
      const x = await adminSettings.save(patch);
      const v = Object.fromEntries(KEYS.map((k) => [k, x[k] ?? DEFAULT_SETTINGS[k]]));
      setS(v); setOrig(JSON.stringify(v));
      toast("Đã lưu cài đặt, web áp dụng ngay");
    } catch (e) { toast(e.message, "error"); }
    setBusy(false);
  };

  if (err) return <div className="grid gap-5"><PageHead title="Cài đặt" /><div role="alert" className="rounded-2xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 flex items-center gap-3 text-[14px]"><Icon name="alert" size={18} /><span className="flex-1">{err}</span><button onClick={load} className="btn btn-sm bg-white text-[var(--hc-danger)]">Thử lại</button></div></div>;
  if (!s) return <div className="grid gap-5" aria-label="Đang tải cài đặt"><PageHead title="Cài đặt" sub="Đang tải…" />{[0, 1, 2].map((i) => <div key={i} className="tile rounded-2xl p-5 grid gap-3"><div className="skeleton h-5 w-40" /><div className="skeleton h-12 rounded-xl" /></div>)}</div>;

  const Err = ({ k }) => errors[k] ? <p className="text-[13px] text-[var(--hc-danger)] mt-2 auth-msg">{errors[k]}</p> : null;

  return (
    <div className="grid gap-5 pb-24">
      <PageHead title="Cài đặt" sub="Lịch nhận bánh, phí giao, kích thước, tài khoản nhận tiền" />

      <BlockCalendar limit={Number(s.daily_limit) || 0} />

      <Card title="Quy tắc đặt bánh">
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <NumField id="lead" label="Bánh có sẵn: đặt trước" unit="giờ" max={240} value={s.lead_hours} onChange={set("lead_hours")} hint="Khung giờ gần hơn sẽ bị khoá" />
          <NumField id="clead" label="Bánh theo mẫu: đặt trước" unit="giờ" max={720} value={s.custom_lead_hours} onChange={set("custom_lead_hours")} hint="48 giờ = 2 ngày" />
          <NumField id="days" label="Cho đặt trước tối đa" unit="ngày" min={1} max={90} value={s.booking_days} onChange={set("booking_days")} />
          <NumField id="limit" label="Số đơn tối đa mỗi ngày" unit="đơn" max={999} value={s.daily_limit} onChange={set("daily_limit")} hint="0 = không giới hạn" />
        </div>
        {["lead_hours", "custom_lead_hours", "booking_days", "daily_limit"].map((k) => <Err key={k} k={k} />)}
      </Card>

      <Card title="Khung giờ nhận bánh" sub="Khách chọn một khung khi đặt.">
        <div className="flex flex-wrap gap-2">
          {s.slots.map((v) => (
            <span key={v} className="chip h-11 pr-1 gap-1 tabular-nums">{slotText(v)}
              <button onClick={() => set("slots")(s.slots.filter((x) => x !== v))} className="w-8 h-8 grid place-items-center rounded-lg hover:bg-[var(--hc-danger-bg)] hover:text-[var(--hc-danger)]" aria-label={"Xoá khung " + slotText(v)}><Icon name="x" size={14} /></button>
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-2 mt-4">
          <label className="grid gap-1 text-[13px]"><span className="text-[var(--hc-muted)]">Từ</span><input type="time" className="field h-11 w-[130px]" value={slotFrom} onChange={(e) => setSlotFrom(e.target.value)} /></label>
          <label className="grid gap-1 text-[13px]"><span className="text-[var(--hc-muted)]">Đến</span><input type="time" className="field h-11 w-[130px]" value={slotTo} onChange={(e) => setSlotTo(e.target.value)} /></label>
          <button className="btn btn-soft h-11" onClick={addSlot}><Icon name="plus" size={16} />Thêm khung giờ</button>
        </div>
        <Err k="slots" />
      </Card>

      <Card title="Khu vực giao bánh" sub="Khách chọn khu vực, phí giao tự cộng vào đơn."
        aside={<button className="btn btn-soft btn-sm" onClick={() => set("zones")([...s.zones, { id: "", name: "", fee: 0 }])}><Icon name="plus" size={15} />Thêm khu vực</button>}>
        <div className="grid gap-2">
          {s.zones.map((z, i) => (
            <div key={i} className="flex items-center gap-2">
              <label className="flex-1 min-w-0"><span className="sr-only">Tên khu vực {i + 1}</span>
                <input className={"field h-11 " + (errors.zones && !z.name.trim() ? "border-[var(--hc-danger)]" : "")} value={z.name} maxLength={60} placeholder="Ví dụ: Xã Bình Sơn" onChange={(e) => set("zones")(s.zones.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
              </label>
              <span className="w-[150px] shrink-0"><PriceInput id={"zone-fee-" + i} value={z.fee} onChange={(v) => set("zones")(s.zones.map((x, j) => (j === i ? { ...x, fee: v || 0 } : x)))} /></span>
              <DelBtn label={"Xoá " + (z.name || "khu vực")} onClick={() => set("zones")(s.zones.filter((_, j) => j !== i))} />
            </div>
          ))}
          {!s.zones.length && <p className="text-[14px]">Chưa có khu vực nào: khách chỉ chọn được nhận tại tiệm.</p>}
        </div>
        <Err k="zones" />
      </Card>

      <Card title="Kích thước bánh kem" sub="Giá cộng thêm so với giá gốc của bánh (cỡ nhỏ nhất thường là 0đ)."
        aside={<button className="btn btn-soft btn-sm" onClick={() => set("size_options")([...s.size_options, { label: "", people: "", extra: 0 }])}><Icon name="plus" size={15} />Thêm cỡ</button>}>
        <div className="grid gap-2">
          {s.size_options.map((o, i) => (
            <div key={i} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <label className="w-[110px]"><span className="sr-only">Tên cỡ {i + 1}</span><input className="field h-11" value={o.label} maxLength={12} placeholder="16cm" onChange={(e) => set("size_options")(s.size_options.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} /></label>
              <label className="flex-1 min-w-[140px]"><span className="sr-only">Số người ăn</span><input className="field h-11" value={o.people} maxLength={30} placeholder="6–8 người" onChange={(e) => set("size_options")(s.size_options.map((x, j) => (j === i ? { ...x, people: e.target.value } : x)))} /></label>
              <span className="w-[150px] shrink-0"><PriceInput id={"size-extra-" + i} value={o.extra} onChange={(v) => set("size_options")(s.size_options.map((x, j) => (j === i ? { ...x, extra: v || 0 } : x)))} /></span>
              <DelBtn label={"Xoá cỡ " + (o.label || "")} onClick={() => set("size_options")(s.size_options.filter((_, j) => j !== i))} />
            </div>
          ))}
        </div>
        <Err k="size_options" />
        <p className="text-[13px] text-[var(--hc-muted)] mt-3">Đổi tên một cỡ thì giỏ hàng cũ của khách có cỡ đó sẽ được nhắc chọn lại khi thanh toán.</p>
      </Card>

      <Card title="Tài khoản nhận chuyển khoản" sub="Dùng để tạo mã VietQR đúng số tiền và mã đơn. Để trống thì khách chỉ chọn được trả khi nhận bánh.">
        <div className="grid lg:grid-cols-[1fr_220px] gap-5">
          <div className="grid sm:grid-cols-2 gap-4 content-start">
            <FormField id="bank" label="Ngân hàng">
              <select id="bank" className="field h-12 cursor-pointer" value={s.bank_bin} onChange={(e) => { set("bank_bin")(e.target.value); setErrors((x) => ({ ...x, bank: undefined })); }}>
                <option value="">Chưa chọn</option>
                {BANKS.map(([bin, n]) => <option key={bin} value={bin}>{n}</option>)}
              </select>
            </FormField>
            <FormField id="acc" label="Số tài khoản">
              <input id="acc" inputMode="numeric" className="field h-12 tabular-nums" value={s.bank_account} maxLength={19} onChange={(e) => { set("bank_account")(e.target.value.replace(/\D/g, "")); setErrors((x) => ({ ...x, bank: undefined })); }} />
            </FormField>
            <div className="sm:col-span-2">
              <FormField id="holder" label="Tên chủ tài khoản" hint="Viết hoa không dấu, đúng như trên thẻ. Tự bỏ dấu khi lưu.">
                <input id="holder" className="field h-12 uppercase" value={s.bank_holder} maxLength={50} onChange={(e) => { set("bank_holder")(e.target.value); setErrors((x) => ({ ...x, bank: undefined })); }} placeholder="NGUYEN THI HAO" />
              </FormField>
            </div>
            <NumField id="deposit" label="Tiền cọc" unit="%" min={10} max={100} value={s.deposit_percent} onChange={set("deposit_percent")} hint="Làm tròn lên 1.000đ" />
            <div className="sm:col-span-2"><Err k="bank" /><Err k="deposit_percent" /></div>
          </div>
          <div className="text-center">
            <div className="text-[13px] font-medium text-[var(--hc-ink)] mb-2">Xem thử mã QR (100.000đ)</div>
            {qr ? <img src={qr} alt="Mã VietQR xem thử" className="w-[200px] mx-auto rounded-2xl border border-[var(--hc-line)] bg-white" />
              : <div className="w-[200px] h-[200px] mx-auto rounded-2xl border-2 border-dashed border-[var(--hc-line)] grid place-items-center text-[13px] px-4">Chọn ngân hàng và nhập số tài khoản để xem mã</div>}
            {qr && <p className="text-[12px] text-[var(--hc-muted)] mt-2">Quét thử bằng app ngân hàng để chắc đúng tên chủ tài khoản.</p>}
          </div>
        </div>
      </Card>

      <Card title="Nến và bộ dao dĩa" sub="Giá khách trả thêm khi chọn ở bước thanh toán. 0đ = tặng kèm.">
        <div className="grid sm:grid-cols-3 gap-4">
          <FormField id="pc" label="Nến thường (mỗi cây)"><PriceInput id="pc" value={s.plain_candle_price} onChange={(v) => set("plain_candle_price")(v || 0)} /></FormField>
          <FormField id="nc" label="Nến số (mỗi chữ số)"><PriceInput id="nc" value={s.number_candle_price} onChange={(v) => set("number_candle_price")(v || 0)} /></FormField>
          <FormField id="cc" label="Bộ dao, dĩa, thìa (mỗi bộ)"><PriceInput id="cc" value={s.cutlery_price} onChange={(v) => set("cutlery_price")(v || 0)} /></FormField>
        </div>
        <p className="text-[13px] text-[var(--hc-muted)] mt-3">Hiện tại: nến thường {s.plain_candle_price ? vnd(s.plain_candle_price) : "miễn phí"}, nến số {s.number_candle_price ? vnd(s.number_candle_price) : "miễn phí"}, dao dĩa {s.cutlery_price ? vnd(s.cutlery_price) : "miễn phí"}.</p>
      </Card>

      {/* Thanh lưu dính đáy khi có thay đổi */}
      <div className={"fixed bottom-0 right-0 left-0 md:left-60 z-30 transition-transform duration-300 " + (dirty ? "translate-y-0" : "translate-y-full invisible")} aria-hidden={!dirty}>
        <div className="m-3 sm:m-4 rounded-2xl bg-[#0e2a5e] text-white px-4 py-3 flex flex-wrap items-center gap-3 shadow-[0_20px_40px_-20px_rgba(14,42,94,.8)] safe-b-modal">
          <span className="flex-1 text-[14px]">Bạn có thay đổi chưa lưu</span>
          <button className="btn btn-sm text-white hover:bg-white/10" onClick={load} disabled={busy} tabIndex={dirty ? 0 : -1}>Bỏ thay đổi</button>
          <button className="btn btn-sm bg-white text-[var(--hc-primary)] hover:bg-[#eaf2ff]" onClick={save} disabled={busy} aria-busy={busy} tabIndex={dirty ? 0 : -1}><span>Lưu cài đặt</span></button>
        </div>
      </div>
    </div>
  );
}
