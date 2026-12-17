import React, { useEffect, useState } from "react";
import { Icon, Logo, Loader, vnd } from "../shared/ui";
import { REVENUE, CATEGORY_SHARE } from "../shared/data";
import { adminOrders, adminRequests, normCode, vnNow, fmtDay, fmtDayLong, fmtTime, slotText } from "../shared/orders";
import { OrderBadge, PayBadge } from "../shared/orderUi";
import { Link, go } from "../router";
import { adminAuth } from "../shared/catalog";
import { IS_REMOTE } from "../shared/supabase";
import { ToastProvider } from "./ui";
import ProductsPage from "./ProductsPage";
import ProductEditor from "./ProductEditor";
import CategoriesPage from "./CategoriesPage";
import AdminLogin from "./AdminLogin";
import OrdersPage, { OrderDetail } from "./OrdersPage";
import RequestsPage from "./RequestsPage";
import SettingsPage from "./SettingsPage";

// Mục có đường dẫn là đã làm; mục không có là chưa làm, hiện nhãn "Sắp có"
const MENU = [
  ["home", "Tổng quan", "/admin"], ["box", "Sản phẩm", "/admin/san-pham"], ["grid", "Danh mục", "/admin/danh-muc"],
  ["receipt", "Đơn hàng", "/admin/don-hang"], ["image", "Bánh theo mẫu", "/admin/banh-theo-mau"], ["sliders", "Cài đặt", "/admin/cai-dat"],
  ["users", "Khách hàng"], ["tag", "Khuyến mãi"], ["chart", "Báo cáo"],
];
const activeOf = (path) => MENU.map((m) => m[2]).filter((to) => to && to !== "/admin" && path.startsWith(to))[0] || "/admin";

const short = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",").replace(",0", "") + " tr" : vnd(n));

