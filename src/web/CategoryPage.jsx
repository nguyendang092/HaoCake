import React, { useEffect, useRef, useState } from "react";
import { Icon } from "../shared/ui";
import { ProductCard } from "../shared/commerce";
import { PRODUCTS, CATEGORIES, CATEGORY_GROUPS, OCCASIONS, catOf } from "../shared/data";
import { Link } from "../router";

const SORTS = [
  ["popular", "Phổ biến nhất"],
  ["rating", "Đánh giá cao nhất"],
  ["price-asc", "Giá thấp đến cao"],
  ["price-desc", "Giá cao đến thấp"],
];
const sorters = {
  popular: (a, b) => b.count - a.count,
  rating: (a, b) => b.rating - a.rating || b.count - a.count,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
};
const PRICES = [
  ["all", "Tất cả mức giá", () => true],
  ["u200", "Dưới 200.000đ", (p) => p.price < 200000],
  ["200-400", "200.000đ – 400.000đ", (p) => p.price >= 200000 && p.price <= 400000],
  ["400-1tr", "400.000đ – 1 triệu", (p) => p.price > 400000 && p.price <= 1000000],
  ["o1tr", "Trên 1 triệu", (p) => p.price > 1000000],
];

function FilterTitle({ children }) {
  return <h3 className="text-[13px] font-semibold uppercase tracking-wide text-[var(--hc-muted)] mb-2">{children}</h3>;
}

function Check({ on }) {
  return (
    <span className={"w-[18px] h-[18px] shrink-0 rounded-md border-2 grid place-items-center " + (on ? "bg-[var(--hc-primary)] border-[var(--hc-primary)] text-white" : "border-[var(--hc-line-strong)] bg-white")}>
      {on && <Icon name="check" size={12} strokeWidth={3} />}
    </span>
  );
}

// Bỏ dấu, chữ thường để tìm "banh dau" vẫn ra "Bánh Dâu"
const norm = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase();

