import React, { useEffect, useState } from "react";
import { Icon, Logo, CupcakeMark, Rating, Img, Doodle, Loader, vnd } from "../shared/ui";
import { QtyControl, Totals, EmptyCart } from "../shared/commerce";
import { PRODUCTS, IMG, SHOP, galleryOf } from "../shared/data";
import { validateLogin, validateRegister, validEmail } from "../shared/auth";
import { account, useAccount } from "../shared/account";
import { useSettings, isSized } from "../shared/orders";
import { Link, go, replace } from "../router";
import CheckoutPage from "../web/CheckoutPage";
import OrderPage, { LookupPage } from "../web/OrderPage";
import AccountPage from "../web/AccountPage";
import CategoryPage from "../web/CategoryPage";
import CustomOrderPage from "../web/CustomOrderPage";
import ContactPage from "../web/ContactPage";
import AboutPage from "../web/AboutPage";
import { PrivacyPage, DeleteAccountPage } from "../web/PolicyPage";
import { normCode } from "../shared/orders";

/* ---------- Khung máy: màn hẹp thì chiếm cả màn, màn rộng thì vẽ khung điện thoại ---------- */
function StatusBar() {
  return (
    <div className="hidden sm:flex h-11 px-7 items-center justify-between text-[14px] font-semibold text-[var(--hc-ink)] shrink-0">
      <span className="tabular-nums">9:41</span>
      <span className="flex items-center gap-1.5" aria-hidden="true">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
        <svg width="24" height="11" viewBox="0 0 24 11" fill="none"><rect x=".5" y=".5" width="20" height="10" rx="3" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="15" height="7" rx="1.5" fill="currentColor" /><rect x="21.5" y="3.5" width="1.5" height="4" rx=".75" fill="currentColor" opacity=".4" /></svg>
      </span>
    </div>
  );
}

function TabBar({ active, count }) {
  const tabs = [["home", "Trang chủ", "/app"], ["grid", "Danh mục", "/app/danh-muc"], ["cart", "Giỏ hàng", "/app/gio-hang"], ["user", "Tài khoản", "/app/tai-khoan"]];
  return (
    <nav className="shrink-0 bg-white/95 backdrop-blur border-t border-[var(--hc-line)] grid grid-cols-4 pt-1.5 safe-b-tab">
      {tabs.map(([ic, t, to], i) => (
        <Link key={t} to={to} className={"h-[52px] flex flex-col items-center justify-center gap-1 text-[11px] font-medium " + (i === active ? "text-[var(--hc-primary)]" : "text-[var(--hc-muted)]")} aria-current={i === active ? "page" : undefined}>
          <span className="relative">
            <Icon name={ic} size={23} strokeWidth={i === active ? 2.1 : 1.75} />
            {ic === "cart" && count > 0 && <span className="absolute -top-1 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[var(--hc-danger)] text-white text-[11px] font-bold grid place-items-center tabular-nums">{count}</span>}
          </span>
          {t}
        </Link>
      ))}
    </nav>
  );
}

const Scroll = ({ children, className = "" }) => <div className={"flex-1 overflow-y-auto no-scrollbar " + className}>{children}</div>;

// Quay lại màn trước; mở thẳng (không có màn trước) thì về trang chủ
export const goBack = () => (history.length > 1 ? history.back() : go("/app"));
const BackBtn = ({ onClick = goBack }) => (
  <button type="button" onClick={onClick} className="w-11 h-11 grid place-items-center rounded-xl text-[var(--hc-ink)]" aria-label="Quay lại"><Icon name="left" size={22} /></button>
);

/* Màn dùng chung trang của web (thanh toán, đơn hàng, danh mục…): đầu màn có nút quay lại, dưới có thanh tab */
function WebScreen({ title, tab = -1, count, onBack, children }) {
  return (
    <>
      <div className="px-2 h-14 flex items-center gap-1 shrink-0">
        <BackBtn onClick={onBack} />
        <h1 className="text-[18px] font-bold text-[var(--hc-ink)] truncate">{title}</h1>
      </div>
      <Scroll className="pb-8 app-web">{children}</Scroll>
      {tab >= 0 && <TabBar active={tab} count={count} />}
    </>
  );
}

// Kích thước mặc định khi bấm nhanh dấu + (giống web): cỡ nhỏ nhất, cộng phụ phí nếu có
export function sizedItem(p, s, label) {
  if (!isSized(p) || !s.size_options.length) return { item: p, size: "Tiêu chuẩn" };
  const o = s.size_options.find((x) => x.label === label) || s.size_options[0];
  return { item: { ...p, price: p.price + (Number(o.extra) || 0) }, size: o.label };
}

