import React, { useState } from "react";
import { Icon, Rating, Img, vnd } from "../shared/ui";
import { QtyControl, ProductCard } from "../shared/commerce";
import { PRODUCTS, catOf, galleryOf } from "../shared/data";
import { Link, go } from "../router";
import Reviews from "./Reviews";
import { useSettings, isSized } from "../shared/orders";

// Bánh đã xoá hoặc đang ẩn: báo rõ thay vì hiện nhầm bánh khác
export default function ProductPage({ id, onAdd }) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p || !catOf(p.cat))
    return (
      <div className="wrap pt-16 pb-8 grid place-items-center text-center">
        <span className="w-16 h-16 rounded-2xl bg-white/80 grid place-items-center text-[var(--hc-primary)]"><Icon name="box" size={30} /></span>
        <h1 className="text-[24px] font-bold text-[var(--hc-ink)] mt-5">Mẫu bánh này hiện không còn bán</h1>
        <p className="text-[15px] mt-2 max-w-md">Tiệm đã tạm ngừng hoặc thay mẫu mới. Bạn xem các mẫu đang có nhé.</p>
        <Link to="/danh-muc" className="btn btn-primary btn-lg mt-6">Xem các mẫu bánh <Icon name="right" size={18} /></Link>
      </div>
    );
  return <ProductView p={p} onAdd={onAdd} />;
}

