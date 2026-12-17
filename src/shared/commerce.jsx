import React from "react";
import { Icon, Rating, Img, vnd } from "./ui";
import { Link } from "../router";

export const FEATURES = [
  { icon: "truck", t: "Giao hàng nhanh chóng" },
  { icon: "shield", t: "Bánh tươi mỗi ngày" },
  { icon: "gift", t: "Đặt bánh theo yêu cầu" },
  { icon: "headset", t: "Hỗ trợ 24/7" },
];

// Card sản phẩm dùng chung cho web và design system
export function ProductCard({ p, to, onAdd }) {
  const Title = to ? Link : "span";
  return (
    <article className="tile rounded-2xl p-2.5 flex flex-col hover:border-[var(--hc-primary)] transition-colors">
      {to ? (
        <Link to={to} aria-label={p.name}><Img src={p.img} alt={p.name} className="w-full aspect-[4/3] rounded-xl" /></Link>
      ) : (
        <Img src={p.img} alt={p.name} className="w-full aspect-[4/3] rounded-xl" />
      )}
      <div className="px-1 pt-3 flex-1 flex flex-col">
        <h3 className="text-[14px] font-semibold text-[var(--hc-ink)] line-clamp-2 leading-snug" title={p.name}>
          <Title {...(to ? { to, className: "hover:text-[var(--hc-primary)]" } : {})}>{p.name}</Title>
        </h3>
        <Rating value={p.rating} count={p.reviews} className="mt-1" />
        <div className="mt-auto pt-3 flex items-center justify-between">
          <span className="price text-[17px]">{vnd(p.price)}</span>
          <button
            onClick={onAdd}
            className="shrink-0 w-10 h-10 grid place-items-center rounded-xl bg-[var(--hc-primary)] text-white hover:bg-[var(--hc-primary-hover)]"
            aria-label={"Thêm " + p.name + " vào giỏ"}
          >
            <Icon name="cart" size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}

export function Totals({ subtotal, discount = 0, fee, big = true }) {
  const total = Math.max(0, subtotal + (fee || 0) - discount);
  return (
    <dl className="text-[14px] grid gap-2.5">
      <div className="flex justify-between"><dt>Tạm tính</dt><dd className="tabular-nums font-medium text-[var(--hc-ink)]">{vnd(subtotal)}</dd></div>
      {fee != null && <div className="flex justify-between"><dt>Phí giao hàng</dt><dd className="tabular-nums font-medium text-[var(--hc-ink)]">{vnd(fee)}</dd></div>}
      {discount > 0 && <div className="flex justify-between"><dt>Giảm giá</dt><dd className="tabular-nums font-medium text-[var(--hc-success)]">-{vnd(discount)}</dd></div>}
      <div className="flex justify-between items-baseline pt-2.5 border-t border-[var(--hc-line)]">
        <dt className="font-semibold text-[var(--hc-ink)]">Tổng cộng</dt>
        <dd className={"price " + (big ? "text-[22px]" : "text-[18px]")}>{vnd(total)}</dd>
      </div>
    </dl>
  );
}

// Ô tăng giảm số lượng có điều khiển
export function QtyControl({ value, onChange, small = false, min = 1 }) {
  const b = small ? "w-8 h-8" : "w-9 h-9";
  return (
    <div className="inline-flex items-center gap-0.5">
      <button
        className={b + " grid place-items-center rounded-lg text-[var(--hc-muted)] hover:bg-[var(--hc-primary-soft)] disabled:opacity-40"}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Giảm số lượng"
      >
        <Icon name="minus" size={16} />
      </button>
      <span className={"tabular-nums font-semibold text-[var(--hc-ink)] text-center " + (small ? "w-6 text-[14px]" : "w-8 text-[15px]")} aria-live="polite">{value}</span>
      <button
        className={b + " grid place-items-center rounded-lg text-[var(--hc-primary)] hover:bg-[var(--hc-primary-soft)]"}
        onClick={() => onChange(value + 1)}
        aria-label="Tăng số lượng"
      >
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}

export function EmptyCart({ cta }) {
  return (
    <div className="tile rounded-2xl py-12 px-6 flex flex-col items-center text-center">
      <span className="w-14 h-14 rounded-2xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name="cart" size={26} /></span>
      <div className="text-[16px] font-semibold text-[var(--hc-ink)] mt-4">Giỏ hàng đang trống</div>
      <p className="text-[14px] mt-1 max-w-xs">Chọn một chiếc bánh bạn thích, Hảo Cake giao tận nơi trong 2 giờ.</p>
      {cta}
    </div>
  );
}
