// Đặt hàng, thanh toán, bánh theo mẫu, quản lý đơn.
// Có Supabase: gọi các hàm trong supabase/orders.sql (tính tiền, kiểm tra ngày giờ ở máy chủ).
// Chưa nối Supabase: chạy bản thử trong máy (lưu ở localStorage) với đúng các quy tắc đó, để xem và test giao diện.
import { useSyncExternalStore } from "react";
import { supabase, IS_REMOTE } from "./supabase";
import { PRODUCTS, CATEGORIES } from "./data";

/* =====================================================================
   NHÃN, MÀU, LUỒNG TRẠNG THÁI
   ===================================================================== */
export const STATUS = {
  new:        { label: "Mới",          cls: "bg-[var(--hc-primary)] text-white", icon: "bell" },
  confirmed:  { label: "Đã xác nhận",  cls: "bg-[var(--hc-primary-soft)] text-[var(--hc-primary)]", icon: "check" },
  making:     { label: "Đang làm",     cls: "bg-[var(--hc-warning-bg)] text-[var(--hc-warning)]", icon: "gift" },
  delivering: { label: "Đang giao",    cls: "bg-[#e0ecff] text-[var(--hc-ink)]", icon: "truck" },
  completed:  { label: "Hoàn tất",     cls: "bg-[var(--hc-success-bg)] text-[var(--hc-success)]", icon: "check" },
  cancelled:  { label: "Đã huỷ",       cls: "bg-[var(--hc-danger-bg)] text-[var(--hc-danger)]", icon: "x" },
};
export const PAY_STATUS = {
  unpaid:       { label: "Chưa thanh toán", cls: "bg-[var(--hc-panel)] text-[var(--hc-muted)] border border-[var(--hc-line)]" },
  claimed:      { label: "Chờ xác nhận CK", cls: "bg-[var(--hc-warning-bg)] text-[var(--hc-warning)]" },
  deposit_paid: { label: "Đã nhận cọc",     cls: "bg-[var(--hc-primary-soft)] text-[var(--hc-primary)]" },
  paid:         { label: "Đã thanh toán",   cls: "bg-[var(--hc-success-bg)] text-[var(--hc-success)]" },
  refunded:     { label: "Đã hoàn tiền",    cls: "bg-[var(--hc-panel)] text-[var(--hc-muted)] border border-[var(--hc-line)]" },
};
export const PAY_METHOD = {
  vietqr_full:    { label: "Chuyển khoản toàn bộ", short: "CK toàn bộ", icon: "card" },
  vietqr_deposit: { label: "Đặt cọc qua chuyển khoản", short: "Đặt cọc", icon: "card" },
  cod:            { label: "Thanh toán khi nhận bánh", short: "Trả khi nhận", icon: "cash" },
};
export const QUOTE_STATUS = {
  new:       { label: "Chờ báo giá", cls: "bg-[var(--hc-primary)] text-white" },
  quoted:    { label: "Đã báo giá",  cls: "bg-[var(--hc-warning-bg)] text-[var(--hc-warning)]" },
  accepted:  { label: "Khách đồng ý", cls: "bg-[var(--hc-primary-soft)] text-[var(--hc-primary)]" },
  rejected:  { label: "Khách từ chối", cls: "bg-[var(--hc-panel)] text-[var(--hc-muted)] border border-[var(--hc-line)]" },
  converted: { label: "Đã thành đơn", cls: "bg-[var(--hc-success-bg)] text-[var(--hc-success)]" },
};
// Nhận tại tiệm thì không có bước "Đang giao"
export const flowOf = (o) => ["new", "confirmed", "making", ...(o.fulfillment === "delivery" ? ["delivering"] : []), "completed"];
export const nextStatus = (o) => { const f = flowOf(o); const i = f.indexOf(o.status); return i >= 0 && i < f.length - 1 ? f[i + 1] : null; };
export const stepLabel = (s, o) => (s === "completed" && o?.fulfillment === "pickup" ? "Đã nhận bánh" : s === "completed" ? "Đã giao" : STATUS[s].label);