/* ---------- Các màn ---------- */
function HomeScreen({ onAdd, count }) {
  const me = useAccount();
  const featured = PRODUCTS.filter((p) => p.featured);
  const list = (featured.length ? featured : PRODUCTS).slice(0, 8);
  const quick = [["grid", "Danh mục", "/app/danh-muc"], ["image", "Theo mẫu", "/app/dat-banh"], ["receipt", "Đơn hàng", me.user ? "/app/tai-khoan" : "/app/tra-cuu-don"], ["user", "Tài khoản", "/app/tai-khoan"]];
  return (
    <>
      <div className="px-4 h-14 flex items-center justify-between shrink-0">
        <Logo size="sm" tagline={false} />
        <a href={"tel:" + SHOP.tel} className="w-11 h-11 grid place-items-center rounded-xl text-[var(--hc-primary)]" aria-label={"Gọi tiệm " + SHOP.phone}><Icon name="phone" size={22} /></a>
      </div>
      <Scroll className="px-4 pb-5">
        <div className="relative rounded-3xl bg-white/85 border border-white p-5 overflow-hidden min-h-[168px]">
          <div className="relative z-10 w-[54%]">
            <div className="font-logo text-[28px] leading-none whitespace-nowrap text-[var(--hc-ink)]">Hảo Cake</div>
            <div className="font-script text-[19px] leading-tight mt-2 text-[var(--hc-ink)]">Ngọt ngào từng khoảnh khắc</div>
            <Link to="/app/danh-muc" className="btn btn-primary btn-sm mt-4">Đặt bánh ngay <Icon name="right" size={14} /></Link>
          </div>
          <Img src={IMG.hero} alt="" className="absolute right-0 top-0 h-full w-[46%] [mask-image:linear-gradient(to_right,transparent,black_30%)]" />
        </div>
        <div className="grid grid-cols-4 gap-2 mt-5">
          {quick.map(([ic, t, to]) => (
            <Link key={t} to={to} className="flex flex-col items-center gap-1.5 text-[12px] font-medium text-[var(--hc-ink)]">
              <span className="w-14 h-14 rounded-2xl bg-white border border-[var(--hc-line)] grid place-items-center text-[var(--hc-primary)]"><Icon name={ic} size={23} /></span>
              {t}
            </Link>
          ))}
        </div>
        <div className="flex items-center justify-between mt-6 mb-3">
          <h2 className="text-[17px] font-bold text-[var(--hc-ink)]">Bánh nổi bật</h2>
          <Link to="/app/danh-muc" className="h-9 inline-flex items-center text-[14px] font-semibold text-[var(--hc-primary)]">Xem tất cả</Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {list.map((p) => (
            <div key={p.id} className="tile rounded-2xl p-2">
              <Link to={"/app/san-pham/" + p.id} className="block">
                <Img src={p.img} alt={p.name} className="w-full aspect-square rounded-xl" />
                <div className="text-[14px] font-semibold text-[var(--hc-ink)] mt-2 truncate px-0.5">{p.name}</div>
              </Link>
              <div className="flex items-center justify-between mt-1 px-0.5">
                <span className="price text-[14px]">{vnd(p.price)}</span>
                <button onClick={() => onAdd(p)} className="w-9 h-9 grid place-items-center rounded-xl bg-[var(--hc-primary)] text-white" aria-label={"Thêm " + p.name + " vào giỏ"}><Icon name="plus" size={17} /></button>
              </div>
            </div>
          ))}
        </div>
      </Scroll>
      <TabBar active={0} count={count} />
    </>
  );
}

