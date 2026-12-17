import React, { useEffect, useState } from "react";
import { Icon, Img, Loader, vnd } from "../shared/ui";
import { IMG, SHOP } from "../shared/data";
import { Link, go } from "../router";
import { useAccount } from "../shared/account";
import { useSettings, getCalendar, uploadRequestPhoto, submitRequest, normPhone, lastDelivery, MAX_PHOTO_MB, fmtDay, slotText } from "../shared/orders";
import { ChoiceCard, DateSlotPicker } from "../shared/orderUi";

const BASES = ["Vani", "Socola", "Red velvet", "Matcha", "Bông lan cam"];
const CREAMS = ["Kem tươi", "Kem bơ", "Kem phô mai"];
const SHAPES = ["Tròn", "Vuông", "Trái tim"];
const SIZES = [
  { v: "12cm", note: "2–4 người", price: 250000 },
  { v: "16cm", note: "6–8 người", price: 350000 },
  { v: "20cm", note: "10–12 người", price: 450000 },
  { v: "2 tầng", note: "20–25 người", price: 850000 },
];
const COLORS = [
  ["Trắng", "#ffffff"], ["Hồng pastel", "#f9c9d9"], ["Xanh pastel", "#bcd8fb"],
  ["Vàng nhạt", "#fbe7a1"], ["Socola", "#7b4a2e"], ["Tím lavender", "#d9c8f2"],
];
const STYLES = [
  { v: "Tối giản", add: 0 }, { v: "Hoa kem", add: 50000 }, { v: "Drip sốt chảy", add: 60000 },
  { v: "Vẽ tay", add: 80000 }, { v: "Tạo hình 3D", add: 250000 },
];
const MAX_TEXT = 40;
const MAX_PHOTOS = 5;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ---------- Khối dựng của form ---------- */
function Section({ n, title, children }) {
  return (
    <section className="glass rounded-3xl p-5 sm:p-6">
      <h2 className="flex items-center gap-3 text-[17px] font-bold text-[var(--hc-ink)] mb-5">
        <span className="w-8 h-8 rounded-full bg-[var(--hc-primary)] text-white grid place-items-center text-[14px]">{n}</span>
        {title}
      </h2>
      <div className="grid gap-5">{children}</div>
    </section>
  );
}

function Field({ label, hint, error, children, htmlFor }) {
  return (
    <div className="grid gap-2">
      <label htmlFor={htmlFor} className="text-[14px] font-semibold text-[var(--hc-ink)]">{label}</label>
      {children}
      {error ? <p className="text-[13px] text-[var(--hc-danger)]">{error}</p> : hint ? <p className="text-[13px]">{hint}</p> : null}
    </div>
  );
}

function Pills({ options, value, onChange, label, render }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const v = typeof o === "string" ? o : o.v;
        const on = value === v;
        return (
          <button key={v} type="button" role="radio" aria-checked={on} onClick={() => onChange(v)}
            className={"min-h-[40px] px-4 py-1.5 rounded-xl border text-[14px] text-left " + (on ? "border-[var(--hc-primary)] bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] font-semibold" : "border-[var(--hc-line)] bg-white text-[var(--hc-ink)] hover:border-[#a9c4ee]")}>
            {render ? render(o, on) : v}
          </button>
        );
      })}
    </div>
  );
}

