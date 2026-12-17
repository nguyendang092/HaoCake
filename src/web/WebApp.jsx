import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon, Logo, CupcakeMark, Img } from "../shared/ui";
import { FEATURES } from "../shared/commerce";
import { CATEGORIES, CATEGORY_GROUPS, OCCASIONS, SHOP } from "../shared/data";
import { Link, go } from "../router";
import { useAccount } from "../shared/account";
import { normCode } from "../shared/orders";
import HomePage from "./HomePage";
import ProductPage from "./ProductPage";
import CartPage from "./CartPage";
import CheckoutPage from "./CheckoutPage";
import CategoryPage from "./CategoryPage";
import CustomOrderPage from "./CustomOrderPage";
import AuthPage from "./AuthPage";
import AccountPage from "./AccountPage";
import OrderPage, { LookupPage } from "./OrderPage";
import AboutPage from "./AboutPage";
import ContactPage from "./ContactPage";
import { PrivacyPage, DeleteAccountPage } from "./PolicyPage";

const NAV = [
  ["/", "Trang chủ"],
  ["/danh-muc", "Danh mục"],
  ["/dat-banh", "Đặt bánh theo yêu cầu"],
  ["/gioi-thieu", "Giới thiệu"],
  ["/lien-he", "Liên hệ"],
];
const isOn = (to, path) => (to === "/" ? path === "/" : path.startsWith(to) || (to === "/danh-muc" && path.startsWith("/dip")));
const navCls = (on) => "nav-link px-3 h-9 inline-flex items-center gap-1 rounded-lg " + (on ? "text-[var(--hc-primary)] bg-white/70" : "text-[var(--hc-ink)] hover:text-[var(--hc-primary)] hover:bg-white/50");

function CategoryMenu() {
  return (
    <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity duration-150 absolute left-0 top-full pt-2 z-50">
      <div className="w-[640px] rounded-2xl bg-white border border-[var(--hc-line)] shadow-[0_16px_40px_-16px_rgba(21,91,196,.45)] p-4 grid grid-cols-[1fr_1fr_180px] gap-4">
        {CATEGORY_GROUPS.map(([g, gName]) => (
          <div key={g}>
            <div className="text-[12px] font-semibold uppercase tracking-wide text-[var(--hc-muted)] px-2 mb-1">{gName}</div>
            {CATEGORIES.filter((c) => c.group === g).map((c) => (
              <Link key={c.slug} to={"/danh-muc/" + c.slug} className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-[var(--hc-primary-soft)]">
                <Img src={c.img} alt="" className="w-9 h-9 rounded-lg shrink-0" />
                <span className="text-[14px] font-medium text-[var(--hc-ink)] whitespace-normal">{c.name}</span>
              </Link>
            ))}
          </div>
        ))}
        <div className="border-l border-[var(--hc-line)] pl-4">
          <div className="text-[12px] font-semibold uppercase tracking-wide text-[var(--hc-muted)] mb-1">Theo dịp</div>
          {OCCASIONS.map((o) => (
            <Link key={o.slug} to={"/dip/" + o.slug} className="flex items-center gap-2 h-9 px-2 rounded-lg text-[14px] text-[var(--hc-ink)] hover:bg-[var(--hc-primary-soft)]">
              <Icon name={o.icon} size={15} className="text-[var(--hc-primary)]" />{o.name}
            </Link>
          ))}
          <Link to="/danh-muc" className="flex items-center gap-1 h-9 px-2 mt-1 text-[14px] font-semibold text-[var(--hc-primary)]">Xem tất cả <Icon name="right" size={15} /></Link>
        </div>
      </div>
    </div>
  );
}

function Search({ className = "", onDone }) {
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      className={"flex items-center gap-2 h-10 px-3 rounded-xl bg-white border border-[var(--hc-line-strong)] text-[var(--hc-muted)] transition-[border-color,box-shadow] duration-200 hover:border-[#5878b0] focus-within:border-[var(--hc-primary)] focus-within:shadow-[0_0_0_3px_rgba(21,91,196,.15)] " + className}
      onSubmit={(e) => { e.preventDefault(); if (q.trim()) { go("/tim-kiem/" + encodeURIComponent(q.trim())); onDone?.(); } }}
    >
      <input className="flex-1 min-w-0 bg-transparent text-[14px] outline-none text-[var(--hc-ink)]" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm kiếm bánh…" aria-label="Tìm kiếm bánh" />
      <button aria-label="Tìm" className="-mr-2 w-10 h-10 grid place-items-center rounded-lg hover:text-[var(--hc-primary)] transition-colors"><Icon name="search" size={17} /></button>
    </form>
  );
}