/* ---------- Ngày giờ (giờ Việt Nam) ---------- */
const WD = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const pad = (n) => String(n).padStart(2, "0");
export const isoDay = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const dayObj = (s) => new Date(s + "T00:00:00Z");
export const fmtDay = (s) => { if (!s) return ""; const d = dayObj(s); return `${WD[d.getUTCDay()]}, ${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}`; };
export const fmtDayLong = (s) => { if (!s) return ""; const d = dayObj(s); return `${WD[d.getUTCDay()] === "CN" ? "Chủ nhật" : "Thứ " + (d.getUTCDay() + 1)}, ${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`; };
export const fmtTime = (ts) => { if (!ts) return ""; const d = new Date(ts); return d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }); };
export const slotText = (s) => (s || "").replace("-", " – ");
// "2026-12-17T09:30:00" giờ Việt Nam lúc này
export function vnNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour === "24" ? "00" : p.hour}:${p.minute}:${p.second}`;
}
const asMs = (local) => Date.parse(local.length === 16 ? local + ":00Z" : local + "Z"); // so hai mốc cùng múi giờ

/* =====================================================================
   CẤU HÌNH TIỆM
   ===================================================================== */
export const DEFAULT_SETTINGS = {
  lead_hours: 4, custom_lead_hours: 48, booking_days: 14, daily_limit: 25,
  slots: ["08:00-10:00", "10:00-12:00", "14:00-16:00", "16:00-18:00", "18:00-20:00"],
  zones: [
    { id: "phuoc-binh", name: "Xã Phước Bình", fee: 15000 },
    { id: "long-thanh", name: "Thị trấn Long Thành", fee: 25000 },
    { id: "long-thanh-xa", name: "Các xã khác huyện Long Thành", fee: 35000 },
    { id: "nhon-trach", name: "Huyện Nhơn Trạch", fee: 50000 },
    { id: "bien-hoa", name: "TP. Biên Hòa", fee: 70000 },
  ],
  size_options: [
    { label: "12cm", people: "2–4 người", extra: 0 },
    { label: "16cm", people: "6–8 người", extra: 80000 },
    { label: "20cm", people: "10–12 người", extra: 160000 },
  ],
  deposit_percent: 30,
  bank_bin: "", bank_name: "", bank_account: "", bank_holder: "",
  plain_candle_price: 0, number_candle_price: 10000, cutlery_price: 0,
};
// Chế độ thử: có sẵn tài khoản mẫu để xem được mã QR
const DEMO_BANK = { bank_bin: "970436", bank_name: "Vietcombank", bank_account: "1234567890", bank_holder: "HAO CAKE DEMO" };

let settings = null;
let settingsTask = null;
const subs = new Set();
const emit = () => subs.forEach((f) => f());

export function fetchSettings(force = false) {
  if (settingsTask && !force) return settingsTask;
  settingsTask = (async () => {
    if (!IS_REMOTE) { settings = { ...DEFAULT_SETTINGS, ...DEMO_BANK, ...demo.read().settings }; emit(); return settings; }
    const { data, error } = await supabase.from("store_settings").select("*").eq("id", 1).maybeSingle();
    if (error || !data) { settings = settings || { ...DEFAULT_SETTINGS, missing: true }; emit(); return settings; }
    settings = { ...DEFAULT_SETTINGS, ...data };
    emit();
    return settings;
  })();
  return settingsTask;
}
// Cấu hình hiện có (mặc định trong lúc đang tải); tự tải lần đầu
export function useSettings() {
  return useSyncExternalStore((f) => { subs.add(f); if (!settingsTask) fetchSettings(); return () => subs.delete(f); }, () => settings || DEFAULT_SETTINGS);
}
export const settingsReady = () => !!settings;

/* =====================================================================
   GIÁ: dùng cho phần tóm tắt trên màn hình. Máy chủ tính lại y hệt khi tạo đơn.
   ===================================================================== */
export const isSized = (p) => {
  const cat = CATEGORIES.find((c) => c.slug === p.cat);
  return (cat ? cat.group === "cake" : true) && p.cat !== "banh-cuoi";
};
// Giỏ hàng lưu giá lúc thêm; lúc thanh toán lấy giá hiện tại của bánh cho chắc
export function liveItem(it, s) {
  const p = PRODUCTS.find((x) => x.id === it.id);
  if (!p) return { ...it, gone: true };
  const sized = isSized(p);
  const opt = sized ? s.size_options.find((o) => o.label === it.size) : null;
  if (sized && !opt) return { ...it, name: p.name, img: p.img, badSize: true, price: p.price };
  return { ...it, name: p.name, img: p.img, size: sized ? it.size : "Tiêu chuẩn", price: p.price + (opt ? Number(opt.extra) || 0 : 0) };
}
export function quote({ items, fulfillment, zoneId, candleType, candleCount, candleNumber, cutlery, payment }, s) {
  const subtotal = items.reduce((t, it) => t + it.price * it.qty, 0);
  const zone = fulfillment === "delivery" ? s.zones.find((z) => z.id === zoneId) : null;
  const ship = zone ? Number(zone.fee) || 0 : 0;
  const digits = String(candleNumber || "").replace(/\D/g, "").slice(0, 3);
  const candles = candleType === "plain" ? Math.max(1, candleCount || 1) * s.plain_candle_price : candleType === "number" ? digits.length * s.number_candle_price : 0;
  const extras = candles + (cutlery || 0) * s.cutlery_price;
  const total = subtotal + ship + extras;
  const deposit = payment === "vietqr_full" ? total : payment === "vietqr_deposit" ? Math.min(total, Math.ceil((total * s.deposit_percent) / 100 / 1000) * 1000) : 0;
  return { subtotal, ship, extras, candles, total, deposit, rest: total - deposit, zone };
}

/* =====================================================================
   LỊCH NHẬN BÁNH
   ===================================================================== */
export async function getCalendar() {
  if (!IS_REMOTE) {
    const d = demo.read(), s = settings || (await fetchSettings());
    const counts = {};
    d.orders.filter((o) => o.status !== "cancelled").forEach((o) => { counts[o.receive_date] = (counts[o.receive_date] || 0) + 1; });
    return {
      now: vnNow(),
      blocked: new Map(d.blocked.map((b) => [b.day, b.reason])),
      full: new Set(s.daily_limit > 0 ? Object.keys(counts).filter((k) => counts[k] >= s.daily_limit) : []),
    };
  }
  const { data, error } = await supabase.rpc("booking_calendar");
  if (error) throw fail(error);
  return { now: data.now, blocked: new Map((data.blocked || []).map((b) => [b.day, b.reason])), full: new Set(data.full || []) };
}

// Danh sách ngày cho bộ chọn: ngày nào chọn được, ngày nào khoá và vì sao
export function bookingDays(s, cal, lead) {
  const now = cal?.now || vnNow();
  const today = now.slice(0, 10);
  const out = [];
  for (let i = 0; i <= s.booking_days; i++) {
    const d = new Date(Date.parse(today + "T00:00:00Z") + i * 86400000);
    const day = isoDay(d);
    const slots = slotStates(s, cal, day, lead);
    let reason = "";
    if (cal?.blocked.has(day)) reason = cal.blocked.get(day) || "Tiệm nghỉ";
    else if (cal?.full.has(day)) reason = "Kín đơn";
    else if (!slots.some((x) => !x.disabled)) reason = "Hết giờ nhận";
    out.push({ day, wd: i === 0 ? "Hôm nay" : i === 1 ? "Ngày mai" : WD[d.getUTCDay()], dm: `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}`, disabled: !!reason, reason });
  }
  return out;
}
export function slotStates(s, cal, day, lead) {
  const earliest = asMs((cal?.now || vnNow()).slice(0, 19)) + lead * 3600000;
  return s.slots.map((slot) => {
    const start = asMs(`${day}T${slot.split("-")[0]}`);
    return { slot, disabled: start < earliest, reason: start < earliest ? "Quá gấp" : "" };
  });
}

/* =====================================================================
   LỖI: câu tiếng Việt cho người dùng
   ===================================================================== */
const NET = "Không kết nối được máy chủ, kiểm tra mạng rồi thử lại";
function fail(e) {
  const m = e?.message || String(e || "");
  const err = new Error();
  if (m.startsWith("HC:")) err.message = m.slice(3);
  else if (/fetch|network|load failed/i.test(m)) err.message = NET;
  else if (e?.code === "PGRST202" || e?.code === "42883" || e?.code === "42P01" || /does not exist|schema cache/i.test(m))
    err.message = "Máy chủ chưa cài phần đặt hàng (chưa chạy supabase/orders.sql)";
  else err.message = m || "Có lỗi xảy ra, thử lại sau";
  err.raw = e;
  return err;
}
export const errMsg = (e) => e?.message || "Có lỗi xảy ra";

/* =====================================================================
   ĐƠN CỦA MÁY NÀY: nhớ mã đơn + số điện thoại để khách xem lại mà không cần đăng nhập
   ===================================================================== */
const MINE = "hc-my-orders";
const mine = () => { try { return JSON.parse(localStorage.getItem(MINE)) || []; } catch { return []; } };
export function remember(code, phone) {
  const list = mine().filter((x) => x.code !== code);
  list.unshift({ code, phone: normPhone(phone), at: Date.now() });
  localStorage.setItem(MINE, JSON.stringify(list.slice(0, 20)));
}
export const recentOnDevice = mine;
export const phoneFor = (code) => mine().find((x) => x.code === code)?.phone || "";
// Mã đơn hàng: HCK_261217_001 (ngày đặt + số thứ tự trong ngày). Mã cũ HC… và mã yêu cầu YC… vẫn nhận.
// Khách gõ "hck 261217 1" hay dán "HCK261217001" (ngân hàng bỏ dấu _) đều đổi về đúng mã.
export function normCode(x) {
  const c = String(x || "").toUpperCase().replace(/[\s#.-]/g, "");
  const m = c.match(/^HCK_?(\d{6})_?(\d{1,6})$/);
  return m ? `HCK_${m[1]}_${String(Number(m[2])).padStart(3, "0")}` : c;
}
export const CODE_RE = /^(HCK_\d{6}_\d{3,6}|HC[A-Z0-9]{6,14}|YC[A-Z0-9]{6,14})$/;
export const isRequestCode = (c) => String(c || "").startsWith("YC");
export const normPhone = (p) => { const d = String(p || "").replace(/\D/g, ""); return /^84\d{9}$/.test(d) ? "0" + d.slice(2) : d; };

// Địa chỉ giao lần trước (điền sẵn lần sau)
const LAST = "hc-last-delivery";
export const lastDelivery = () => { try { return JSON.parse(localStorage.getItem(LAST)) || {}; } catch { return {}; } };
export const saveLastDelivery = (v) => localStorage.setItem(LAST, JSON.stringify(v));

/* =====================================================================
   KHÁCH: ĐẶT HÀNG, XEM ĐƠN, BÁO ĐÃ CHUYỂN KHOẢN
   ===================================================================== */
export async function placeOrder(payload) {
  if (!IS_REMOTE) return demo.place(payload);
  const { data, error } = await supabase.rpc("place_order", { p: payload });
  if (error) throw fail(error);
  remember(data.order_code, payload.phone);
  notify("order", data.order_code);
  return data;
}

export async function getOrder(code, phone) {
  if (!IS_REMOTE) return demo.get(code, phone);
  const { data, error } = await supabase.rpc("get_order", { p_code: code, p_phone: phone || null });
  if (error) throw fail(error);
  return data;
}

export async function claimPayment(code, phone) {
  if (!IS_REMOTE) return demo.claim(code);
  const { data, error } = await supabase.rpc("claim_payment", { p_code: code, p_phone: phone || null });
  if (error) throw fail(error);
  return data;
}

export async function myOrders() {
  if (!IS_REMOTE) { const d = demo.read(); return { orders: d.orders.filter((o) => o.mine).map(summary), requests: d.requests.filter((r) => r.mine) }; }
  const { data, error } = await supabase.rpc("my_orders");
  if (error) throw fail(error);
  return data;
}
const summary = (o) => ({ ...o, item_count: o.items.reduce((t, i) => t + i.qty, 0), first_item: o.items[0]?.name, first_image: o.items[0]?.image_url });

// Báo tiệm qua Edge Function "notify". Không chặn khách nếu chưa cài hàm hay gửi lỗi.
function notify(kind, code) {
  supabase.functions.invoke("notify", { body: { kind, code } }).catch(() => {});
}

/* ---------- Bánh theo mẫu ---------- */
export const CUSTOM_BUCKET = "custom-cakes";
export const MAX_PHOTO_MB = 5;
async function shrink(file, max = 1600) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = (t) => new Promise((r) => c.toBlob(r, t, 0.85));
  let out = await blob("image/webp");
  if (!out || out.type !== "image/webp") out = await blob("image/jpeg");
  return out;
}
export async function uploadRequestPhoto(file) {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)) throw new Error(`${file.name}: chỉ nhận ảnh JPG, PNG hoặc WebP`);
  if (file.size > 15 * 1024 * 1024) throw new Error(`${file.name}: ảnh lớn hơn 15MB`);
  let blob;
  try { blob = await shrink(file); } catch { throw new Error(`${file.name}: không đọc được ảnh này`); }
  if (blob.size > MAX_PHOTO_MB * 1024 * 1024) throw new Error(`${file.name}: ảnh vẫn lớn hơn ${MAX_PHOTO_MB}MB sau khi thu nhỏ`);
  if (!IS_REMOTE) return new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
  const path = `requests/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${blob.type === "image/webp" ? "webp" : "jpg"}`;
  const { error } = await supabase.storage.from(CUSTOM_BUCKET).upload(path, blob, { contentType: blob.type });
  if (error) throw fail(error.message?.includes("Bucket") ? { message: "HC:Kho ảnh mẫu chưa được tạo (chạy supabase/orders.sql)" } : error);
  return path;
}

export async function submitRequest(payload) {
  if (!IS_REMOTE) return demo.request(payload);
  const { data, error } = await supabase.rpc("submit_custom_request", { p: payload });
  if (error) throw fail(error);
  remember(data.request_code, payload.phone);
  notify("request", data.request_code);
  return data;
}

export async function getRequest(code, phone) {
  if (!IS_REMOTE) { const r = demo.read().requests.find((x) => x.request_code === code.toUpperCase()); return r && (!phone || r.phone === normPhone(phone) || r.mine) ? { ...r, image_count: r.image_paths.length } : null; }
  const { data, error } = await supabase.rpc("get_request", { p_code: code, p_phone: phone || null });
  if (error) throw fail(error);
  return data;
}

/* =====================================================================
   QUẢN TRỊ
   ===================================================================== */
export const adminOrders = {
  async list() {
    if (!IS_REMOTE) return demo.read().orders.map((o) => ({ ...o, order_items: o.items }));
    const { data, error } = await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(500);
    if (error) throw fail(error);
    return data;
  },
  async get(code) {
    if (!IS_REMOTE) { const o = demo.read().orders.find((x) => x.order_code === code); return o ? { ...o, order_items: o.items } : null; }
    const { data, error } = await supabase.from("orders").select("*, order_items(*)").eq("order_code", code).maybeSingle();
    if (error) throw fail(error);
    return data;
  },
  async update(id, patch) {
    if (!IS_REMOTE) return demo.patch("orders", id, patch);
    const { data, error } = await supabase.from("orders").update(patch).eq("id", id).select("*, order_items(*)").single();
    if (error) throw fail(error);
    if (patch.status) notify("status", data.order_code);   // gửi email báo khách (nếu khách có ghi email)
    return data;
  },
  // Số đơn (chưa huỷ) theo ngày nhận, cho lịch trong trang cài đặt
  async countsByDay(from, to) {
    const rows = IS_REMOTE
      ? ((await supabase.from("orders").select("receive_date").gte("receive_date", from).lte("receive_date", to).neq("status", "cancelled")).data || [])
      : demo.read().orders.filter((o) => o.status !== "cancelled" && o.receive_date >= from && o.receive_date <= to);
    const c = {};
    rows.forEach((r) => { c[r.receive_date] = (c[r.receive_date] || 0) + 1; });
    return c;
  },
  // Đơn mới tới: gọi cb(order). Trả về hàm huỷ theo dõi.
  subscribe(cb) {
    if (!IS_REMOTE) return () => {};
    const ch = supabase.channel("admin-orders")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, (e) => cb("order", e.new))
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "custom_cake_requests" }, (e) => cb("request", e.new))
      .subscribe();
    return () => supabase.removeChannel(ch);
  },
};

export const adminRequests = {
  async list() {
    if (!IS_REMOTE) return demo.read().requests;
    const { data, error } = await supabase.from("custom_cake_requests").select("*, order:orders(order_code)").order("created_at", { ascending: false }).limit(300);
    if (error) throw fail(error);
    return data.map(({ order, ...r }) => ({ ...r, order_code: order?.order_code || null }));
  },
  async update(id, patch) {
    if (!IS_REMOTE) return demo.patch("requests", id, patch);
    const { data, error } = await supabase.from("custom_cake_requests").update(patch).eq("id", id).select("*, order:orders(order_code)").single();
    if (error) throw fail(error);
    const { order, ...r } = data;
    return { ...r, order_code: order?.order_code || null };
  },
  async convert(id) {
    if (!IS_REMOTE) return demo.convert(id);
    const { data, error } = await supabase.rpc("admin_convert_request", { p_id: id });
    if (error) throw fail(error);
    return data;
  },
  // Ảnh mẫu nằm trong kho riêng: tạo link xem có hạn 1 giờ
  async photoUrls(paths) {
    if (!paths?.length) return [];
    if (!IS_REMOTE) return paths;
    const { data, error } = await supabase.storage.from(CUSTOM_BUCKET).createSignedUrls(paths, 3600);
    if (error) throw fail(error);
    return data.map((d) => d.signedUrl);
  },
};

export const adminSettings = {
  async save(patch) {
    if (!IS_REMOTE) { demo.write({ ...demo.read(), settings: { ...demo.read().settings, ...patch } }); return fetchSettings(true); }
    const { error } = await supabase.from("store_settings").update(patch).eq("id", 1);
    if (error) throw fail(error);
    return fetchSettings(true);
  },
  async blocked() {
    if (!IS_REMOTE) return demo.read().blocked;
    const { data, error } = await supabase.from("blocked_dates").select("*").order("day");
    if (error) throw fail(error);
    return data;
  },
  async block(day, reason) {
    if (!IS_REMOTE) { const d = demo.read(); d.blocked = [...d.blocked.filter((b) => b.day !== day), { day, reason }]; demo.write(d); return; }
    const { error } = await supabase.from("blocked_dates").upsert({ day, reason });
    if (error) throw fail(error);
  },
  async unblock(day) {
    if (!IS_REMOTE) { const d = demo.read(); d.blocked = d.blocked.filter((b) => b.day !== day); demo.write(d); return; }
    const { error } = await supabase.from("blocked_dates").delete().eq("day", day);
    if (error) throw fail(error);
  },
};

/* =====================================================================
   VIETQR
   ===================================================================== */
export const BANKS = [
  ["970436", "Vietcombank"], ["970415", "VietinBank"], ["970418", "BIDV"], ["970405", "Agribank"],
  ["970407", "Techcombank"], ["970422", "MB Bank"], ["970416", "ACB"], ["970432", "VPBank"],
  ["970423", "TPBank"], ["970403", "Sacombank"], ["970437", "HDBank"], ["970441", "VIB"],
  ["970443", "SHB"], ["970431", "Eximbank"], ["970448", "OCB"], ["970426", "MSB"], ["970454", "Bản Việt"],
  ["970440", "SeABank"], ["970449", "LPBank"], ["963388", "Timo"], ["971005", "Cake by VPBank"],
];
export const bankName = (bin) => BANKS.find((b) => b[0] === bin)?.[1] || "";
export function vietqrUrl(bank, amount, info) {
  if (!bank?.bin || !bank?.account) return "";
  const q = new URLSearchParams({ amount: String(Math.round(amount || 0)), addInfo: info || "", accountName: bank.holder || "" });
  return `https://img.vietqr.io/image/${encodeURIComponent(bank.bin)}-${encodeURIComponent(bank.account)}-compact2.png?${q}`;
}

