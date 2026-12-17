import React from "react";
import { Icon, Img, vnd } from "../shared/ui";
import { QtyControl, Totals, EmptyCart } from "../shared/commerce";
import { Link } from "../router";

export default function CartPage({ cart, setCart }) {
  const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0);
  const setQty = (i, qty) => setCart((c) => c.map((x, j) => (j === i ? { ...x, qty } : x)));
  const remove = (i) => setCart((c) => c.filter((_, j) => j !== i));

  return (
    <div className="wrap pt-8">
      <div className="flex items-center justify-between gap-4 mb-5">
        <h1 className="text-[28px] font-bold text-[var(--hc-ink)]">
          Giỏ hàng <span className="text-[16px] font-medium text-[var(--hc-text)]">({cart.length} sản phẩm)</span>
        </h1>
        {cart.length > 0 && (
          <button className="btn btn-ghost btn-sm text-[var(--hc-danger)]" onClick={() => setCart([])}>Xoá tất cả</button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="max-w-xl mx-auto">
          <EmptyCart cta={<Link to="/" className="btn btn-primary mt-5">Xem các mẫu bánh</Link>} />
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[1fr_380px] 2xl:grid-cols-[1fr_440px] gap-6 items-start">
          <div className="glass rounded-3xl px-4 sm:px-6">
            {cart.map((it, i) => (
              <div key={it.id + it.size} className="flex gap-4 py-5 border-b border-[var(--hc-line)] last:border-0">
                <Link to={"/san-pham/" + it.id} className="shrink-0"><Img src={it.img} alt={it.name} className="w-24 h-24 rounded-2xl" /></Link>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link to={"/san-pham/" + it.id} className="block py-1 text-[15px] font-semibold text-[var(--hc-ink)] truncate hover:text-[var(--hc-primary)]">{it.name}</Link>
                      <div className="text-[13px] text-[var(--hc-muted)] mt-0.5">Kích thước {it.size}</div>
                    </div>
                    <button onClick={() => remove(i)} className="shrink-0 w-9 h-9 grid place-items-center rounded-lg text-[var(--hc-muted)] hover:text-[var(--hc-danger)] hover:bg-[var(--hc-danger-bg)]" aria-label={"Xoá " + it.name}>
                      <Icon name="trash" size={17} />
                    </button>
                  </div>
                  <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                    <span className="price text-[16px]">{vnd(it.price)}</span>
                    <div className="tile rounded-xl px-0.5"><QtyControl value={it.qty} onChange={(q) => setQty(i, q)} small /></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <aside className="glass rounded-3xl p-5 lg:sticky lg:top-24">
            <h2 className="text-[16px] font-semibold text-[var(--hc-ink)] mb-4">Tóm tắt đơn hàng</h2>
            <Totals subtotal={subtotal} />
            <p className="text-[13px] text-[var(--hc-muted)] mt-3">Phí giao bánh, nến và bộ dao dĩa tính ở bước thanh toán.</p>
            <Link to="/thanh-toan" className="btn btn-primary btn-lg w-full mt-5">Tiến hành thanh toán <Icon name="right" size={18} /></Link>
            <Link to="/" className="btn btn-ghost w-full mt-2">Tiếp tục mua sắm</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