function ProductView({ p, onAdd }) {
  const cat = catOf(p.cat);
  const gallery = galleryOf(p);
  const [shot, setShot] = useState(0);
  const [size, setSize] = useState(0);
  const [qty, setQty] = useState(1);
  const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
  const SIZES = useSettings().size_options.map((o) => [o.label, o.people, Number(o.extra) || 0]);
  const hasSizes = isSized(p) && SIZES.length > 0;
  const pick = SIZES[Math.min(size, SIZES.length - 1)];
  const price = p.price + (hasSizes ? pick[2] : 0);
  const related = PRODUCTS.filter((x) => x.id !== p.id && x.cat === p.cat)
    .concat(PRODUCTS.filter((x) => x.id !== p.id && x.cat !== p.cat))
    .slice(0, 6);
  const add = () => onAdd({ ...p, price }, hasSizes ? pick[0] : "Tiêu chuẩn", qty);

  return (
    <div className="wrap pt-6">
      <nav className="flex items-center gap-1 text-[14px] text-[var(--hc-muted)] mb-5 whitespace-nowrap min-w-0" aria-label="Đường dẫn">
        <Link to="/" className="py-1.5 hover:text-[var(--hc-primary)]">Trang chủ</Link>
        <Icon name="chevRight" size={14} />
        <Link to={"/danh-muc/" + cat.slug} className="py-1.5 hover:text-[var(--hc-primary)]">{cat.name}</Link>
        <Icon name="chevRight" size={14} />
        <span className="text-[var(--hc-ink)] font-medium truncate">{p.name}</span>
      </nav>

      <div className="glass rounded-3xl p-4 sm:p-6 xl:p-8 grid md:grid-cols-2 2xl:grid-cols-[minmax(0,720px)_minmax(0,1fr)] gap-8 xl:gap-12">
        <div>
          <Img src={gallery[shot]} alt={p.name} className="w-full aspect-square rounded-2xl" />
          {gallery.length > 1 && <div className="grid grid-cols-4 gap-3 mt-3">
            {gallery.slice(0, 8).map((t, i) => (
              <button
                key={i}
                onClick={() => setShot(i)}
                className={"rounded-xl overflow-hidden border-2 " + (i === shot ? "border-[var(--hc-primary)]" : "border-transparent hover:border-[var(--hc-line)]")}
                aria-label={"Xem ảnh " + (i + 1)}
                aria-pressed={i === shot}
              >
                <Img src={t} alt="" className="w-full aspect-square" />
              </button>
            ))}
          </div>}
        </div>

        <div className="flex flex-col max-w-2xl">
          <Link to={"/danh-muc/" + cat.slug} className="self-start badge h-7 px-3 bg-[var(--hc-primary-soft)] text-[var(--hc-primary-hover)] mb-3">{cat.name}</Link>
          <h1 className="text-[28px] font-bold text-[var(--hc-ink)] leading-tight">{p.name}</h1>
          <a href="#" onClick={(e) => { e.preventDefault(); document.getElementById("danh-gia")?.scrollIntoView({ behavior: "smooth" }); }} className="self-start mt-2 py-1 hover:underline">
            <Rating value={p.rating} count={p.reviews} className="text-[13px]" />
          </a>
          <div className="flex items-center gap-3 mt-3 flex-wrap">
            <span className="price text-[30px]">{vnd(price)}</span>
            {p.old && size === 0 && <span className="text-[15px] line-through text-[var(--hc-muted)] tabular-nums">{vnd(p.old)}</span>}
            {off > 0 && size === 0 && <span className="badge bg-[var(--hc-primary)] text-white">Giảm {off}%</span>}
          </div>
          <p className="text-[15px] mt-4 leading-relaxed">{p.desc}</p>

          {hasSizes && <div className="mt-6">
            <div className="text-[14px] font-semibold text-[var(--hc-ink)] mb-2">Kích thước</div>
            <div className={"grid gap-2 " + (SIZES.length > 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3")} role="radiogroup" aria-label="Kích thước">
              {SIZES.map(([s, people], i) => (
                <button key={s} role="radio" aria-checked={i === size} onClick={() => setSize(i)}
                  className={"rounded-xl border py-2 px-2 text-center " + (i === size ? "border-[var(--hc-primary)] bg-[var(--hc-primary-soft)]" : "border-[var(--hc-line)] bg-white hover:border-[#a9c4ee]")}>
                  <div className={"text-[14px] font-semibold " + (i === size ? "text-[var(--hc-primary)]" : "text-[var(--hc-ink)]")}>{s}</div>
                  <div className="text-[12px]">{people}</div>
                </button>
              ))}
            </div>
          </div>}
          <div className="mt-5 flex items-center gap-4">
            <span className="text-[14px] font-semibold text-[var(--hc-ink)]">Số lượng</span>
            <div className="tile rounded-xl px-1"><QtyControl value={qty} onChange={setQty} /></div>
          </div>

          <div className="mt-7 grid sm:grid-cols-2 gap-3">
            <button className="btn btn-primary btn-lg" onClick={add}>
              <Icon name="cart" size={18} /> Thêm vào giỏ hàng
            </button>
            <button className="btn btn-outline btn-lg" onClick={() => { add(); go("/gio-hang"); }}>
              Đặt ngay <Icon name="right" size={18} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-6">
            {[["shield", "Cam kết bánh tươi ngon"], ["truck", "Giao hàng nhanh chóng"], ["headset", "Hỗ trợ 24/7"]].map(([ic, t]) => (
              <div key={t} className="tile rounded-xl min-h-[52px] px-3 py-2 flex items-center gap-2 text-[13px] font-medium text-[var(--hc-ink)]">
                <Icon name={ic} size={18} className="text-[var(--hc-primary)]" />
                <span className="leading-tight">{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="glass rounded-3xl p-4 sm:p-6 mt-6">
        <h2 className="text-[20px] font-bold text-[var(--hc-ink)] mb-3">Mô tả sản phẩm</h2>
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-6 text-[15px] leading-relaxed">
          <p>{p.desc} Bánh làm mới trong ngày, không dùng chất bảo quản. Có thể ghi lời chúc lên bánh miễn phí, ghi chú khi đặt hàng.</p>
          <dl className="tile rounded-2xl p-4 grid gap-2 text-[14px]">
            <div className="flex justify-between gap-4"><dt>Bảo quản</dt><dd className="text-[var(--hc-ink)] font-medium text-right">Ngăn mát 2–6°C</dd></div>
            <div className="flex justify-between gap-4"><dt>Dùng ngon nhất</dt><dd className="text-[var(--hc-ink)] font-medium text-right">Trong 24 giờ</dd></div>
            <div className="flex justify-between gap-4"><dt>Đặt trước</dt><dd className="text-[var(--hc-ink)] font-medium text-right">{p.cat === "banh-cuoi" ? "3 ngày" : p.price > 1000000 ? "2 ngày" : "3 giờ"}</dd></div>
          </dl>
        </div>
      </section>

      <Reviews key={p.id} p={p} />

      <section className="pt-10">
        <div className="flex items-center justify-between mb-4 gap-4">
          <h2 className="h-sec">Có thể bạn cũng thích</h2>
          <Link to={"/danh-muc/" + cat.slug} className="h-9 shrink-0 text-[14px] font-semibold text-[var(--hc-primary)] inline-flex items-center gap-1">Xem thêm <Icon name="right" size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-6 gap-4 sm:gap-5">
          {related.map((x) => <ProductCard key={x.id} p={x} to={"/san-pham/" + x.id} onAdd={() => onAdd(x)} />)}
        </div>
      </section>
    </div>
  );
}