/* =====================================================================
   BẢN THỬ (không có Supabase): cùng quy tắc với máy chủ, lưu trong máy
   ===================================================================== */
const DEMO_KEY = "hc-demo-orders-v1";
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
// Bản thử: mã đơn đếm theo ngày giống máy chủ (HCK_YYMMDD_001), mã yêu cầu vẫn YC + 4 ký tự
const orderCode = (orders) => {
  const d = vnNow().slice(2, 10).replace(/-/g, ""), pre = `HCK_${d}_`;
  const n = orders.filter((o) => o.order_code.startsWith(pre)).reduce((m, o) => Math.max(m, Number(o.order_code.slice(pre.length)) || 0), 0) + 1;
  return pre + String(n).padStart(3, "0");
};
const code = (prefix) => prefix + vnNow().slice(2, 10).replace(/-/g, "") + Array.from({ length: 4 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join("");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const demo = {
  read() { try { return { orders: [], requests: [], blocked: [], settings: {}, ...JSON.parse(localStorage.getItem(DEMO_KEY)) }; } catch { return { orders: [], requests: [], blocked: [], settings: {} }; } },
  write(d) { localStorage.setItem(DEMO_KEY, JSON.stringify(d)); },
  checkSlot(s, cal, day, slot, lead, limit) {
    if (!day) throw new Error("Chọn ngày nhận bánh");
    const ok = bookingDays(s, cal, lead).find((d) => d.day === day);
    if (!ok) throw new Error(`Tiệm chỉ nhận đơn trong ${s.booking_days} ngày tới, bạn chọn ngày khác nhé`);
    if (cal.blocked.has(day)) throw new Error("Tiệm nghỉ ngày này, bạn chọn ngày khác nhé");
    if (limit && cal.full.has(day)) throw new Error("Ngày này tiệm đã nhận đủ đơn, bạn chọn ngày khác nhé");
    const st = slotStates(s, cal, day, lead).find((x) => x.slot === slot);
    if (!st) throw new Error("Chọn khung giờ nhận bánh");
    if (st.disabled) throw new Error(`Khung giờ này gấp quá, tiệm cần đặt trước ít nhất ${lead} giờ`);
  },
  async place(p) {
    await wait(900);
    const s = await fetchSettings(), cal = await getCalendar();
    if ((p.customer_name || "").trim().length < 2) throw new Error("Nhập họ tên người nhận");
    if (!/^0\d{9}$/.test(normPhone(p.phone))) throw new Error("Số điện thoại gồm 10 số, bắt đầu bằng 0");
    if (p.fulfillment === "delivery" && !s.zones.some((z) => z.id === p.zone_id)) throw new Error("Chọn khu vực giao bánh");
    this.checkSlot(s, cal, p.receive_date, p.receive_slot, s.lead_hours, true);
    const items = p.items.map((it) => {
      const li = liveItem({ id: it.product_id, size: it.size, qty: it.qty }, s);
      if (li.gone) throw new Error("Có bánh trong giỏ không còn bán, bạn xoá khỏi giỏ rồi đặt lại nhé");
      return { id: Math.random(), product_id: it.product_id, name: li.name, image_url: li.img, size: li.size, qty: it.qty, unit_price: li.price, options: {} };
    });
    const q = quote({ items: items.map((i) => ({ price: i.unit_price, qty: i.qty })), fulfillment: p.fulfillment, zoneId: p.zone_id, candleType: p.candle_type, candleCount: p.candle_count, candleNumber: p.candle_number, cutlery: p.cutlery_sets, payment: p.payment_method }, s);
    const digits = String(p.candle_number || "").replace(/\D/g, "");
    const o = {
      id: Date.now(), order_code: orderCode(this.read().orders), kind: "ready", mine: true,
      customer_name: p.customer_name.trim(), phone: normPhone(p.phone), email: p.email || null,
      fulfillment: p.fulfillment, zone_id: q.zone?.id || null, zone_name: q.zone?.name || null, address: p.fulfillment === "delivery" ? p.address : null,
      shipping_fee: q.ship, receive_date: p.receive_date, receive_slot: p.receive_slot, cake_message: p.cake_message || null,
      candle_type: p.candle_type, candle_count: p.candle_type === "plain" ? Math.max(1, p.candle_count) : p.candle_type === "number" ? digits.length : 0,
      candle_number: p.candle_type === "number" ? digits : null, cutlery_sets: p.cutlery_sets || 0, extras_fee: q.extras,
      note: p.note || null, subtotal: q.subtotal, total: q.total, payment_method: p.payment_method, deposit_amount: q.deposit,
      payment_status: "unpaid", status: "new", admin_note: null, created_at: new Date().toISOString(), items,
    };
    const d = this.read(); d.orders.unshift(o); this.write(d);
    remember(o.order_code, o.phone);
    return { order_code: o.order_code, total: o.total, deposit_amount: o.deposit_amount };
  },
  async get(c, phone) {
    await wait(300);
    const o = this.read().orders.find((x) => x.order_code === normCode(c));
    if (!o || (phone && o.phone !== normPhone(phone) && !o.mine)) return null;
    const s = await fetchSettings();
    return { ...o, bank: { bin: s.bank_bin, name: s.bank_name, account: s.bank_account, holder: s.bank_holder } };
  },
  async claim(c) {
    await wait(500);
    const d = this.read(); const o = d.orders.find((x) => x.order_code === normCode(c));
    if (!o || o.payment_method === "cod" || o.payment_status !== "unpaid") return false;
    o.payment_status = "claimed"; o.paid_claimed_at = new Date().toISOString(); this.write(d); return true;
  },
  async request(p) {
    await wait(900);
    const s = await fetchSettings(), cal = await getCalendar();
    if ((p.customer_name || "").trim().length < 2) throw new Error("Nhập họ tên người đặt");
    if (!/^0\d{9}$/.test(normPhone(p.phone))) throw new Error("Số điện thoại gồm 10 số, bắt đầu bằng 0");
    this.checkSlot(s, cal, p.receive_date, p.receive_slot, s.custom_lead_hours, false);
    const zone = p.fulfillment === "delivery" ? s.zones.find((z) => z.id === p.zone_id) : null;
    const r = {
      id: Date.now(), request_code: code("YC"), mine: true, ...p, phone: normPhone(p.phone), zone_name: zone?.name || null, shipping_fee: zone ? zone.fee : 0,
      quoted_price: null, quote_status: "new", admin_note: null, order_id: null, created_at: new Date().toISOString(),
    };
    const d = this.read(); d.requests.unshift(r); this.write(d);
    remember(r.request_code, r.phone);
    return { request_code: r.request_code };
  },
  async patch(table, id, patch) {
    await wait(350);
    const d = this.read(); const row = d[table].find((x) => x.id === id);
    Object.assign(row, patch, { updated_at: new Date().toISOString() }); this.write(d);
    return table === "orders" ? { ...row, order_items: row.items } : row;
  },
  async convert(id) {
    await wait(600);
    const d = this.read(); const r = d.requests.find((x) => x.id === id); const s = await fetchSettings();
    if (r.order_code) return r.order_code;
    if (!r.quoted_price) throw new Error("Nhập giá báo lại trước khi tạo đơn");
    const total = r.quoted_price + (r.shipping_fee || 0);
    const o = {
      id: Date.now(), order_code: orderCode(d.orders), kind: "custom", mine: r.mine, customer_name: r.customer_name, phone: r.phone, email: r.email || null,
      fulfillment: r.fulfillment, zone_id: r.zone_id || null, zone_name: r.zone_name, address: r.address || null, shipping_fee: r.shipping_fee || 0,
      receive_date: r.receive_date, receive_slot: r.receive_slot, cake_message: r.cake_message || null, candle_type: "none", candle_count: 0, cutlery_sets: 0, extras_fee: 0,
      note: "Từ yêu cầu bánh theo mẫu " + r.request_code, subtotal: r.quoted_price, total, payment_method: "vietqr_deposit",
      deposit_amount: Math.min(total, Math.ceil((total * s.deposit_percent) / 100 / 1000) * 1000), payment_status: "unpaid", status: "confirmed",
      created_at: new Date().toISOString(), items: [{ id: 1, name: "Bánh theo mẫu " + r.request_code, size: r.size_text, qty: 1, unit_price: r.quoted_price, image_url: "", options: {} }],
    };
    d.orders.unshift(o); r.order_id = o.id; r.order_code = o.order_code; r.quote_status = "converted"; this.write(d);
    return o.order_code;
  },
};