function DetailScreen({ id, onAdd, count }) {
  const s = useSettings();
  const p = PRODUCTS.find((x) => x.id === id);
  const [shot, setShot] = useState(0);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  if (!p)
    return (
      <WebScreen title="Không tìm thấy bánh" tab={0} count={count}>
        <div className="px-6 pt-10 text-center">
          <span className="w-16 h-16 mx-auto rounded-2xl bg-white/80 grid place-items-center text-[var(--hc-primary)]"><Icon name="box" size={30} /></span>
          <p className="text-[15px] mt-4">Bánh này không còn bán hoặc đã đổi tên.</p>
          <Link to="/app/danh-muc" className="btn btn-primary mt-5">Xem các mẫu bánh</Link>
        </div>
      </WebScreen>
    );
  const gallery = galleryOf(p).slice(0, 5);
  const sized = isSized(p) && s.size_options.length > 0;
  const pick = sizedItem(p, s, size);
  const add = () => onAdd(pick.item, pick.size, qty);
  return (
    <>
      <div className="px-2 h-14 flex items-center justify-between shrink-0">
        <BackBtn />
        <div className="flex">
          <Link to="/app/gio-hang" className="relative w-11 h-11 grid place-items-center rounded-xl text-[var(--hc-ink)]" aria-label={"Giỏ hàng, " + count + " sản phẩm"}>
            <Icon name="cart" size={21} />
            {count > 0 && <span className="absolute top-1.5 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[var(--hc-danger)] text-white text-[11px] font-bold grid place-items-center">{count}</span>}
          </Link>
        </div>
      </div>
      <Scroll className="pb-3">
        <div className="px-4">
          <Img src={gallery[shot]} alt={p.name} className="w-full aspect-[4/3] rounded-3xl" />
          {gallery.length > 1 && <div className="flex gap-2 mt-3">
            {gallery.map((t, i) => (
              <button key={i} onClick={() => setShot(i)} aria-label={"Xem ảnh " + (i + 1)} aria-pressed={i === shot}>
                <Img src={t} alt="" className={"w-14 h-14 rounded-xl border-2 " + (i === shot ? "border-[var(--hc-primary)]" : "border-white")} />
              </button>
            ))}
          </div>}
        </div>
        <div className="mx-3 mt-3 rounded-3xl bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <h1 className="text-[20px] font-bold text-[var(--hc-ink)] leading-tight">{p.name}</h1>
            {p.old && <span className="badge bg-[var(--hc-primary)] text-white">Giảm {Math.round((1 - p.price / p.old) * 100)}%</span>}
          </div>
          <Rating value={p.rating} count={p.reviews} className="mt-1.5" />
          <div className="flex items-baseline gap-2 mt-2">
            <span className="price text-[22px]">{vnd(pick.item.price)}</span>
            {p.old && pick.item.price === p.price && <span className="text-[14px] line-through text-[var(--hc-muted)] tabular-nums">{vnd(p.old)}</span>}
          </div>
          {p.desc && <p className="text-[14px] mt-2 leading-relaxed">{p.desc}</p>}
          {sized && (
            <div className="grid grid-cols-3 gap-2 mt-4" role="radiogroup" aria-label="Kích thước">
              {s.size_options.map((o) => {
                const on = o.label === pick.size;
                return (
                  <button key={o.label} role="radio" aria-checked={on} onClick={() => setSize(o.label)}
                    className={"rounded-xl border py-2 px-1 text-center " + (on ? "border-[var(--hc-primary)] bg-[var(--hc-primary-soft)]" : "border-[var(--hc-line)] bg-white")}>
                    <div className={"text-[14px] font-semibold " + (on ? "text-[var(--hc-primary)]" : "text-[var(--hc-ink)]")}>{o.label}</div>
                    {o.people && <div className="text-[12px]">{o.people}</div>}
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex items-center justify-between mt-4">
            <span className="text-[14px] font-semibold text-[var(--hc-ink)]">Số lượng</span>
            <div className="tile rounded-xl px-1"><QtyControl value={qty} onChange={setQty} /></div>
          </div>
        </div>
      </Scroll>
      <div className="shrink-0 px-4 pt-3 safe-b-bar bg-white/95 border-t border-[var(--hc-line)] grid grid-cols-2 gap-2">
        <button className="btn btn-outline h-12 px-3" onClick={add}><Icon name="cart" size={18} /> Thêm vào giỏ</button>
        <button className="btn btn-primary h-12 px-3" onClick={() => { add(); go("/app/gio-hang"); }}>Đặt ngay</button>
      </div>
    </>
  );
}

function CartScreen({ cart, setCart, count }) {
  const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0);
  return (
    <>
      <div className="px-2 h-14 flex items-center gap-1 shrink-0">
        <BackBtn />
        <h1 className="text-[18px] font-bold text-[var(--hc-ink)]">Giỏ hàng ({cart.length})</h1>
      </div>
      <Scroll className="px-4 pb-5">
        {cart.length === 0 ? (
          <div className="pt-6"><EmptyCart cta={<Link to="/app" className="btn btn-primary mt-5">Xem các mẫu bánh</Link>} /></div>
        ) : (
          <>
            <div className="grid gap-3">
              {cart.map((it, i) => (
                <div key={it.id + it.size} className="tile rounded-2xl p-2.5 flex gap-3">
                  <Img src={it.img} alt={it.name} className="w-20 h-20 rounded-xl" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-[var(--hc-ink)] truncate">{it.name}</div>
                        {it.size !== "Tiêu chuẩn" && <div className="text-[13px] text-[var(--hc-muted)]">{it.size}</div>}
                      </div>
                      <button onClick={() => setCart((c) => c.filter((_, j) => j !== i))} className="w-9 h-9 -mr-1 -mt-1 grid place-items-center rounded-lg text-[var(--hc-muted)]" aria-label={"Xoá " + it.name}><Icon name="trash" size={17} /></button>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="price text-[15px]">{vnd(it.price)}</span>
                      <QtyControl value={it.qty} small onChange={(q) => setCart((c) => c.map((x, j) => (j === i ? { ...x, qty: q } : x)))} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="tile rounded-2xl p-4 mt-4"><Totals subtotal={subtotal} big={false} /></div>
            <p className="text-[13px] text-[var(--hc-muted)] mt-2 px-1">Phí giao bánh, nến và bộ dao dĩa tính ở bước thanh toán.</p>
            <Link to="/app/thanh-toan" className="btn btn-primary w-full h-12 mt-4">
              Tiến hành thanh toán <Icon name="right" size={18} />
            </Link>
          </>
        )}
      </Scroll>
      <TabBar active={2} count={count} />
    </>
  );
}

/* ---------- Đăng nhập / đăng ký: một màn, hai chế độ, nút gạt trượt ---------- */
const AUTH = {
  login: { greet: "Chào mừng trở lại", title: "Đăng nhập", img: IMG.weddingNaked },
  register: { greet: "Rất vui được làm quen", title: "Tạo tài khoản", img: IMG.pink },
};

function MField({ id, label, error, aside, children }) {
  return (
    <div className="grid gap-1.5">
      <div className="flex items-end justify-between">
        <label htmlFor={id} className="text-[14px] font-medium text-[var(--hc-ink)]">{label}</label>
        {aside}
      </div>
      {children}
      {error && <p id={id + "-err"} className="text-[13px] text-[var(--hc-danger)] auth-msg">{error}</p>}
    </div>
  );
}

function MPassword({ id, value, onChange, error, autoComplete, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input id={id} className={"field h-12 text-[16px] pr-12 " + (error ? "border-[var(--hc-danger)]" : "")} type={show ? "text" : "password"}
        value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} placeholder={placeholder}
        aria-invalid={!!error} aria-describedby={error ? id + "-err" : undefined} />
      <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-0.5 top-0.5 w-11 h-11 grid place-items-center rounded-lg text-[var(--hc-muted)]" aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"} aria-pressed={show}>
        <Icon name={show ? "eyeOff" : "eye"} size={19} />
      </button>
    </span>
  );
}

/* Màn kết quả: tích xanh hoặc hộp thư, chữ viết tay, tiêu đề, nút ở đáy */
function MResult({ icon = "check", script, title, children, actions }) {
  return (
    <>
      <div className="px-2 h-14 flex items-center shrink-0"><BackBtn /></div>
      <div className="flex-1 px-6 flex flex-col items-center text-center overflow-y-auto no-scrollbar safe-b-page auth-swap">
        <div className="relative w-24 h-24 mt-10 shrink-0">
          <span className="absolute inset-0 rounded-full bg-[var(--hc-primary)] opacity-15 auth-ring" />
          <span className="relative w-24 h-24 rounded-full bg-[var(--hc-primary)] text-white grid place-items-center"><Icon name={icon} size={icon === "check" ? 44 : 38} strokeWidth={icon === "check" ? 2.6 : 2} /></span>
        </div>
        <div className="font-script text-[24px] text-[var(--hc-primary)] mt-8">{script}</div>
        <h1 className="text-[22px] font-bold text-[var(--hc-ink)] mt-1">{title}</h1>
        <div className="text-[15px] mt-2">{children}</div>
        <div className="w-full grid gap-2.5 mt-auto pt-8">{actions}</div>
      </div>
    </>
  );
}

function AuthScreen({ initial, count }) {
  const me = useAccount();
  const [mode, setMode] = useState(initial);
  const [f, setF] = useState({ id: "", password: "", name: "", phone: "", email: "", newPassword: "", agree: false });
  const [errors, setErrors] = useState({});
  const [note, setNote] = useState(null); // { text, ok, unconfirmed }
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null); // login | register | confirm
  const c = AUTH[mode];
  const set = (k, ek = k) => (v) => { setF((s) => ({ ...s, [k]: v })); if (errors[ek]) setErrors((e) => ({ ...e, [ek]: undefined })); setNote(null); };
  const switchMode = (m) => { if (m === mode) return; setMode(m); setErrors({}); setNote(null); setDone(null); if (/dang-(nhap|ky)/.test(location.hash)) replace(m === "login" ? "/app/dang-nhap" : "/app/dang-ky"); };
  useEffect(() => { if (initial !== mode) { setMode(initial); setErrors({}); } setDone(null); setNote(null); }, [initial]);

  const submit = async (e) => {
    e.preventDefault();
    const err = mode === "login" ? validateLogin(f) : validateRegister({ ...f, password: f.newPassword });
    setErrors(err); setNote(null);
    const first = Object.keys(err)[0];
    if (first) { document.getElementById("m-" + (mode === "register" && first === "password" ? "newPassword" : first))?.focus(); return; }
    setBusy(true);
    try {
      if (mode === "login") { await account.signIn(f.id, f.password); setDone("login"); }
      else { const r = await account.signUp({ name: f.name, phone: f.phone, email: f.email, password: f.newPassword }); setDone(r.needConfirm ? "confirm" : "register"); }
    } catch (x) {
      if (mode === "register" && (x.field === "email" || x.field === "password")) setErrors({ [x.field]: x.message });
      else setNote({ text: x.message, unconfirmed: x.unconfirmed });
    }
    setBusy(false);
  };
  const forgot = async () => {
    if (!validEmail(f.id)) { setErrors({ id: "Nhập email ở ô trên rồi bấm Quên mật khẩu, tiệm gửi link đặt lại" }); document.getElementById("m-id")?.focus(); return; }
    setBusy(true);
    try { await account.forgot(f.id); setNote({ ok: true, text: "Đã gửi link đặt lại mật khẩu tới " + f.id.trim() + ". Mở email trên máy này để đặt mật khẩu mới." }); }
    catch (x) { setNote({ text: x.message }); }
    setBusy(false);
  };
  const resend = async () => {
    setBusy(true);
    try { await account.resend(mode === "login" ? f.id : f.email); setNote({ ok: true, text: "Đã gửi lại email kích hoạt." }); }
    catch (x) { setNote({ text: x.message }); }
    setBusy(false);
  };
  const cls = (k) => "field h-12 text-[16px] " + (errors[k] ? "border-[var(--hc-danger)]" : "");
  const aria = (k) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? "m-" + k + "-err" : undefined });

  if (!me.ready) return <div className="flex-1 grid place-items-center"><Loader label="Đang kiểm tra tài khoản" /></div>;
  if (done === "login" || done === "register")
    return (
      <MResult script={done === "login" ? "Xin chào" + (me.user ? ", " + me.user.name.trim().split(/\s+/).pop() : "") + "!" : "Chào mừng thành viên mới!"}
        title={done === "login" ? "Đăng nhập thành công" : "Tạo tài khoản thành công"}
        actions={<>
          <button type="button" onClick={goBack} className="btn btn-primary w-full h-12">Tiếp tục <Icon name="right" size={18} /></button>
          <button type="button" onClick={() => setDone(null)} className="btn btn-ghost w-full h-12">Xem tài khoản</button>
        </>}>
        {done === "login" ? "Giỏ hàng và thông tin giao bánh đã sẵn sàng." : "Từ giờ đặt bánh không phải nhập lại tên và số điện thoại."}
      </MResult>
    );
  if (done === "confirm")
    return (
      <MResult icon="inbox" script="Sắp xong rồi!" title="Kiểm tra hộp thư"
        actions={<>
          {note && <p role="status" className={"text-[14px] auth-msg " + (note.ok ? "text-[var(--hc-ink)]" : "text-[var(--hc-danger)]")}>{note.text}</p>}
          <button type="button" onClick={() => switchMode("login")} className="btn btn-primary w-full h-12">Đã kích hoạt, đăng nhập</button>
          <button type="button" onClick={resend} disabled={busy} aria-busy={busy} className="btn btn-ghost w-full h-12"><span>Gửi lại email</span></button>
        </>}>
        Tiệm đã gửi link kích hoạt tới <strong className="font-semibold text-[var(--hc-ink)] break-all">{f.email.trim()}</strong>. Bấm link trong email, rồi quay lại app và đăng nhập.
      </MResult>
    );
  if (me.user) return <WebScreen title="Tài khoản" tab={3} count={count}><AccountPage /></WebScreen>;

  return (
    <>
      <div className="px-2 h-14 flex items-center justify-between shrink-0">
        <BackBtn />
        <Logo size="sm" tagline={false} />
        <span className="w-11" />
      </div>
      <div className="flex-1 px-5 overflow-y-auto no-scrollbar safe-b-page">
        {/* Ảnh vòm nhỏ, cùng kiểu với bản web */}
        <div className="relative mx-auto w-[150px] h-[176px] mt-1">
          <div className="absolute inset-0 glass rounded-t-[999px] rounded-b-[28px] p-1.5">
            <div className="relative h-full rounded-t-[999px] rounded-b-[22px] overflow-hidden">
              <Img key={mode} src={c.img} alt="" className="absolute inset-0 w-full h-full auth-swap" />
            </div>
          </div>
          <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 glass rounded-full h-8 px-3 inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-semibold text-[var(--hc-ink)]">
            <Icon name="heart" size={14} className="text-[var(--hc-primary)]" />4,9 · 1.240 đánh giá
          </span>
        </div>

        <div key={mode} className="text-center mt-7 auth-swap">
          <div className="font-script text-[22px] text-[var(--hc-primary)] leading-none">{c.greet}</div>
          <h1 className="text-[22px] font-bold text-[var(--hc-ink)] mt-1.5">{c.title}</h1>
        </div>

        <div role="tablist" aria-label="Chọn đăng nhập hoặc đăng ký" className="relative grid grid-cols-2 p-1 rounded-2xl bg-[var(--hc-primary-soft)] mt-5">
          <span aria-hidden="true" className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-xl bg-white shadow-[0_6px_16px_-8px_rgba(21,91,196,.6)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]" style={{ transform: mode === "register" ? "translateX(100%)" : "none" }} />
          {[["login", "Đăng nhập"], ["register", "Đăng ký"]].map(([m, t]) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => switchMode(m)} className={"relative h-11 rounded-xl text-[15px] font-semibold transition-colors " + (mode === m ? "text-[var(--hc-primary)]" : "text-[var(--hc-muted)]")}>{t}</button>
          ))}
        </div>

        <form key={"f" + mode} onSubmit={submit} noValidate className="grid gap-3.5 mt-5 auth-swap">
          {mode === "login" ? (
            <>
              <MField id="m-id" label="Email" error={errors.id}>
                <input id="m-id" type="email" className={cls("id")} {...aria("id")} value={f.id} onChange={(e) => set("id")(e.target.value)} inputMode="email" autoComplete="username" placeholder="ten@email.com" />
              </MField>
              <MField id="m-password" label="Mật khẩu" error={errors.password}
                aside={<button type="button" onClick={forgot} className="h-8 inline-flex items-center text-[13px] font-semibold text-[var(--hc-primary)]">Quên mật khẩu?</button>}>
                <MPassword id="m-password" value={f.password} onChange={set("password")} error={errors.password} autoComplete="current-password" placeholder="Nhập mật khẩu" />
              </MField>
            </>
          ) : (
            <>
              <MField id="m-name" label="Họ và tên" error={errors.name}>
                <input id="m-name" className={cls("name")} {...aria("name")} value={f.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" placeholder="Nguyễn Thị Phương Thảo" />
              </MField>
              <MField id="m-email" label="Email" error={errors.email}>
                <input id="m-email" type="email" className={cls("email")} {...aria("email")} value={f.email} onChange={(e) => set("email")(e.target.value)} inputMode="email" autoComplete="email" placeholder="ten@email.com" />
              </MField>
              <MField id="m-phone" label="Số điện thoại" error={errors.phone}>
                <input id="m-phone" className={cls("phone")} {...aria("phone")} value={f.phone} onChange={(e) => set("phone")(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="0912 345 678" />
              </MField>
              <MField id="m-newPassword" label="Mật khẩu" error={errors.password}>
                <MPassword id="m-newPassword" value={f.newPassword} onChange={set("newPassword", "password")} error={errors.password} autoComplete="new-password" placeholder="Ít nhất 8 ký tự" />
              </MField>
              <label className="flex items-start gap-3 min-h-[44px] py-1 text-[14px]">
                <input id="m-agree" type="checkbox" checked={f.agree} onChange={(e) => set("agree")(e.target.checked)} {...aria("agree")} className="mt-0.5 w-5 h-5 shrink-0 accent-[#155bc4]" />
                <span>Tôi đồng ý với <Link to="/app/chinh-sach-bao-mat" className="font-semibold text-[var(--hc-primary)] underline">Chính sách quyền riêng tư</Link> của Hảo Cake.</span>
              </label>
              {errors.agree && <p id="m-agree-err" className="-mt-2 text-[13px] text-[var(--hc-danger)] auth-msg">{errors.agree}</p>}
            </>
          )}
          {note && (
            <div role={note.ok ? "status" : "alert"} className={"auth-msg rounded-xl px-4 py-3 text-[14px] " + (note.ok ? "bg-[var(--hc-primary-soft)] text-[var(--hc-ink)]" : "bg-[var(--hc-danger-bg)] text-[var(--hc-danger)]")}>
              {note.text}
              {note.unconfirmed && <button type="button" onClick={resend} className="block font-semibold underline mt-1 h-8">Gửi lại email kích hoạt</button>}
            </div>
          )}
          <button className="btn btn-primary w-full h-12 mt-1" disabled={busy} aria-busy={busy}>
            <span>{mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}</span>
          </button>
        </form>

        <p className="text-center text-[14px] mt-5">
          {mode === "login" ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
          <button type="button" onClick={() => switchMode(mode === "login" ? "register" : "login")} className="font-semibold text-[var(--hc-primary)] h-11">{mode === "login" ? "Đăng ký ngay" : "Đăng nhập"}</button>
        </p>
      </div>
    </>
  );
}

/* ---------- Danh sách màn bên cạnh khung máy, chỉ hiện trên màn rộng ---------- */
const SCREENS = [
  ["/app", "Trang chủ"],
  ["/app/danh-muc", "Danh mục"],
  ["/app/san-pham/1", "Chi tiết sản phẩm"],
  ["/app/gio-hang", "Giỏ hàng"],
  ["/app/thanh-toan", "Thanh toán"],
  ["/app/tra-cuu-don", "Tra cứu đơn"],
  ["/app/tai-khoan", "Đăng nhập / Tài khoản"],
];

// Giỏ hàng lưu trong máy (cùng chỗ với web), mở lại app vẫn còn
const CART_KEY = "hc-cart-v1";
const readCart = () => { try { const v = JSON.parse(localStorage.getItem(CART_KEY)); return Array.isArray(v) ? v : []; } catch { return []; } };

export default function MobileApp({ path, standalone = false }) {
  const settings = useSettings();
  const [cart, setCart] = useState(readCart);
  useEffect(() => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* bỏ qua */ } }, [cart]);
  const count = cart.reduce((s, it) => s + it.qty, 0);
  const onAdd = (p, size, qty = 1) => {
    if (!size) ({ item: p, size } = sizedItem(p, settings)); // bấm nhanh dấu +: cỡ mặc định
    setCart((c) => {
      const i = c.findIndex((x) => x.id === p.id && x.size === size);
      if (i >= 0) return c.map((x, j) => (j === i ? { ...x, qty: x.qty + qty } : x));
      return [...c, { ...p, size, qty }];
    });
  };

  // Nút Back của Android: lùi một màn; đang ở trang chủ thì thoát app
  useEffect(() => {
    if (!standalone) return;
    let off;
    import("@capacitor/app").then(({ App }) => {
      const h = App.addListener("backButton", () => {
        const at = location.hash.replace(/^#/, "");
        if (at && at !== "/" && at !== "/app" && history.length > 1) history.back();
        else App.exitApp();
      });
      off = () => h.then((x) => x.remove());
    }).catch(() => { /* chạy trên trình duyệt: không có plugin */ });
    return () => off?.();
  }, [standalone]);

  // Bản app: đường dẫn của web (#/don-hang/…, #/thanh-toan…) cũng mở trong app, cùng chỗ với #/app/…
  const sub = (path.replace(/^\/app(?=\/|$|\?)/, "") || "/");
  const base = sub.split("?")[0];
  const at = (r) => base === r || base.startsWith(r + "/");
  const m = base.match(/^\/san-pham\/(\d+)/);
  const o = base.match(/^\/don-hang\/([\w-]+)/);
  const c = base.match(/^\/danh-muc(?:\/([\w-]+))?/);
  const d = base.match(/^\/dip\/([\w-]+)/);
  const q = base.match(/^\/tim-kiem\/(.+)/);
  const web = (title, el, tab = -1, onBack) => <WebScreen key={base} title={title} tab={tab} count={count} onBack={onBack}>{el}</WebScreen>;

  let screen, current = "/app" + (base === "/" ? "" : base);
  if (m) { screen = <DetailScreen key={m[1]} id={Number(m[1])} onAdd={onAdd} count={count} />; current = "/app/san-pham/1"; }
  else if (at("/gio-hang")) screen = <CartScreen cart={cart} setCart={setCart} count={count} />;
  else if (at("/thanh-toan")) screen = web("Thanh toán", <CheckoutPage cart={cart} setCart={setCart} onDone={() => setCart([])} />);
  else if (o) {
    // Vừa đặt xong: quay lại thì về trang chủ (màn thanh toán lúc này đã trống giỏ)
    const fresh = sessionStorage.getItem("hc-just-placed") === normCode(o[1]);
    screen = web("Đơn hàng", <OrderPage key={o[1]} code={normCode(o[1])} />, 3, fresh ? () => go("/app") : undefined);
  }
  else if (at("/tra-cuu-don")) screen = web("Tra cứu đơn hàng", <LookupPage />, 3);
  else if (c) { screen = web("Danh mục", <CategoryPage key={c[1] || "all"} slug={c[1]} onAdd={(p) => onAdd(p)} />, 1); current = "/app/danh-muc"; }
  else if (d) screen = web("Bánh theo dịp", <CategoryPage key={"dip-" + d[1]} occasion={d[1]} onAdd={(p) => onAdd(p)} />, 1);
  else if (q) screen = web("Tìm kiếm", <CategoryPage key={"q-" + q[1]} query={decodeURIComponent(q[1])} onAdd={(p) => onAdd(p)} />, 1);
  else if (at("/dat-banh")) screen = web("Đặt bánh theo mẫu", <CustomOrderPage />);
  else if (at("/lien-he")) screen = web("Liên hệ", <ContactPage />);
  else if (at("/gioi-thieu")) screen = web("Giới thiệu", <AboutPage />);
  else if (at("/chinh-sach-bao-mat")) screen = web("Quyền riêng tư", <PrivacyPage />);
  else if (at("/xoa-tai-khoan")) screen = web("Xoá tài khoản", <DeleteAccountPage done={sub.includes("?xong")} />);
  else if (at("/dang-nhap") || at("/dang-ky") || at("/tai-khoan") || at("/dat-lai-mat-khau")) {
    screen = <AuthScreen initial={at("/dang-ky") ? "register" : "login"} count={count} />; current = "/app/tai-khoan";
  } else { screen = <HomeScreen onAdd={onAdd} count={count} />; current = "/app"; }

  // Bản đóng gói lên store: tràn màn hình, chừa vùng tai thỏ và thanh home của máy thật
  if (standalone)
    return (
      <div className="h-[100dvh] flex flex-col overflow-hidden bg-gradient-to-b from-[#f3f8ff] to-[#e6f0ff] safe-t safe-x">
        <div className="app-screen flex-1 min-h-0 flex flex-col">{screen}</div>
      </div>
    );

  return (
    <div className="min-h-screen sm:py-10 sm:px-6 flex justify-center items-start gap-12">
      <aside className="hidden lg:block w-64 pt-10">
        <Logo />
        <h1 className="text-[22px] font-bold text-[var(--hc-ink)] mt-8">App mobile</h1>
        <p className="text-[14px] mt-1">Bấm thử trong khung máy, hoặc chọn màn:</p>
        <nav className="grid gap-1 mt-4">
          {SCREENS.map(([to, label]) => (
            <Link key={to} to={to} className={"h-10 px-3 rounded-xl flex items-center text-[14px] font-medium " + (current === to ? "bg-white text-[var(--hc-primary)] shadow-[0_6px_16px_-10px_rgba(21,91,196,.55)]" : "text-[var(--hc-ink)] hover:bg-white/60 hover:translate-x-1") + " transition-all duration-300"}>
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="w-full h-[100dvh] sm:w-[390px] sm:h-[844px] sm:rounded-[48px] sm:p-2.5 sm:bg-white sm:shadow-[0_30px_60px_-30px_rgba(21,91,196,.7)] sm:border sm:border-white shrink-0">
        <div className="relative h-full sm:rounded-[40px] overflow-hidden bg-gradient-to-b from-[#f3f8ff] to-[#e6f0ff] flex flex-col">
          <StatusBar />
          <div className="app-screen flex-1 min-h-0 flex flex-col">{screen}</div>
        </div>
      </div>
    </div>
  );
}