function MobileMenu({ path, onClose }) {
  const { user } = useAccount();
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
      <button className="absolute inset-0 bg-[#0e2a5e]/40" onClick={onClose} aria-label="Đóng menu" />
      <div className="absolute right-0 top-0 h-full w-[86%] max-w-sm bg-white shadow-[0_30px_60px_-30px_rgba(21,91,196,.7)] flex flex-col overflow-y-auto">
        <div className="h-[72px] px-4 flex items-center justify-between border-b border-[var(--hc-line)] shrink-0">
          <Logo size="sm" tagline={false} />
          <button onClick={onClose} className="w-11 h-11 grid place-items-center rounded-xl text-[var(--hc-ink)]" aria-label="Đóng menu"><Icon name="x" size={22} /></button>
        </div>
        <div className="p-4 grid gap-4">
          <Search onDone={onClose} />
          <nav className="grid gap-0.5">
            {NAV.map(([to, label]) => (
              <Link key={to} to={to} onClick={onClose} className={"h-12 px-3 rounded-xl flex items-center text-[15px] font-medium " + (isOn(to, path) ? "bg-[var(--hc-primary-soft)] text-[var(--hc-primary)]" : "text-[var(--hc-ink)]")}>{label}</Link>
            ))}
          </nav>
          <div>
            <div className="text-[12px] font-semibold uppercase tracking-wide text-[var(--hc-muted)] px-3 mb-1">Loại bánh</div>
            <div className="grid grid-cols-2 gap-1">
              {CATEGORIES.map((c) => (
                <Link key={c.slug} to={"/danh-muc/" + c.slug} onClick={onClose} className="min-h-[44px] px-3 py-2 rounded-xl flex items-center text-[14px] text-[var(--hc-ink)] hover:bg-[var(--hc-primary-soft)]">{c.name}</Link>
              ))}
            </div>
          </div>
          <Link to="/tra-cuu-don" onClick={onClose} className="btn btn-soft btn-lg w-full"><Icon name="search" size={18} />Tra cứu đơn hàng</Link>
          {user ? (
            <Link to="/tai-khoan" onClick={onClose} className="btn btn-outline btn-lg w-full"><Icon name="user" size={18} />Tài khoản của {user.name.trim().split(/\s+/).pop()}</Link>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link to="/dang-nhap" onClick={onClose} className="btn btn-outline btn-lg">Đăng nhập</Link>
              <Link to="/dang-ky" onClick={onClose} className="btn btn-soft btn-lg">Đăng ký</Link>
            </div>
          )}
          <a href={"tel:" + SHOP.tel} className="btn btn-primary btn-lg w-full"><Icon name="phone" size={18} />Gọi {SHOP.phone}</a>
        </div>
      </div>
    </div>
  );
}