function PhotoDrop({ files, setFiles }) {
  const [warn, setWarn] = useState("");
  const add = (list) => {
    const all = [...list];
    const ok = all.filter((f) => /^image\/(jpeg|png|webp|heic|heif)$/i.test(f.type) && f.size <= 15 * 1024 * 1024);
    const room = MAX_PHOTOS - files.length;
    const take = ok.slice(0, room);
    setWarn(all.length > ok.length ? "Chỉ nhận ảnh JPG, PNG, WebP dưới 15MB" : ok.length > room ? `Tối đa ${MAX_PHOTOS} ảnh` : "");
    setFiles((cur) => [...cur, ...take.map((f) => ({ file: f, name: f.name, url: URL.createObjectURL(f) }))]);
  };
  return (
    <div className="grid gap-3">
      {files.length < MAX_PHOTOS && (
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }}
          className="flex flex-col items-center justify-center text-center gap-1.5 py-7 px-4 rounded-2xl border-2 border-dashed border-[#b9cff0] bg-white/70 cursor-pointer transition-colors hover:border-[var(--hc-primary)] hover:bg-white"
        >
          <span className="w-11 h-11 rounded-xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name="upload" size={22} /></span>
          <span className="text-[14px] font-semibold text-[var(--hc-ink)]">Kéo thả hoặc bấm để chọn ảnh</span>
          <span className="text-[13px]">Tối đa {MAX_PHOTOS} ảnh JPG, PNG, WebP · ảnh tự thu nhỏ dưới {MAX_PHOTO_MB}MB</span>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </label>
      )}
      {warn && <p className="text-[13px] text-[var(--hc-danger)] auth-msg">{warn}</p>}
      {files.length > 0 && (
        <ul className="flex gap-3 flex-wrap">
          {files.map((f, i) => (
            <li key={f.url} className="relative">
              <img src={f.url} alt={f.name} className="w-24 h-24 rounded-xl object-cover border border-[var(--hc-line)]" />
              <button type="button" onClick={() => { URL.revokeObjectURL(f.url); setFiles((cur) => cur.filter((_, j) => j !== i)); }} className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white border border-[var(--hc-line)] grid place-items-center text-[var(--hc-ink)] shadow-[0_6px_16px_-10px_rgba(21,91,196,.55)] hover:text-[var(--hc-danger)]" aria-label={"Xoá ảnh " + f.name}>
                <Icon name="x" size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function CustomOrderPage() {
  const st = useSettings();
  const me = useAccount();
  const last = lastDelivery();
  const [f, setF] = useState({
    base: "Vani", cream: "Kem tươi", shape: "Tròn", size: "16cm", color: "Hồng pastel", style: "Hoa kem",
    text: "", method: last.fulfillment || "pickup", zone: last.zone || "", date: "", slot: "", address: last.address || "",
    name: last.name || "", phone: last.phone || "", email: "", note: "",
  });
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);
  const [busy, setBusy] = useState("");
  const [formErr, setFormErr] = useState("");
  const [cal, setCal] = useState(null);
  const set = (k) => (v) => { setF((s) => ({ ...s, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e)); setFormErr(""); };
  const loadCal = () => getCalendar().then(setCal).catch((e) => setFormErr(e.message));
  useEffect(() => { loadCal(); }, []);
  useEffect(() => {
    if (me.user) setF((x) => ({ ...x, name: x.name || me.user.name || "", phone: x.phone || me.user.phone || "", email: x.email || me.user.email || "" }));
  }, [me.user?.id]);

  const sizePrice = SIZES.find((s) => s.v === f.size).price;
  const stylePrice = STYLES.find((s) => s.v === f.style).add;
  const shapePrice = f.shape === "Tròn" ? 0 : 30000;
  const zone = f.method === "delivery" ? st.zones.find((z) => z.id === f.zone) : null;
  const ship = zone ? Number(zone.fee) || 0 : 0;
  const total = sizePrice + stylePrice + shapePrice + ship;

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = "Nhập tên người đặt";
    if (!/^0\d{9}$/.test(normPhone(f.phone))) er.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    if (f.email.trim() && !EMAIL.test(f.email.trim())) er.email = "Email chưa đúng dạng ten@email.com";
    if (f.note.trim().length < 10) er.note = "Kể ý tưởng của bạn ít nhất 10 ký tự: chủ đề, nhân vật, màu, dịp tặng…";
    if (f.method === "delivery" && !f.zone) er.zone = "Chọn khu vực giao";
    if (f.method === "delivery" && f.address.trim().length < 8) er.address = "Nhập địa chỉ cụ thể: số nhà, đường, ấp/khu phố";
    if (!f.date || !f.slot) er.when = !f.date ? "Chọn ngày nhận bánh" : "Chọn khung giờ nhận bánh";
    setErrors(er); setFormErr("");
    const first = Object.keys(er)[0];
    if (first) {
      const el = document.getElementById(first === "when" ? (f.date ? "cpick-slot" : "cpick-day") : "f-" + first);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => (el?.querySelector?.("button:not(:disabled)") || el)?.focus({ preventScroll: true }), 300);
      return;
    }
    try {
      const paths = [];
      for (let i = 0; i < files.length; i++) {
        setBusy(`Đang tải ảnh mẫu ${i + 1}/${files.length}`);
        paths.push(await uploadRequestPhoto(files[i].file));
      }
      setBusy("Đang gửi yêu cầu");
      const r = await submitRequest({
        customer_name: f.name.trim(), phone: normPhone(f.phone), email: f.email.trim() || null,
        description: f.note.trim(), size_text: `${f.size}, ${f.shape.toLowerCase()}`,
        flavor_text: `${f.base}, ${f.cream.toLowerCase()}, màu ${f.color.toLowerCase()}, ${f.style.toLowerCase()}`,
        details: { base: f.base, cream: f.cream, shape: f.shape, size: f.size, color: f.color, style: f.style },
        estimate: total, image_paths: paths, receive_date: f.date, receive_slot: f.slot,
        fulfillment: f.method, zone_id: f.method === "delivery" ? f.zone : null, address: f.method === "delivery" ? f.address.trim() : null,
        cake_message: f.text.trim() || null,
      });
      setSent(r.request_code);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (x) {
      setFormErr(x.message);
      if (/ngày|giờ|nghỉ/i.test(x.message)) loadCal();
    }
    setBusy("");
  };

  if (sent)
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-12">
        <div className="glass rounded-3xl p-8 sm:p-10 text-center">
          <span className="mx-auto w-20 h-20 rounded-full bg-[var(--hc-primary)] text-white grid place-items-center shadow-[0_12px_24px_-10px_rgba(21,91,196,.9)]">
            <Icon name="check" size={40} strokeWidth={2.6} />
          </span>
          <h1 className="text-[26px] font-bold text-[var(--hc-ink)] mt-6">Đã gửi yêu cầu đặt bánh!</h1>
          <p className="text-[15px] mt-2">
            Mã yêu cầu <b className="text-[var(--hc-ink)] tabular-nums">{sent}</b>. Hảo Cake sẽ gọi tới số <b className="text-[var(--hc-ink)] tabular-nums">{normPhone(f.phone)}</b> trong 30 phút để xác nhận mẫu và báo giá chính xác.
          </p>
          <div className="tile rounded-2xl p-4 mt-6 text-left text-[14px] grid gap-1.5">
            <div className="flex justify-between gap-4"><span>Bánh</span><b className="text-[var(--hc-ink)] text-right">{f.base}, {f.cream.toLowerCase()}, {f.size}</b></div>
            <div className="flex justify-between gap-4"><span>Nhận bánh</span><b className="text-[var(--hc-ink)] text-right">{fmtDay(f.date)} · {slotText(f.slot)}</b></div>
            <div className="flex justify-between gap-4"><span>Tạm tính</span><b className="price">{vnd(total)}</b></div>
          </div>
          <div className="flex gap-2 justify-center mt-7 flex-wrap">
            <Link to={"/don-hang/" + sent} className="btn btn-primary btn-lg">Theo dõi yêu cầu</Link>
            <a href={"tel:" + SHOP.tel} className="btn btn-outline btn-lg"><Icon name="phone" size={18} />Gọi {SHOP.phone}</a>
          </div>
        </div>
      </div>
    );

  return (
    <div className="wrap pt-6">
      <nav className="flex items-center gap-1 text-[14px] text-[var(--hc-muted)] mb-4" aria-label="Đường dẫn">
        <Link to="/" className="py-1.5 hover:text-[var(--hc-primary)]">Trang chủ</Link>
        <Icon name="chevRight" size={14} />
        <span className="text-[var(--hc-ink)] font-medium">Đặt bánh theo yêu cầu</span>
      </nav>

      <header className="glass rounded-3xl p-5 sm:p-8 grid md:grid-cols-[1.3fr_1fr] gap-6 items-center mb-6">
        <div>
          <h1 className="text-[28px] sm:text-[34px] font-bold text-[var(--hc-ink)] leading-tight">Đặt bánh theo yêu cầu</h1>
          <p className="text-[15px] mt-2 max-w-lg">Chọn cốt, kem, màu và kiểu trang trí, gửi kèm ảnh mẫu nếu có. Thợ bánh của Hảo Cake sẽ gọi lại tư vấn và báo giá trong 30 phút.</p>
          <ol className="grid sm:grid-cols-3 gap-3 mt-5 text-[13px]">
            {[["Gửi yêu cầu", "Điền form bên dưới"], ["Xác nhận", "Tiệm gọi lại trong 30 phút"], ["Nhận bánh", "Tại tiệm hoặc giao tận nơi"]].map(([t, d], i) => (
              <li key={t} className="flex items-start gap-2.5">
                <span className="w-7 h-7 shrink-0 rounded-full bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center text-[13px] font-bold">{i + 1}</span>
                <span><b className="block text-[14px] text-[var(--hc-ink)]">{t}</b>{d}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[IMG.dripOreo, IMG.weddingNaked, IMG.dripGold].map((src, i) => (
            <Img key={i} src={src} alt="" className={"w-full rounded-2xl " + (i === 1 ? "aspect-[3/4] -mt-3" : "aspect-[3/4] mt-3")} />
          ))}
        </div>
      </header>

      <form onSubmit={submit} noValidate className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[1fr_360px] 2xl:grid-cols-[1fr_420px] gap-6 items-start">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 min-w-0">
          <Section n={1} title="Kiểu bánh">
            <Field label="Cốt bánh"><Pills label="Cốt bánh" options={BASES} value={f.base} onChange={set("base")} /></Field>
            <Field label="Lớp kem"><Pills label="Lớp kem" options={CREAMS} value={f.cream} onChange={set("cream")} /></Field>
            <Field label="Hình dáng" hint="Vuông và trái tim thêm 30.000đ"><Pills label="Hình dáng" options={SHAPES} value={f.shape} onChange={set("shape")} /></Field>
            <Field label="Kích thước">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup" aria-label="Kích thước">
                {SIZES.map((s) => {
                  const on = f.size === s.v;
                  return (
                    <button key={s.v} type="button" role="radio" aria-checked={on} onClick={() => set("size")(s.v)}
                      className={"rounded-xl border p-3 text-left " + (on ? "border-[var(--hc-primary)] bg-[var(--hc-primary-soft)]" : "border-[var(--hc-line)] bg-white hover:border-[#a9c4ee]")}>
                      <div className={"text-[15px] font-semibold " + (on ? "text-[var(--hc-primary)]" : "text-[var(--hc-ink)]")}>{s.v}</div>
                      <div className="text-[12px]">{s.note}</div>
                      <div className="text-[13px] font-semibold text-[var(--hc-ink)] mt-1 tabular-nums">từ {vnd(s.price)}</div>
                    </button>
                  );
                })}
              </div>
            </Field>
          </Section>

          <Section n={2} title="Trang trí">
            <Field label="Màu chủ đạo">
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Màu chủ đạo">
                {COLORS.map(([name, hex]) => {
                  const on = f.color === name;
                  return (
                    <button key={name} type="button" role="radio" aria-checked={on} onClick={() => set("color")(name)}
                      className={"flex items-center gap-2 h-10 pl-1.5 pr-3.5 rounded-full border text-[14px] " + (on ? "border-[var(--hc-primary)] bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] font-semibold" : "border-[var(--hc-line)] bg-white text-[var(--hc-ink)]")}>
                      <span className="w-7 h-7 rounded-full border border-black/10 grid place-items-center" style={{ background: hex }}>
                        {on && <Icon name="check" size={14} strokeWidth={3} className={hex === "#7b4a2e" ? "text-white" : "text-[var(--hc-ink)]"} />}
                      </span>
                      {name}
                    </button>
                  );
                })}
              </div>
            </Field>
            <Field label="Phong cách trang trí">
              <Pills label="Phong cách" options={STYLES} value={f.style} onChange={set("style")}
                render={(o) => <>{o.v}{o.add > 0 && <span className="ml-1.5 text-[12px] font-normal text-[var(--hc-text)]">+{vnd(o.add)}</span>}</>} />
            </Field>
            <Field label="Chữ trên bánh" htmlFor="f-text" hint={`${f.text.length}/${MAX_TEXT} ký tự · ghi chữ miễn phí`}>
              <input id="f-text" className="field" maxLength={MAX_TEXT} value={f.text} onChange={(e) => set("text")(e.target.value)} placeholder="Ví dụ: Happy Birthday Mẹ yêu" />
            </Field>
            <Field label="Mô tả ý tưởng của bạn" htmlFor="f-note" error={errors.note} hint={`${f.note.length}/2000 · chủ đề, nhân vật, màu, dịp tặng, khẩu vị (ít ngọt, không hạt…)`}>
              <textarea id="f-note" aria-invalid={!!errors.note} maxLength={2000} className={"field h-32 py-3 resize-none " + (errors.note ? "border-[var(--hc-danger)]" : "")} value={f.note} onChange={(e) => set("note")(e.target.value)} placeholder="Ví dụ: bánh sinh nhật 5 tuổi cho bé gái, chủ đề công chúa Elsa, tông xanh trắng, ít ngọt, cắm nến số 5." />
            </Field>
            <Field label="Ảnh mẫu (không bắt buộc)">
              <PhotoDrop files={files} setFiles={setFiles} />
            </Field>
          </Section>

          <Section n={3} title="Nhận bánh">
            <Field label="Hình thức nhận">
              <div className="grid sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Hình thức nhận">
                {[["pickup", "Nhận tại tiệm", "Miễn phí · " + SHOP.address, "home"], ["delivery", "Giao tận nơi", "Phí giao tính theo khu vực", "truck"]].map(([v, t, d, ic]) => {
                  const on = f.method === v;
                  return (
                    <button key={v} type="button" role="radio" aria-checked={on} onClick={() => set("method")(v)}
                      className={"flex items-start gap-3 rounded-2xl border p-3.5 text-left " + (on ? "border-[var(--hc-primary)] bg-[var(--hc-primary-soft)]" : "border-[var(--hc-line)] bg-white hover:border-[#a9c4ee]")}>
                      <Icon name={ic} size={20} className={on ? "text-[var(--hc-primary)] mt-0.5" : "text-[var(--hc-muted)] mt-0.5"} />
                      <span><b className={"block text-[14px] " + (on ? "text-[var(--hc-primary)]" : "text-[var(--hc-ink)]")}>{t}</b><span className="text-[13px]">{d}</span></span>
                    </button>
                  );
                })}
              </div>
            </Field>
            {f.method === "delivery" && (
              <Field label="Khu vực giao" error={errors.zone}>
                <div id="f-zone" tabIndex={-1} role="radiogroup" aria-label="Khu vực giao" className="grid sm:grid-cols-2 gap-2 outline-none">
                  {st.zones.map((z) => <ChoiceCard key={z.id} on={f.zone === z.id} onClick={() => set("zone")(z.id)} title={z.name} aside={z.fee ? vnd(z.fee) : "Miễn phí"} />)}
                </div>
              </Field>
            )}
            {f.method === "delivery" && (
              <Field label="Địa chỉ giao bánh" htmlFor="f-address" error={errors.address}>
                <input id="f-address" aria-invalid={!!errors.address} className={"field " + (errors.address ? "border-[var(--hc-danger)]" : "")} value={f.address} onChange={(e) => set("address")(e.target.value)} placeholder="Số nhà, đường, xã/phường, huyện" autoComplete="street-address" />
              </Field>
            )}
            {cal ? (
              <DateSlotPicker idPrefix="cpick" settings={st} cal={cal} lead={st.custom_lead_hours} day={f.date} slot={f.slot} error={errors.when}
                onDay={(d) => { setF((x) => ({ ...x, date: d, slot: "" })); setErrors((e) => ({ ...e, when: undefined })); }}
                onSlot={(v) => { setF((x) => ({ ...x, slot: v })); setErrors((e) => ({ ...e, when: undefined })); }} />
            ) : (
              <div className="flex gap-2" aria-label="Đang tải lịch">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton w-[76px] h-[78px] rounded-2xl shrink-0" />)}</div>
            )}
            <p className="text-[13px] text-[var(--hc-muted)] -mt-2">Bánh theo mẫu cần đặt trước ít nhất {st.custom_lead_hours} giờ để thợ chuẩn bị.</p>
          </Section>

          <Section n={4} title="Thông tin liên hệ">
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Họ và tên" htmlFor="f-name" error={errors.name}>
                <input id="f-name" aria-invalid={!!errors.name} className={"field " + (errors.name ? "border-[var(--hc-danger)]" : "")} value={f.name} onChange={(e) => set("name")(e.target.value)} placeholder="Nguyễn Văn An" autoComplete="name" />
              </Field>
              <Field label="Số điện thoại" htmlFor="f-phone" error={errors.phone}>
                <input id="f-phone" type="tel" inputMode="tel" aria-invalid={!!errors.phone} className={"field " + (errors.phone ? "border-[var(--hc-danger)]" : "")} value={f.phone} onChange={(e) => set("phone")(e.target.value)} placeholder="0912 345 678" autoComplete="tel" />
              </Field>
            </div>
            <Field label="Email (không bắt buộc)" htmlFor="f-email" error={errors.email}>
              <input id="f-email" type="email" aria-invalid={!!errors.email} className={"field " + (errors.email ? "border-[var(--hc-danger)]" : "")} value={f.email} onChange={(e) => set("email")(e.target.value)} placeholder="ten@email.com" autoComplete="email" />
            </Field>
          </Section>
        </div>

        <aside className="glass rounded-3xl p-5 lg:sticky lg:top-24">
          <h2 className="text-[16px] font-semibold text-[var(--hc-ink)] mb-4">Tóm tắt yêu cầu</h2>
          <dl className="grid gap-2.5 text-[14px]">
            {[
              ["Cốt & kem", `${f.base}, ${f.cream.toLowerCase()}`],
              ["Kích thước", `${f.size}, ${f.shape.toLowerCase()}`],
              ["Màu", f.color],
              ["Trang trí", f.style],
              ["Chữ trên bánh", f.text || "Không ghi chữ"],
              ["Ảnh mẫu", files.length ? files.length + " ảnh" : "Không có"],
              ["Nhận bánh", (f.method === "pickup" ? "Tại tiệm" : "Giao tận nơi") + (f.date ? " · " + fmtDay(f.date) : "") + (f.slot ? " · " + slotText(f.slot) : "")],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="shrink-0">{k}</dt>
                <dd className="text-[var(--hc-ink)] font-medium text-right min-w-0 break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="border-t border-[var(--hc-line)] mt-4 pt-4 grid gap-2 text-[14px]">
            <div className="flex justify-between"><span>Bánh {f.size}</span><span className="tabular-nums text-[var(--hc-ink)]">{vnd(sizePrice)}</span></div>
            {stylePrice > 0 && <div className="flex justify-between"><span>{f.style}</span><span className="tabular-nums text-[var(--hc-ink)]">+{vnd(stylePrice)}</span></div>}
            {shapePrice > 0 && <div className="flex justify-between"><span>Dáng {f.shape.toLowerCase()}</span><span className="tabular-nums text-[var(--hc-ink)]">+{vnd(shapePrice)}</span></div>}
            {ship > 0 && <div className="flex justify-between"><span>Phí giao hàng</span><span className="tabular-nums text-[var(--hc-ink)]">+{vnd(ship)}</span></div>}
            <div className="flex justify-between items-baseline pt-2 border-t border-[var(--hc-line)]">
              <span className="font-semibold text-[var(--hc-ink)]">Giá tạm tính</span>
              <span className="price text-[22px]">{vnd(total)}</span>
            </div>
            <p className="text-[13px]">Giá chính xác sẽ được báo khi tiệm gọi xác nhận. Chưa cần thanh toán lúc này.</p>
          </div>
          {formErr && (
            <div role="alert" className="auth-msg rounded-xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 text-[14px] flex gap-2.5 mt-4">
              <Icon name="alert" size={18} className="mt-0.5 shrink-0" /><span>{formErr}</span>
            </div>
          )}
          <button className="btn btn-primary btn-lg w-full mt-5" disabled={!!busy} aria-busy={!!busy}><span>Gửi yêu cầu đặt bánh</span><Icon name="right" size={18} /></button>
          <a href={"tel:" + SHOP.tel} className="btn btn-ghost w-full mt-2"><Icon name="phone" size={16} />Hoặc gọi {SHOP.phone}</a>
        </aside>
      </form>
      {busy && <div className="fixed inset-0 z-[55] bg-white/40 backdrop-blur-[2px] grid place-items-center"><Loader label={busy} sub="Đừng đóng trang nhé" delay={false} /></div>}
    </div>
  );
}