export default function CategoryPage({ slug, occasion, query, onAdd }) {
  const cat = catOf(slug);
  const [sort, setSort] = useState("popular");
  const [occ, setOcc] = useState(occasion ? [occasion] : []);
  const [price, setPrice] = useState("all");
  const rowRef = useRef(null);

  useEffect(() => {
    const row = rowRef.current, el = row?.querySelector("[aria-current='page']");
    if (row && el) row.scrollLeft = el.offsetLeft - row.clientWidth / 2 + el.clientWidth / 2;
  }, [slug]);

  const priceFn = PRICES.find((x) => x[0] === price)[2];
  const q = query ? norm(query) : "";
  const list = PRODUCTS.filter((p) => (!q || norm(p.name + " " + p.desc).includes(q)) && (!cat || p.cat === cat.slug) && (occ.length === 0 || occ.some((o) => p.occ.includes(o))) && priceFn(p)).sort(sorters[sort]);
  const toggleOcc = (s) => setOcc((o) => (o.includes(s) ? o.filter((x) => x !== s) : [...o, s]));
  const activeCount = occ.length + (price !== "all" ? 1 : 0);
  const clear = () => { setOcc([]); setPrice("all"); };
  const occTitle = occ.length === 1 && !cat ? OCCASIONS.find((o) => o.slug === occ[0])?.title : null;

  const title = query ? `Kết quả tìm kiếm “${query}”` : cat ? cat.name : occTitle ? occTitle : "Tất cả các loại bánh";
  const desc = cat ? cat.desc : "Bánh làm mới mỗi sáng tại Long Thành, giao tận nơi trong ngày.";

  return (
    <div className="wrap pt-6">
      <nav className="flex items-center gap-1 text-[14px] text-[var(--hc-muted)] mb-4 whitespace-nowrap min-w-0" aria-label="Đường dẫn">
        <Link to="/" className="py-1.5 hover:text-[var(--hc-primary)]">Trang chủ</Link>
        <Icon name="chevRight" size={14} />
        {cat ? (
          <>
            <Link to="/danh-muc" className="py-1.5 hover:text-[var(--hc-primary)]">Danh mục</Link>
            <Icon name="chevRight" size={14} />
            <span className="text-[var(--hc-ink)] font-medium truncate">{cat.name}</span>
          </>
        ) : (
          <span className="text-[var(--hc-ink)] font-medium">Danh mục</span>
        )}
      </nav>

      <header className="mb-5">
        <h1 className="text-[26px] sm:text-[28px] font-bold text-[var(--hc-ink)]">{title}</h1>
        <p className="text-[15px] mt-1">{desc}</p>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[260px_1fr] 2xl:grid-cols-[290px_1fr] gap-6 2xl:gap-8 items-start">
        {/* Bộ lọc: cột trái trên màn rộng */}
        <aside className="hidden lg:block glass rounded-3xl p-5 sticky top-24" aria-label="Bộ lọc">
          {CATEGORY_GROUPS.map(([g, gName]) => (
            <div key={g} className="mb-5">
              <FilterTitle>{gName}</FilterTitle>
              <ul className="grid gap-0.5">
                {g === "cake" && (
                  <li>
                    <Link to="/danh-muc" aria-current={!cat ? "page" : undefined} className={"flex items-center justify-between h-9 px-3 rounded-xl text-[14px] " + (!cat ? "bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] font-semibold" : "text-[var(--hc-ink)] hover:bg-white")}>
                      Tất cả bánh <span className="text-[12px] tabular-nums">{PRODUCTS.length}</span>
                    </Link>
                  </li>
                )}
                {CATEGORIES.filter((c) => c.group === g).map((c) => {
                  const on = cat?.slug === c.slug;
                  return (
                    <li key={c.slug}>
                      <Link to={"/danh-muc/" + c.slug} aria-current={on ? "page" : undefined} className={"flex items-center justify-between h-9 px-3 rounded-xl text-[14px] " + (on ? "bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] font-semibold" : "text-[var(--hc-ink)] hover:bg-white")}>
                        {c.name}
                        <span className={"text-[12px] tabular-nums " + (on ? "" : "text-[var(--hc-muted)]")}>{PRODUCTS.filter((p) => p.cat === c.slug).length}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div className="mb-5">
            <FilterTitle>Theo dịp</FilterTitle>
            <div className="grid gap-0.5">
              {OCCASIONS.map((o) => (
                <button key={o.slug} onClick={() => toggleOcc(o.slug)} aria-pressed={occ.includes(o.slug)} className="flex items-center gap-3 h-9 px-3 rounded-xl text-[14px] text-[var(--hc-ink)] hover:bg-white text-left">
                  <Check on={occ.includes(o.slug)} />{o.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <FilterTitle>Khoảng giá</FilterTitle>
            <div className="grid gap-0.5" role="radiogroup" aria-label="Khoảng giá">
              {PRICES.map(([v, t]) => (
                <button key={v} role="radio" aria-checked={price === v} onClick={() => setPrice(v)} className="flex items-center gap-3 h-9 px-3 rounded-xl text-[14px] text-[var(--hc-ink)] hover:bg-white text-left">
                  <span className={"w-[18px] h-[18px] shrink-0 rounded-full border-2 grid place-items-center " + (price === v ? "border-[var(--hc-primary)]" : "border-[var(--hc-line-strong)] bg-white")}>
                    {price === v && <span className="w-2 h-2 rounded-full bg-[var(--hc-primary)]" />}
                  </span>
                  {t}
                </button>
              ))}
            </div>
          </div>
          {activeCount > 0 && <button onClick={clear} className="btn btn-ghost btn-sm w-full mt-4">Xoá bộ lọc ({activeCount})</button>}
        </aside>

        <div className="min-w-0">
          {/* Màn hẹp: chip thay cho cột lọc */}
          <div className="lg:hidden grid gap-2 mb-4">
            <div ref={rowRef} className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 [mask-image:linear-gradient(to_right,black_85%,transparent)]" aria-label="Loại bánh">
              {[{ slug: "", name: "Tất cả" }, ...CATEGORIES].map((c) => {
                const on = (cat ? cat.slug : "") === c.slug;
                return (
                  <Link key={c.slug || "all"} to={c.slug ? "/danh-muc/" + c.slug : "/danh-muc"} aria-current={on ? "page" : undefined} className={"chip h-10 px-4 " + (on ? "chip-on" : "")}>
                    {c.name}
                  </Link>
                );
              })}
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 [mask-image:linear-gradient(to_right,black_85%,transparent)]" aria-label="Theo dịp">
              {OCCASIONS.map((o) => (
                <button key={o.slug} onClick={() => toggleOcc(o.slug)} aria-pressed={occ.includes(o.slug)} className={"chip h-9 rounded-full gap-1.5 " + (occ.includes(o.slug) ? "chip-on" : "")}>
                  <Icon name={o.icon} size={14} />{o.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap text-[14px]">
              <span><b className="text-[var(--hc-ink)] tabular-nums">{list.length}</b> mẫu bánh</span>
              {occ.map((s) => (
                <button key={s} onClick={() => toggleOcc(s)} className="chip h-8 rounded-full gap-1 chip-on" aria-label={"Bỏ lọc " + OCCASIONS.find((o) => o.slug === s).name}>
                  {OCCASIONS.find((o) => o.slug === s).name}<Icon name="x" size={13} />
                </button>
              ))}
              {price !== "all" && (
                <button onClick={() => setPrice("all")} className="chip h-8 rounded-full gap-1 chip-on" aria-label="Bỏ lọc giá">
                  {PRICES.find((x) => x[0] === price)[1]}<Icon name="x" size={13} />
                </button>
              )}
            </div>
            <label className="flex items-center gap-2 text-[14px]">
              <span className="hidden sm:inline">Sắp xếp</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="field h-10 w-auto pr-9 cursor-pointer" aria-label="Sắp xếp">
                {SORTS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </label>
          </div>

          {list.length === 0 ? (
            <div className="tile rounded-2xl py-12 px-6 text-center">
              <div className="text-[16px] font-semibold text-[var(--hc-ink)]">Không có mẫu bánh nào khớp bộ lọc</div>
              <p className="text-[14px] mt-1">Thử bỏ bớt điều kiện, hoặc đặt bánh theo ý bạn.</p>
              <div className="flex gap-2 justify-center mt-4 flex-wrap">
                <button onClick={clear} className="btn btn-soft">Xoá bộ lọc</button>
                <Link to="/dat-banh" className="btn btn-primary">Đặt bánh theo yêu cầu</Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5">
              {list.map((p) => (
                <ProductCard key={p.id} p={p} to={"/san-pham/" + p.id} onAdd={() => onAdd(p)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