function LineChart() {
  const W = 520, H = 200, pl = 40, pr = 12, pt = 12, pb = 28;
  const max = 150;
  const x = (i) => pl + (i * (W - pl - pr)) / (REVENUE.length - 1);
  const y = (v) => pt + (1 - v / max) * (H - pt - pb);
  const pts = REVENUE.map((d, i) => `${x(i)},${y(d.v)}`).join(" ");
  const area = `M${x(0)},${y(0)} L${pts.replaceAll(" ", " L")} L${x(REVENUE.length - 1)},${y(0)} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Doanh thu 6 tháng gần nhất, cao nhất tháng 12 với 124,8 triệu đồng">
      <defs>
        <linearGradient id="rev" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#155bc4" stopOpacity=".18" />
          <stop offset="1" stopColor="#155bc4" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 50, 100, 150].map((t) => (
        <g key={t}>
          <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke="#e3ecfa" />
          <text x={pl - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#4d6186">{t === 0 ? "0" : t + "tr"}</text>
        </g>
      ))}
      <path d={area} fill="url(#rev)" />
      <polyline points={pts} fill="none" stroke="#155bc4" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {REVENUE.map((d, i) => (
        <g key={d.m}>
          <circle cx={x(i)} cy={y(d.v)} r={i === REVENUE.length - 1 ? 5 : 3.5} fill="#fff" stroke="#155bc4" strokeWidth="2" />
          <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#4d6186">{d.m}</text>
        </g>
      ))}
      <text x={x(REVENUE.length - 1) - 8} y={y(REVENUE[5].v) - 12} textAnchor="end" fontSize="12" fontWeight="700" fill="#0e2a5e">124,8tr</text>
    </svg>
  );
}

function Donut() {
  const r = 42, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="flex items-center gap-5">
      <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label="Tỉ lệ loại bánh bán chạy" className="shrink-0">
        <g transform="rotate(-90 60 60)">
          {CATEGORY_SHARE.map((s) => {
            const len = (s.pct / 100) * c;
            const el = <circle key={s.name} cx="60" cy="60" r={r} fill="none" stroke={s.color} strokeWidth="16" strokeDasharray={`${len - 2} ${c - len + 2}`} strokeDashoffset={-acc} />;
            acc += len;
            return el;
          })}
        </g>
        <text x="60" y="58" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0e2a5e">856</text>
        <text x="60" y="74" textAnchor="middle" fontSize="10" fill="#4d6186">đơn</text>
      </svg>
      <ul className="grid gap-2.5 text-[13px] flex-1">
        {CATEGORY_SHARE.map((s) => (
          <li key={s.name} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
            <span className="flex-1">{s.name}</span>
            <span className="font-semibold text-[var(--hc-ink)] tabular-nums">{s.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Overview() {
  const [orders, setOrders] = useState(null);
  const [reqs, setReqs] = useState([]);
  const [err, setErr] = useState("");
  const load = () => { setErr(""); Promise.all([adminOrders.list(), adminRequests.list()]).then(([o, r]) => { setOrders(o); setReqs(r); }).catch((e) => setErr(e.message)); };
  useEffect(() => { load(); return adminOrders.subscribe(() => load()); }, []);

  const today = vnNow().slice(0, 10);
  const month = today.slice(0, 7);
  const live = (orders || []).filter((o) => o.status !== "cancelled");
  const todayList = live.filter((o) => o.receive_date === today && o.status !== "completed").sort((a, b) => a.receive_slot.localeCompare(b.receive_slot));
  const kpi = [
    { icon: "calendar", label: "Bánh cần giao / nhận hôm nay", value: String(todayList.length), to: "/admin/don-hang" },
    { icon: "bell", label: "Đơn mới chờ xác nhận", value: String(live.filter((o) => o.status === "new").length), to: "/admin/don-hang" },
    { icon: "card", label: "Khách báo đã chuyển khoản", value: String(live.filter((o) => o.payment_status === "claimed").length), to: "/admin/don-hang" },
    { icon: "image", label: "Bánh theo mẫu chờ báo giá", value: String(reqs.filter((r) => r.quote_status === "new").length), to: "/admin/banh-theo-mau" },
  ];
  const revenue = live.filter((o) => o.status === "completed" && (o.created_at || "").slice(0, 7) === month).reduce((s, o) => s + o.total, 0);

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[13px] text-[var(--hc-muted)]">{fmtDayLong(today)}</div>
          <h1 className="text-[26px] font-bold text-[var(--hc-ink)]">Tổng quan</h1>
        </div>
        <div className="text-right">
          <div className="text-[13px] text-[var(--hc-muted)]">Doanh thu đơn hoàn tất tháng này</div>
          <div className="text-[22px] font-bold text-[var(--hc-ink)] tabular-nums">{orders ? short(revenue) : "…"}</div>
        </div>
      </header>

      {err && <div role="alert" className="rounded-2xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 mt-4 flex flex-wrap items-center gap-3 text-[14px]"><Icon name="alert" size={18} /><span className="flex-1">{err}</span><button onClick={load} className="btn btn-sm bg-white text-[var(--hc-danger)]">Thử lại</button></div>}

      <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-5">
        {kpi.map((k) => (
          <Link key={k.label} to={k.to} className="tile rounded-2xl p-4 flex items-center gap-4 transition-colors hover:border-[#a9c4ee]">
            <span className="w-12 h-12 rounded-2xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center shrink-0"><Icon name={k.icon} size={22} /></span>
            <div className="min-w-0">
              <div className="text-[13px] text-[var(--hc-muted)] line-clamp-2">{k.label}</div>
              {orders ? <div className="text-[24px] font-bold text-[var(--hc-ink)] tabular-nums leading-tight">{k.value}</div> : <div className="skeleton h-7 w-10 mt-1" />}
            </div>
          </Link>
        ))}
      </section>

      <section className="tile rounded-2xl mt-4 overflow-hidden">
        <div className="flex items-center justify-between px-4 h-14">
          <h2 className="text-[15px] font-semibold text-[var(--hc-ink)]">Lịch bánh hôm nay</h2>
          <Link to="/admin/don-hang" className="h-8 text-[13px] font-semibold text-[var(--hc-primary)] inline-flex items-center gap-1">Tất cả đơn <Icon name="right" size={15} /></Link>
        </div>
        {!orders ? <div className="px-4 pb-4 grid gap-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-10 rounded-xl" />)}</div>
          : todayList.length === 0 ? <p className="px-4 pb-5 text-[14px]">Hôm nay chưa có bánh nào cần giao hoặc nhận.</p>
          : (
            <ul className="divide-y divide-[var(--hc-line)] border-t border-[var(--hc-line)]">
              {todayList.map((o) => (
                <li key={o.id}>
                  <Link to={"/admin/don-hang/" + o.order_code} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-[#f5f9ff] transition-colors">
                    <span className="w-[110px] font-semibold text-[var(--hc-primary)] tabular-nums">{slotText(o.receive_slot)}</span>
                    <span className="flex-1 min-w-[160px]"><b className="text-[var(--hc-ink)]">{o.customer_name}</b> <span className="text-[13px] text-[var(--hc-muted)]">· {o.fulfillment === "delivery" ? "Giao " + (o.zone_name || "") : "Nhận tại tiệm"}</span></span>
                    <span className="tabular-nums text-[13px] text-[var(--hc-muted)]">{o.order_code}</span>
                    <OrderBadge status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
      </section>

      <section className="tile rounded-2xl mt-4 overflow-hidden">
        <div className="flex items-center justify-between px-4 h-14">
          <h2 className="text-[15px] font-semibold text-[var(--hc-ink)]">Đơn mới đặt</h2>
          <Link to="/admin/don-hang" className="h-8 text-[13px] font-semibold text-[var(--hc-primary)] inline-flex items-center gap-1">Xem tất cả <Icon name="right" size={15} /></Link>
        </div>
        {orders && orders.length === 0 ? <p className="px-4 pb-5 text-[14px]">Chưa có đơn nào. Khách đặt trên web, đơn sẽ hiện ở đây ngay.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] min-w-[620px]">
              <thead>
                <tr className="text-left text-[12px] text-[var(--hc-muted)] bg-[var(--hc-panel)]">
                  <th className="font-medium px-4 h-9">Mã đơn</th>
                  <th className="font-medium px-4">Khách hàng</th>
                  <th className="font-medium px-4">Nhận bánh</th>
                  <th className="font-medium px-4 text-right">Tổng tiền</th>
                  <th className="font-medium px-4">Thanh toán</th>
                  <th className="font-medium px-4">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {(orders || []).slice(0, 6).map((o) => (
                  <tr key={o.id} className="border-t border-[var(--hc-line)] hover:bg-[#f3f8ff]">
                    <td className="px-4 h-12"><Link to={"/admin/don-hang/" + o.order_code} className="font-semibold text-[var(--hc-ink)] tabular-nums hover:text-[var(--hc-primary)]">{o.order_code}</Link><span className="block text-[11px] text-[var(--hc-muted)] tabular-nums">{fmtTime(o.created_at)}</span></td>
                    <td className="px-4 max-w-[180px] truncate">{o.customer_name}</td>
                    <td className="px-4 tabular-nums text-[var(--hc-muted)] whitespace-nowrap">{fmtDay(o.receive_date)} · {slotText(o.receive_slot)}</td>
                    <td className="px-4 text-right tabular-nums font-semibold text-[var(--hc-ink)]">{vnd(o.total)}</td>
                    <td className="px-4"><PayBadge status={o.payment_status} /></td>
                    <td className="px-4"><OrderBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex items-center gap-2 mt-6 text-[13px] text-[var(--hc-muted)]"><Icon name="alert" size={15} />Hai biểu đồ dưới đây là dữ liệu mẫu, chưa nối số liệu thật.</div>
      <section className="grid lg:grid-cols-[1.6fr_1fr] gap-4 mt-2">
        <div className="tile rounded-2xl p-4">
          <h2 className="text-[15px] font-semibold text-[var(--hc-ink)] mb-2">Doanh thu theo tháng (mẫu)</h2>
          <LineChart />
        </div>
        <div className="tile rounded-2xl p-4">
          <h2 className="text-[15px] font-semibold text-[var(--hc-ink)] mb-4">Loại bánh bán chạy (mẫu)</h2>
          <Donut />
        </div>
      </section>
    </div>
  );
}

/* ---------- Khung trang quản trị ---------- */
function Shell({ path, email, children }) {
  const active = activeOf(path);
  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden md:flex w-60 shrink-0 flex-col bg-[var(--hc-sidebar)] text-white p-4 sticky top-0 h-screen">
        <Link to="/admin" className="px-2 py-2"><Logo size="sm" light /></Link>
        <nav className="mt-6 grid gap-0.5 text-[14px]" aria-label="Quản trị">
          {MENU.map(([ic, t, to]) => to ? (
            <Link key={t} to={to} aria-current={active === to ? "page" : undefined}
              className={"flex items-center gap-3 h-10 px-3 rounded-xl transition-colors duration-200 " + (active === to ? "bg-white/15 font-semibold" : "text-white/85 hover:bg-white/10 hover:text-white")}>
              <Icon name={ic} size={18} />{t}
            </Link>
          ) : (
            <span key={t} aria-disabled="true" className="flex items-center gap-3 h-10 px-3 rounded-xl text-white/55 cursor-default">
              <Icon name={ic} size={18} />{t}<span className="ml-auto text-[11px] font-semibold rounded-full px-2 py-0.5 bg-white/10 text-white/75">Sắp có</span>
            </span>
          ))}
        </nav>
        <div className="mt-auto grid gap-1">
          {IS_REMOTE && email && <div className="px-3 text-[12px] text-white/75 truncate" title={email}>{email}</div>}
          <a href="#/" target="_blank" rel="noopener" className="flex items-center gap-3 h-10 px-3 rounded-xl text-white/85 hover:bg-white/10 hover:text-white text-[14px] transition-colors"><Icon name="external" size={18} />Xem trang web</a>
          {IS_REMOTE && <button onClick={() => adminAuth.signOut()} className="flex items-center gap-3 h-10 px-3 rounded-xl text-white/85 hover:bg-white/10 hover:text-white text-[14px] transition-colors"><Icon name="logout" size={18} />Đăng xuất</button>}
        </div>
      </aside>

      {/* Điện thoại: thanh trên có logo, thanh mục cuộn ngang */}
      <div className="md:hidden sticky top-0 z-40 bg-[var(--hc-sidebar)] text-white safe-t">
        <div className="h-14 px-4 flex items-center justify-between">
          <Logo size="sm" light tagline={false} />
          {IS_REMOTE && <button onClick={() => adminAuth.signOut()} className="w-11 h-11 -mr-2 grid place-items-center rounded-xl text-white/90" aria-label="Đăng xuất"><Icon name="logout" size={20} /></button>}
        </div>
        <nav className="grid grid-cols-3 gap-1 px-3 pb-2" aria-label="Quản trị">
          {MENU.filter((m) => m[2]).map(([ic, t, to]) => (
            <Link key={t} to={to} aria-current={active === to ? "page" : undefined} className={"h-11 px-2 rounded-xl inline-flex items-center justify-center gap-1.5 text-[14px] whitespace-nowrap " + (active === to ? "bg-white text-[var(--hc-sidebar)] font-semibold" : "text-white/90")}>
              <Icon name={ic} size={16} />{t}
            </Link>
          ))}
        </nav>
      </div>

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-[#f3f8fd]/80 min-h-screen">
        {!IS_REMOTE && (
          <div className="rounded-2xl bg-[var(--hc-warning-bg)] text-[#7c2d12] px-4 py-3 mb-5 flex gap-2.5 text-[14px]">
            <Icon name="alert" size={18} className="mt-0.5 shrink-0 text-[var(--hc-warning)]" />
            <span><b>Chế độ thử, chưa nối Supabase.</b> Sửa, thêm, xoá vẫn chạy và hiện ngay trên web, nhưng mất khi tải lại trang. Làm theo mục "Nối Supabase" trong README để lưu thật.</span>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

export default function AdminApp({ path = "/admin" }) {
  // Kiểm tra đăng nhập: chế độ thử thì vào thẳng
  const [state, setState] = useState({ ready: !IS_REMOTE, ok: !IS_REMOTE, email: "" });
  const check = async () => {
    const s = await adminAuth.session();
    if (!s) return setState({ ready: true, ok: false, email: "" });
    setState({ ready: true, ok: await adminAuth.isAdmin(), email: s.user?.email || "", signed: true });
  };
  useEffect(() => { if (!IS_REMOTE) return; check(); return adminAuth.onChange(() => check()); }, []);

  if (!state.ready) return <div className="min-h-screen grid place-items-center"><Loader label="Đang mở khu quản trị" /></div>;
  if (!state.ok) return <AdminLogin denied={state.signed} email={state.email} onDone={check} />;

  const m = path.match(/^\/admin\/san-pham\/(\d+)/);
  const o = path.match(/^\/admin\/don-hang\/([\w-]+)/);
  let page;
  if (path.startsWith("/admin/san-pham/moi")) page = <ProductEditor key="new" />;
  else if (m) page = <ProductEditor key={m[1]} id={Number(m[1])} />;
  else if (path.startsWith("/admin/san-pham")) page = <ProductsPage />;
  else if (path.startsWith("/admin/danh-muc")) page = <CategoriesPage />;
  else if (o) page = <OrderDetail key={o[1]} code={normCode(o[1])} />;
  else if (path.startsWith("/admin/don-hang")) page = <OrdersPage />;
  else if (path.startsWith("/admin/banh-theo-mau")) page = <RequestsPage />;
  else if (path.startsWith("/admin/cai-dat")) page = <SettingsPage />;
  else page = <Overview />;

  return (
    <ToastProvider>
      <Shell path={path} email={state.email}>{page}</Shell>
    </ToastProvider>
  );
}
