import React, { useEffect, useState } from "react";
import { Icon, Img, Loader, vnd } from "../shared/ui";
import { Link } from "../router";
import { useAccount } from "../shared/account";
import { myOrders, fmtDay, slotText } from "../shared/orders";
import { OrderBadge, PayBadge, QuoteBadge, OrderProgress } from "../shared/orderUi";
import { AccountCard } from "./AuthPage";

/* Trang tài khoản: thông tin cá nhân bên trái, lịch sử đơn và yêu cầu bánh theo mẫu bên phải */
export default function AccountPage() {
  const me = useAccount();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState("orders");
  const load = () => { setErr(""); setData(null); myOrders().then(setData).catch((e) => setErr(e.message)); };
  useEffect(() => { if (me.user) load(); }, [me.user?.id]);

  if (!me.ready) return <div className="wrap py-24 grid place-items-center"><Loader label="Đang mở tài khoản" /></div>;
  if (!me.user)
    return (
      <div className="wrap pt-10 max-w-[640px]">
        <div className="glass rounded-3xl p-6 sm:p-8 text-center">
          <span className="w-14 h-14 mx-auto rounded-2xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name="user" size={26} /></span>
          <h1 className="text-[24px] font-bold text-[var(--hc-ink)] mt-4">Đăng nhập để xem đơn của bạn</h1>
          <p className="text-[15px] mt-1">Lịch sử đơn hàng, mã thanh toán và yêu cầu bánh theo mẫu nằm ở đây.</p>
          <div className="grid sm:grid-cols-2 gap-2 mt-6">
            <Link to="/dang-nhap" className="btn btn-primary btn-lg">Đăng nhập</Link>
            <Link to="/dang-ky" className="btn btn-outline btn-lg">Tạo tài khoản</Link>
          </div>
          <p className="text-[14px] mt-5">Đặt hàng không cần tài khoản? <Link to="/tra-cuu-don" className="ul-link font-semibold text-[var(--hc-primary)]">Tra cứu bằng mã đơn</Link></p>
        </div>
      </div>
    );

  const orders = data?.orders || [], reqs = data?.requests || [];
  const unpaid = orders.filter((o) => o.payment_method !== "cod" && o.payment_status === "unpaid" && o.status !== "cancelled");

  return (
    <div className="wrap pt-8">
      <h1 className="sr-only">Tài khoản</h1>
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[400px_minmax(0,1fr)] gap-6 items-start">
        <section className="glass rounded-3xl p-5 sm:p-7 lg:sticky lg:top-24"><AccountCard key={me.user.id} user={me.user} /></section>

        <section className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="h-sec">Lịch sử đặt bánh</h2>
            <div className="flex gap-1.5" role="tablist" aria-label="Loại đơn">
              {[["orders", "Đơn hàng", orders.length], ["requests", "Bánh theo mẫu", reqs.length]].map(([k, t, n]) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={"chip h-10 " + (tab === k ? "chip-on" : "")}>
                  {t}{data && <span className="ml-1.5 tabular-nums text-[12px]">{n}</span>}
                </button>
              ))}
            </div>
          </div>

          {unpaid.length > 0 && tab === "orders" && (
            <div className="rounded-2xl bg-[var(--hc-warning-bg)] text-[#7c2d12] px-4 py-3 mb-4 flex flex-wrap items-center gap-3 text-[14px]">
              <Icon name="alert" size={18} className="text-[var(--hc-warning)]" />
              <span className="flex-1 min-w-[200px]">Bạn có {unpaid.length} đơn chưa chuyển khoản. Tiệm giữ lịch làm bánh sau khi nhận tiền.</span>
              <Link to={"/don-hang/" + unpaid[0].order_code} className="btn btn-sm bg-white text-[var(--hc-ink)]">Thanh toán ngay</Link>
            </div>
          )}

          {err && (
            <div role="alert" className="rounded-2xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 flex flex-wrap items-center gap-3 text-[14px]">
              <Icon name="alert" size={18} /><span className="flex-1">{err}</span>
              <button onClick={load} className="btn btn-sm bg-white text-[var(--hc-danger)]">Thử lại</button>
            </div>
          )}
          {!data && !err && (
            <ul className="grid gap-3" aria-label="Đang tải lịch sử đơn">
              {[0, 1, 2].map((i) => <li key={i} className="tile rounded-2xl p-4 flex gap-4"><div className="skeleton w-16 h-16 rounded-xl" /><div className="flex-1 grid gap-2 content-center"><div className="skeleton h-4 w-40" /><div className="skeleton h-3 w-64 max-w-full" /><div className="skeleton h-1.5 w-full" /></div></li>)}
            </ul>
          )}

          {data && tab === "orders" && (orders.length === 0 ? (
            <Empty icon="receipt" title="Chưa có đơn hàng nào" text="Đơn bạn đặt khi đã đăng nhập sẽ hiện ở đây." cta={<Link to="/danh-muc" className="btn btn-primary mt-5">Chọn bánh</Link>} />
          ) : (
            <ul className="grid gap-3">
              {orders.map((o) => {
                const needPay = o.payment_method !== "cod" && o.payment_status === "unpaid" && o.status !== "cancelled";
                return (
                  <li key={o.order_code}>
                    <Link to={"/don-hang/" + o.order_code} className="tile rounded-2xl p-4 grid sm:grid-cols-[64px_minmax(0,1fr)_auto] gap-4 items-center">
                      <Img src={o.first_image} alt="" className="w-16 h-16 rounded-xl hidden sm:block" />
                      <div className="min-w-0 grid gap-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[15px] font-bold text-[var(--hc-ink)] tabular-nums">{o.order_code}</span>
                          <OrderBadge status={o.status} /><PayBadge status={o.payment_status} />
                        </div>
                        <div className="text-[13px] text-[var(--hc-text)] truncate">{o.first_item}{o.item_count > 1 ? ` và ${o.item_count - 1} món khác` : ""}</div>
                        <div className="text-[13px] text-[var(--hc-muted)] flex items-center gap-1.5"><Icon name="calendar" size={14} />Nhận {fmtDay(o.receive_date)} · {slotText(o.receive_slot)} · {o.fulfillment === "delivery" ? "Giao tận nơi" : "Tại tiệm"}</div>
                        <div className="max-w-[320px] mt-1"><OrderProgress order={o} compact /></div>
                      </div>
                      <div className="sm:text-right flex sm:block items-center justify-between gap-3">
                        <div className="price text-[17px]">{vnd(o.total)}</div>
                        {needPay && <span className="btn btn-primary btn-sm mt-0 sm:mt-2">Thanh toán {vnd(o.deposit_amount)}</span>}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ))}

          {data && tab === "requests" && (reqs.length === 0 ? (
            <Empty icon="image" title="Chưa gửi yêu cầu nào" text="Có mẫu bánh riêng? Gửi ảnh mẫu, tiệm báo giá trong 30 phút." cta={<Link to="/dat-banh" className="btn btn-primary mt-5">Đặt bánh theo mẫu</Link>} />
          ) : (
            <ul className="grid gap-3">
              {reqs.map((r) => (
                <li key={r.request_code}>
                  <Link to={"/don-hang/" + r.request_code} className="tile rounded-2xl p-4 flex flex-wrap items-center gap-4">
                    <span className="w-12 h-12 rounded-xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center shrink-0"><Icon name="image" size={22} /></span>
                    <div className="flex-1 min-w-[200px] grid gap-1">
                      <div className="flex flex-wrap items-center gap-2"><span className="text-[15px] font-bold text-[var(--hc-ink)] tabular-nums">{r.request_code}</span><QuoteBadge status={r.quote_status} /></div>
                      <div className="text-[13px] text-[var(--hc-text)] truncate">{[r.size_text, r.flavor_text].filter(Boolean).join(" · ")}</div>
                      <div className="text-[13px] text-[var(--hc-muted)]">Cần {fmtDay(r.receive_date)} · {slotText(r.receive_slot)}</div>
                    </div>
                    <div className="text-right">
                      {r.quoted_price != null ? <><div className="text-[12px] text-[var(--hc-muted)]">Giá báo</div><div className="price text-[17px]">{vnd(r.quoted_price)}</div></>
                        : r.estimate ? <><div className="text-[12px] text-[var(--hc-muted)]">Tạm tính</div><div className="text-[15px] font-semibold text-[var(--hc-ink)] tabular-nums">{vnd(r.estimate)}</div></> : null}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </section>
      </div>
    </div>
  );
}

function Empty({ icon, title, text, cta }) {
  return (
    <div className="tile rounded-2xl px-6 py-12 text-center">
      <span className="w-14 h-14 mx-auto rounded-2xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name={icon} size={26} /></span>
      <h3 className="text-[17px] font-semibold text-[var(--hc-ink)] mt-4">{title}</h3>
      <p className="text-[14px] mt-1">{text}</p>
      {cta}
    </div>
  );
}