function Header({ path, count }) {
  const [open, setOpen] = useState(false);
  const { user } = useAccount();
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="site-header sticky top-0 z-40 bg-white/65 backdrop-blur-xl border-b border-white/80 shadow-[0_8px_24px_-20px_rgba(21,91,196,.6)]">
      <div className="wrap h-[72px] flex items-center gap-5">
        <Link to="/" aria-label="Hảo Cake, về trang chủ"><Logo size="sm" /></Link>
        <nav className="hidden lg:flex items-center gap-0.5 text-[14px] font-medium whitespace-nowrap">
          {NAV.map(([to, label]) =>
            to === "/danh-muc" ? (
              <div key={to} className="relative group">
                <Link to={to} aria-haspopup="true" aria-current={isOn(to, path) ? "page" : undefined} className={navCls(isOn(to, path))}>{label}<Icon name="chevDown" size={14} /></Link>
                <CategoryMenu />
              </div>
            ) : (
              <Link key={to} to={to} aria-current={isOn(to, path) ? "page" : undefined} className={navCls(isOn(to, path))}>{label}</Link>
            )
          )}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <Search className="hidden xl:flex w-56 2xl:w-80" />
          <Link to="/gio-hang" className="relative w-11 h-11 grid place-items-center rounded-xl text-[var(--hc-ink)] hover:bg-[#d3e4fd]" aria-label={"Giỏ hàng, " + count + " sản phẩm"}>
            <Icon name="cart" size={21} />
            {count > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--hc-danger)] text-white text-[11px] font-bold grid place-items-center tabular-nums">{count}</span>
            )}
          </Link>
          {user ? (
            <Link to="/tai-khoan" className="hidden sm:grid w-11 h-11 place-items-center rounded-xl hover:bg-[#d3e4fd] transition-colors" aria-label={"Tài khoản của " + user.name}>
              <span className="w-8 h-8 rounded-full bg-[var(--hc-primary)] text-white grid place-items-center text-[14px] font-bold">{user.name.trim().charAt(0).toUpperCase()}</span>
            </Link>
          ) : (
            <Link to="/dang-nhap" className="hidden sm:grid w-11 h-11 place-items-center rounded-xl text-[var(--hc-ink)] hover:bg-[#d3e4fd] transition-colors" aria-label="Đăng nhập hoặc đăng ký">
              <Icon name="user" size={21} />
            </Link>
          )}
          <button onClick={() => setOpen(true)} className="lg:hidden w-11 h-11 grid place-items-center rounded-xl text-[var(--hc-ink)] hover:bg-[#d3e4fd]" aria-label="Mở menu" aria-expanded={open}>
            <Icon name="menu" size={22} />
          </button>
        </div>
      </div>
      {/* Portal ra body: header có backdrop-filter nên fixed bên trong bị giới hạn trong header */}
      {open && createPortal(<MobileMenu path={path} onClose={() => setOpen(false)} />, document.body)}
    </header>
  );
}

