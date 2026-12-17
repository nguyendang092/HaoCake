import React, { useEffect, useMemo, useState } from "react";
import { Icon, Img, vnd } from "../shared/ui";
import { api } from "../shared/catalog";
import { Link } from "../router";
import { Switch, Confirm, PageHead, useToast } from "./ui";

const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
const STATUS = [["all", "Tất cả"], ["on", "Đang bán"], ["off", "Đang ẩn"], ["featured", "Nổi bật"]];

export default function ProductsPage() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [cats, setCats] = useState([]);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [status, setStatus] = useState("all");
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setErr("");
    Promise.all([api.listProducts(), api.listCategories()])
      .then(([p, c]) => { setItems(p); setCats(c); })
      .catch((e) => setErr(e.message));
  };
  useEffect(load, []);

  const catName = (slug) => cats.find((c) => c.slug === slug)?.name || "Chưa có danh mục";
  const counts = useMemo(() => {
    const l = items || [];
    return { all: l.length, on: l.filter((p) => p.visible).length, off: l.filter((p) => !p.visible).length, featured: l.filter((p) => p.featured).length };
  }, [items]);

  const list = useMemo(() => (items || []).filter((p) =>
    (!q || norm(p.name).includes(norm(q.trim())) || String(p.id) === q.trim().replace("#", "")) &&
    (!cat || p.cat === cat) &&
    (status === "all" || (status === "on" && p.visible) || (status === "off" && !p.visible) || (status === "featured" && p.featured))
  ), [items, q, cat, status]);

  // Bật/tắt ngay trong bảng: đổi trước trên màn, lỗi thì trả lại
  const flag = async (p, key, val) => {
    setItems((s) => s.map((x) => (x.id === p.id ? { ...x, [key]: val } : x)));
    try {
      await api.setProductFlags(p.id, { [key]: val });
      toast(key === "visible" ? (val ? `Đã hiện "${p.name}" trên web và app` : `Đã ẩn "${p.name}"`) : val ? "Đã đưa vào Bánh nổi bật" : "Đã bỏ khỏi Bánh nổi bật");
    } catch (e) {
      setItems((s) => s.map((x) => (x.id === p.id ? { ...x, [key]: !val } : x)));
      toast(e.message, "error");
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.deleteProduct(del);
      setItems((s) => s.filter((x) => x.id !== del.id));
      toast(`Đã xoá "${del.name}"`);
      setDel(null);
    } catch (e) { toast(e.message, "error"); }
    setBusy(false);
  };

  const filtered = q || cat || status !== "all";

  return (
    <div className="grid gap-5">
      <PageHead
        title="Sản phẩm"
        sub={items ? `${counts.all} mẫu bánh, ${counts.on} đang bán trên web và app` : "Đang tải…"}
        actions={<Link to="/admin/san-pham/moi" className="btn btn-primary btn-lg"><Icon name="plus" size={18} />Thêm bánh</Link>}
      />

      {/* Thanh lọc */}
      <div className="tile rounded-2xl p-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_auto] items-center">
        <label className="relative block">
          <span className="sr-only">Tìm bánh</span>
          <Icon name="search" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--hc-muted)] pointer-events-none" />
          <input className="field h-11 pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên hoặc mã bánh" />
        </label>
        <label className="block">
          <span className="sr-only">Lọc theo danh mục</span>
          <select className="field h-11 cursor-pointer" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Tất cả danh mục</option>
            {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Lọc theo trạng thái">
          {STATUS.map(([k, t]) => (
            <button key={k} role="radio" aria-checked={status === k} onClick={() => setStatus(k)} className={"chip h-11 " + (status === k ? "chip-on" : "")}>
              {t}<span className="ml-1.5 tabular-nums text-[12px]">{counts[k]}</span>
            </button>
          ))}
        </div>
      </div>

      {err && (
        <div className="rounded-2xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 flex flex-wrap items-center gap-3 text-[14px]">
          <Icon name="alert" size={18} /><span className="flex-1">{err}</span>
          <button onClick={load} className="btn btn-sm bg-white text-[var(--hc-danger)]">Thử lại</button>
        </div>
      )}

      {!items && !err && (
        <div className="tile rounded-2xl p-3 grid gap-3" aria-label="Đang tải danh sách bánh">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="flex items-center gap-3"><div className="skeleton w-14 h-14 rounded-xl" /><div className="skeleton h-4 flex-1 max-w-[320px]" /><div className="skeleton h-4 w-24 ml-auto" /></div>)}
        </div>
      )}

      {items && list.length === 0 && (
        <div className="tile rounded-2xl px-6 py-12 text-center">
          <span className="w-14 h-14 mx-auto rounded-2xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name="box" size={26} /></span>
          <h2 className="text-[17px] font-semibold text-[var(--hc-ink)] mt-4">{filtered ? "Không có bánh nào khớp" : "Chưa có mẫu bánh nào"}</h2>
          <p className="text-[14px] mt-1">{filtered ? "Thử từ khoá khác hoặc bỏ bớt bộ lọc." : "Thêm mẫu đầu tiên, bánh sẽ hiện ngay trên web và app."}</p>
          {filtered
            ? <button className="btn btn-soft mt-5" onClick={() => { setQ(""); setCat(""); setStatus("all"); }}>Bỏ lọc</button>
            : <Link to="/admin/san-pham/moi" className="btn btn-primary mt-5"><Icon name="plus" size={17} />Thêm bánh đầu tiên</Link>}
        </div>
      )}

      {items && list.length > 0 && (
        <>
          {/* Máy tính: bảng */}
          <div className="hidden md:block tile rounded-2xl overflow-hidden">
            <table className="w-full text-[14px]">
              <thead>
                <tr className="text-left text-[12px] text-[var(--hc-muted)] bg-[var(--hc-panel)]">
                  <th className="font-medium px-4 h-10">Bánh</th>
                  <th className="font-medium px-3 hidden lg:table-cell">Danh mục</th>
                  <th className="font-medium px-3 text-right">Giá</th>
                  <th className="font-medium px-3 hidden xl:table-cell">Đánh giá</th>
                  <th className="font-medium px-3 text-center">Nổi bật</th>
                  <th className="font-medium px-3 text-center">Đang bán</th>
                  <th className="px-3"><span className="sr-only">Thao tác</span></th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id} className={"border-t border-[var(--hc-line)] transition-colors hover:bg-[#f5f9ff] " + (p.visible ? "" : "bg-[var(--hc-panel)]")}>
                    <td className="px-4 py-2.5">
                      <Link to={"/admin/san-pham/" + p.id} className="flex items-center gap-3 group">
                        <Img src={p.img} alt="" className={"w-14 h-14 rounded-xl shrink-0 " + (p.visible ? "" : "opacity-50")} />
                        <span className="min-w-0">
                          <span className="block font-semibold text-[var(--hc-ink)] line-clamp-2 group-hover:text-[var(--hc-primary)] transition-colors">{p.name}</span>
                          <span className="block text-[12px] text-[var(--hc-muted)] tabular-nums">#{p.id}{!p.visible && " · Đang ẩn"}{p.images.length > 1 && ` · ${p.images.length} ảnh`}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 hidden lg:table-cell text-[13px]">{catName(p.cat)}</td>
                    <td className="px-3 text-right tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-[var(--hc-ink)]">{vnd(p.price)}</span>
                      {p.old && <span className="block text-[12px] line-through text-[var(--hc-muted)]">{vnd(p.old)}</span>}
                    </td>
                    <td className="px-3 hidden xl:table-cell text-[13px] whitespace-nowrap">
                      {p.count ? <span><span className="text-[var(--hc-warning)]" aria-hidden="true">★</span> <b className="text-[var(--hc-ink)] tabular-nums">{String(p.rating).replace(".", ",")}</b> <span className="text-[var(--hc-muted)]">({p.reviews})</span></span> : <span className="text-[var(--hc-muted)]">Chưa có</span>}
                    </td>
                    <td className="px-3 text-center"><Switch id={"f" + p.id} checked={p.featured} onChange={(v) => flag(p, "featured", v)} ariaLabel={"Nổi bật: " + p.name} /></td>
                    <td className="px-3 text-center"><Switch id={"v" + p.id} checked={p.visible} onChange={(v) => flag(p, "visible", v)} ariaLabel={"Đang bán: " + p.name} /></td>
                    <td className="px-3">
                      <div className="flex justify-end">
                        <Link to={"/admin/san-pham/" + p.id} className="w-10 h-10 grid place-items-center rounded-xl text-[var(--hc-ink)] hover:bg-[var(--hc-primary-soft)] hover:text-[var(--hc-primary)] transition-colors" aria-label={"Sửa " + p.name} title="Sửa"><Icon name="pencil" size={17} /></Link>
                        <a href={"#/san-pham/" + p.id} target="_blank" rel="noopener" className="w-10 h-10 grid place-items-center rounded-xl text-[var(--hc-ink)] hover:bg-[var(--hc-primary-soft)] hover:text-[var(--hc-primary)] transition-colors" aria-label={"Xem " + p.name + " trên web"} title="Xem trên web"><Icon name="external" size={17} /></a>
                        <button onClick={() => setDel(p)} className="w-10 h-10 grid place-items-center rounded-xl text-[var(--hc-ink)] hover:bg-[var(--hc-danger-bg)] hover:text-[var(--hc-danger)] transition-colors" aria-label={"Xoá " + p.name} title="Xoá"><Icon name="trash" size={17} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Điện thoại: thẻ */}
          <ul className="md:hidden grid gap-3">
            {list.map((p) => (
              <li key={p.id} className="tile rounded-2xl p-3">
                <Link to={"/admin/san-pham/" + p.id} className="flex gap-3">
                  <Img src={p.img} alt="" className={"w-20 h-20 rounded-xl shrink-0 " + (p.visible ? "" : "opacity-50")} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-[15px] text-[var(--hc-ink)] line-clamp-2">{p.name}</span>
                    <span className="block text-[13px] text-[var(--hc-muted)] mt-0.5 truncate">{catName(p.cat)}</span>
                    <span className="block mt-1 tabular-nums"><b className="text-[var(--hc-primary)]">{vnd(p.price)}</b>{p.old && <span className="text-[12px] line-through text-[var(--hc-muted)] ml-2">{vnd(p.old)}</span>}</span>
                  </span>
                </Link>
                <div className="flex items-center gap-1 mt-2 pt-2 border-t border-[var(--hc-line)]">
                  <span className="text-[13px] text-[var(--hc-ink)]">Đang bán</span>
                  <Switch id={"mv" + p.id} checked={p.visible} onChange={(v) => flag(p, "visible", v)} ariaLabel={"Đang bán: " + p.name} />
                  <span className="text-[13px] text-[var(--hc-ink)] ml-2">Nổi bật</span>
                  <Switch id={"mf" + p.id} checked={p.featured} onChange={(v) => flag(p, "featured", v)} ariaLabel={"Nổi bật: " + p.name} />
                  <button onClick={() => setDel(p)} className="ml-auto w-11 h-11 grid place-items-center rounded-xl text-[var(--hc-danger)]" aria-label={"Xoá " + p.name}><Icon name="trash" size={18} /></button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Confirm
        open={!!del} onClose={() => setDel(null)} onConfirm={remove} busy={busy}
        title="Xoá mẫu bánh?"
        text={del ? `"${del.name}" sẽ biến mất khỏi web và app, ảnh của bánh cũng bị xoá. Không khôi phục được. Muốn tạm ngừng bán thì tắt "Đang bán" thay vì xoá.` : ""}
      />
    </div>
  );
}