function Footer() {
  const col = "text-[14px] font-semibold uppercase tracking-wide text-[var(--hc-muted)] mb-3";
  const lnk = "block py-1.5 text-[14px] text-[var(--hc-ink)] hover:text-[var(--hc-primary)]";
  return (
    <footer className="mt-16 bg-white/60 backdrop-blur-md border-t border-white/80">
      <div className="wrap py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-2"><CupcakeMark size={34} className="text-[var(--hc-primary)]" /><span className="font-logo text-[34px] text-[var(--hc-ink)] leading-none">Hảo Cake</span></div>
          <p className="font-script text-[22px] text-[var(--hc-primary)] mt-2">Ngọt ngào lan toả yêu thương</p>
          <ul className="grid gap-2 mt-4 text-[14px] font-medium text-[var(--hc-ink)]">
            {[FEATURES[1], FEATURES[0], FEATURES[3]].map((f) => (
              <li key={f.t} className="flex items-center gap-2"><Icon name={f.icon} size={18} className="text-[var(--hc-primary)]" />{f.t}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className={col}>Bánh kem</h2>
          {CATEGORIES.filter((c) => c.group === "cake").slice(0, 6).map((c) => <Link key={c.slug} to={"/danh-muc/" + c.slug} className={lnk}>{c.name}</Link>)}
        </div>
        <div>
          <h2 className={col}>Hảo Cake</h2>
          <Link to="/gioi-thieu" className={lnk}>Giới thiệu</Link>
          <Link to="/dat-banh" className={lnk}>Đặt bánh theo yêu cầu</Link>
          <Link to="/tra-cuu-don" className={lnk}>Tra cứu đơn hàng</Link>
          <Link to="/danh-muc" className={lnk}>Tất cả các loại bánh</Link>
          <Link to="/lien-he" className={lnk}>Liên hệ & câu hỏi thường gặp</Link>
        </div>
        <div>
          <h2 className={col}>Liên hệ</h2>
          <ul className="grid gap-3 text-[14px]">
            <li className="flex gap-2.5"><Icon name="pin" size={18} className="text-[var(--hc-primary)] mt-0.5" /><span className="text-[var(--hc-ink)]">{SHOP.address}</span></li>
            <li className="flex gap-2.5"><Icon name="phone" size={18} className="text-[var(--hc-primary)] mt-0.5" /><a href={"tel:" + SHOP.tel} className="inline-block py-1 -my-1 text-[var(--hc-ink)] font-semibold tabular-nums hover:text-[var(--hc-primary)]">{SHOP.phone}</a></li>
            <li className="flex gap-2.5"><Icon name="calendar" size={18} className="text-[var(--hc-primary)] mt-0.5" /><span className="text-[var(--hc-ink)]">{SHOP.hours}</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[var(--hc-line)]">
        <div className="wrap py-4 text-[13px] flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <span>© 2026 Hảo Cake. Bánh ngon chuẩn gu, yêu thương trao đủ.</span>
          <span className="flex gap-4">
            <Link to="/chinh-sach-bao-mat" className="py-1.5 hover:text-[var(--hc-primary)]">Chính sách quyền riêng tư</Link>
            <Link to="/xoa-tai-khoan" className="py-1.5 hover:text-[var(--hc-primary)]">Xoá tài khoản</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

const CART_KEY = "hc-cart-v1";

export default function WebApp({ path }) {
  // Giỏ hàng giữ trong máy, mở lại trang vẫn còn
  const [cart, setCart] = useState(() => {
    try { const v = JSON.parse(localStorage.getItem(CART_KEY)); return Array.isArray(v) ? v : []; } catch { return []; }
  });
  useEffect(() => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} }, [cart]);
  const count = cart.reduce((s, it) => s + it.qty, 0);

  // Link dạng "/#danh-muc": về trang chủ rồi cuộn tới khối đó
  useEffect(() => {
    const anchor = path.split("#")[1];
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" });
  }, [path]);

  const addToCart = (p, size = "12cm", qty = 1) =>
    setCart((c) => {
      const i = c.findIndex((x) => x.id === p.id && x.size === size);
      if (i >= 0) return c.map((x, j) => (j === i ? { ...x, qty: x.qty + qty } : x));
      return [...c, { ...p, size, qty }];
    });

  // Khối nằm dưới màn hình đầu hiện dần khi cuộn tới
  const base = path.split("#")[0];
  const mainRef = useRef(null);
  useEffect(() => {
    const main = mainRef.current;
    if (!main || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    main.querySelectorAll("section").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight * 0.92) { el.classList.add("reveal"); io.observe(el); }
    });
    return () => io.disconnect();
  }, [base]);

  // Đăng nhập, đăng ký, tài khoản: trang đứng riêng, không có đầu trang và chân trang của shop
  const auth = { "/dang-nhap": "login", "/dang-ky": "register", "/dat-lai-mat-khau": "reset" }[base];
  if (auth) return <AuthPage initial={auth} />;

  let page;
  const m = path.match(/^\/san-pham\/(\d+)/);
  const c = path.match(/^\/danh-muc(?:\/([\w-]+))?/);
  const d = path.match(/^\/dip\/([\w-]+)/);
  const s = path.match(/^\/tim-kiem\/(.+)/);
  const o = base.match(/^\/don-hang\/([\w-]+)/);
  if (m) page = <ProductPage key={m[1]} id={Number(m[1])} onAdd={addToCart} />;
  else if (c) page = <CategoryPage key={c[1] || "all"} slug={c[1]} onAdd={addToCart} />;
  else if (d) page = <CategoryPage key={"dip-" + d[1]} occasion={d[1]} onAdd={addToCart} />;
  else if (s) page = <CategoryPage key={"q-" + s[1]} query={decodeURIComponent(s[1])} onAdd={addToCart} />;
  else if (path.startsWith("/gio-hang")) page = <CartPage cart={cart} setCart={setCart} />;
  else if (path.startsWith("/thanh-toan")) page = <CheckoutPage cart={cart} setCart={setCart} onDone={() => setCart([])} />;
  else if (o) page = <OrderPage key={o[1]} code={normCode(o[1])} />;
  else if (path.startsWith("/tra-cuu-don")) page = <LookupPage />;
  else if (path.startsWith("/tai-khoan")) page = <AccountPage />;
  else if (path.startsWith("/dat-banh")) page = <CustomOrderPage />;
  else if (path.startsWith("/gioi-thieu")) page = <AboutPage />;
  else if (path.startsWith("/lien-he")) page = <ContactPage />;
  else if (path.startsWith("/chinh-sach-bao-mat")) page = <PrivacyPage />;
  else if (path.startsWith("/xoa-tai-khoan")) page = <DeleteAccountPage done={base.includes("?xong")} />;
  else page = <HomePage onAdd={addToCart} />;

  return (
    <div className="min-h-screen flex flex-col">
      <Header path={path} count={count} />
      <div key={"bar" + base} className="route-bar" aria-hidden="true" />
      <main key={base} ref={mainRef} className="flex-1 page-enter">{page}</main>
      <Footer />
    </div>
  );
}
