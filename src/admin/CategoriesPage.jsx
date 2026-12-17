import React, { useEffect, useRef, useState } from "react";
import { Icon, Img } from "../shared/ui";
import { CATEGORY_GROUPS } from "../shared/data";
import { api, slugify, removeUploaded } from "../shared/catalog";
import { Switch, Modal, Confirm, FormField, ImageUploader, PageHead, useToast } from "./ui";

const EMPTY = { slug: "", name: "", group: "cake", desc: "", img: "", visible: true };

function Editor({ open, value, original, onClose, onSaved, existing }) {
  const toast = useToast();
  const [d, setD] = useState(value);
  const [slugTouched, setSlugTouched] = useState(!!original);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const uploads = useRef([]);
  useEffect(() => { setD(value); setErrors({}); setSlugTouched(!!original); uploads.current = []; }, [value, original, open]);

  const set = (k) => (v) => {
    setD((s) => ({ ...s, [k]: v, ...(k === "name" && !slugTouched ? { slug: slugify(v) } : {}) }));
    setErrors((e) => ({ ...e, [k]: undefined, ...(k === "name" ? { slug: undefined } : {}) }));
  };

  const close = () => { removeUploaded(uploads.current.filter((u) => u !== value.img)); onClose(); };

  const save = async (e) => {
    e?.preventDefault();
    const err = {};
    if (d.name.trim().length < 2) err.name = "Nhập tên danh mục";
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) err.slug = "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang";
    else if (d.slug !== original && existing.includes(d.slug)) err.slug = "Mã này đã có, hãy đặt mã khác";
    setErrors(err);
    if (Object.keys(err).length) { document.getElementById("ce-" + Object.keys(err)[0])?.focus(); return; }
    setBusy(true);
    try {
      await api.saveCategory(d, original);
      if (value.img && value.img !== d.img) removeUploaded([value.img]);
      removeUploaded(uploads.current.filter((u) => u !== d.img));
      toast(original ? "Đã lưu danh mục" : `Đã thêm danh mục "${d.name.trim()}"`);
      onSaved();
    } catch (e2) { toast(e2.message, "error"); }
    setBusy(false);
  };

  return (
    <Modal open={open} onClose={close} wide title={original ? "Sửa danh mục" : "Thêm danh mục"}
      footer={<>
        <button type="button" className="btn btn-ghost btn-lg" onClick={close}>Huỷ</button>
        <button type="button" className="btn btn-primary btn-lg" onClick={save} disabled={busy} aria-busy={busy}><span>{original ? "Lưu" : "Thêm danh mục"}</span></button>
      </>}>
      <form onSubmit={save} noValidate className="grid gap-4">
        <FormField id="ce-name" label="Tên danh mục" error={errors.name}>
          <input id="ce-name" className={"field h-12 " + (errors.name ? "border-[var(--hc-danger)]" : "")} value={d.name} onChange={(e) => set("name")(e.target.value)} placeholder="Ví dụ: Bánh kem bắp" aria-invalid={!!errors.name} />
        </FormField>
        <FormField id="ce-slug" label="Mã trên đường dẫn" error={errors.slug}
          hint={original && d.slug !== original ? "Đổi mã thì đường dẫn cũ của danh mục sẽ không mở được nữa." : `Trang danh mục: /danh-muc/${d.slug || "…"}`}>
          <input id="ce-slug" className={"field h-12 font-mono text-[14px] " + (errors.slug ? "border-[var(--hc-danger)]" : "")} value={d.slug}
            onChange={(e) => { setSlugTouched(true); set("slug")(slugify(e.target.value) + (e.target.value.endsWith("-") ? "-" : "")); }} aria-invalid={!!errors.slug} />
        </FormField>
        <fieldset>
          <legend className="text-[14px] font-medium text-[var(--hc-ink)] mb-2">Nhóm</legend>
          <div className="grid sm:grid-cols-2 gap-2" role="radiogroup">
            {CATEGORY_GROUPS.map(([g, t]) => (
              <button key={g} type="button" role="radio" aria-checked={d.group === g} onClick={() => set("group")(g)}
                className={"rounded-xl border px-4 py-3 text-left transition-colors " + (d.group === g ? "border-[var(--hc-primary)] bg-[var(--hc-primary-soft)]" : "border-[var(--hc-line)] bg-white hover:border-[#9cc0f2]")}>
                <span className={"block text-[14px] font-semibold " + (d.group === g ? "text-[var(--hc-primary)]" : "text-[var(--hc-ink)]")}>{t}</span>
                <span className="block text-[13px] text-[var(--hc-muted)]">{g === "cake" ? "Có chọn size 12/16/20cm" : "Bán theo hộp, không chọn size"}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <FormField id="ce-desc" label="Mô tả ngắn" optional>
          <input id="ce-desc" className="field h-12" value={d.desc} onChange={(e) => set("desc")(e.target.value)} maxLength={120} placeholder="Hiện dưới tên danh mục trên web" />
        </FormField>
        <div className="grid gap-1.5">
          <span className="text-[14px] font-medium text-[var(--hc-ink)]">Ảnh đại diện</span>
          <ImageUploader id="ce-img" single value={d.img ? [d.img] : []} onChange={(v) => set("img")(v[0] || "")} onUploaded={(u) => uploads.current.push(...u)} />
        </div>
        <Switch id="ce-visible" checked={d.visible} onChange={set("visible")} label="Hiện trên web và app" hint="Tắt thì danh mục và mọi bánh trong đó đều ẩn với khách" />
      </form>
    </Modal>
  );
}

export default function CategoriesPage() {
  const toast = useToast();
  const [cats, setCats] = useState(null);
  const [counts, setCounts] = useState({});
  const [err, setErr] = useState("");
  const [edit, setEdit] = useState(null); // { value, original }
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setErr("");
    Promise.all([api.listCategories(), api.listProducts()])
      .then(([c, p]) => { setCats(c); setCounts(p.reduce((m, x) => ({ ...m, [x.cat]: (m[x.cat] || 0) + 1 }), {})); })
      .catch((e) => setErr(e.message));
  };
  useEffect(load, []);

  const move = async (i, d) => {
    const prev = cats;
    const next = [...cats]; [next[i], next[i + d]] = [next[i + d], next[i]];
    setCats(next);
    try { await api.moveCategory(prev, i, i + d); } catch (e) { setCats(prev); toast(e.message, "error"); }
  };

  const remove = async () => {
    setBusy(true);
    try { await api.deleteCategory(del); toast(`Đã xoá danh mục "${del.name}"`); setDel(null); load(); }
    catch (e) { toast(e.message, "error"); }
    setBusy(false);
  };

  const iconBtn = "w-10 h-10 grid place-items-center rounded-xl text-[var(--hc-ink)] hover:bg-[var(--hc-primary-soft)] hover:text-[var(--hc-primary)] transition-colors disabled:opacity-30 disabled:pointer-events-none";

  return (
    <div className="grid gap-5">
      <PageHead title="Danh mục" sub="Thứ tự ở đây là thứ tự hiện trên menu và trang chủ web."
        actions={<button onClick={() => setEdit({ value: EMPTY, original: null })} className="btn btn-primary btn-lg"><Icon name="plus" size={18} />Thêm danh mục</button>} />

      {err && (
        <div className="rounded-2xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 flex flex-wrap items-center gap-3 text-[14px]">
          <Icon name="alert" size={18} /><span className="flex-1">{err}</span>
          <button onClick={load} className="btn btn-sm bg-white text-[var(--hc-danger)]">Thử lại</button>
        </div>
      )}

      {!cats && !err && <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}</div>}

      {cats && cats.length === 0 && (
        <div className="tile rounded-2xl px-6 py-12 text-center">
          <h2 className="text-[17px] font-semibold text-[var(--hc-ink)]">Chưa có danh mục</h2>
          <p className="text-[14px] mt-1">Tạo danh mục trước, rồi mới thêm bánh vào.</p>
        </div>
      )}

      {cats && cats.length > 0 && (
        <ol className="grid sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {cats.map((c, i) => (
            <li key={c.slug} className={"tile rounded-2xl p-3 flex gap-3 transition-[transform,box-shadow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 hover:shadow-[0_22px_40px_-22px_rgba(21,91,196,.55)] " + (c.visible ? "" : "bg-[#f8fafc]")}>
              <button onClick={() => setEdit({ value: c, original: c.slug })} className="shrink-0" aria-label={"Sửa " + c.name}>
                <Img src={c.img} alt="" className={"w-20 h-20 rounded-xl " + (c.visible ? "" : "opacity-50")} />
              </button>
              <div className="min-w-0 flex-1 flex flex-col">
                <div className="flex items-start gap-2">
                  <span className="text-[12px] font-semibold text-[var(--hc-muted)] tabular-nums mt-0.5">{i + 1}.</span>
                  <button onClick={() => setEdit({ value: c, original: c.slug })} className="text-left min-w-0">
                    <span className="block text-[15px] font-semibold text-[var(--hc-ink)] leading-snug hover:text-[var(--hc-primary)] transition-colors">{c.name}</span>
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[12px]">
                  <span className="text-[var(--hc-muted)]">{counts[c.slug] || 0} bánh</span>
                  <span className="badge bg-[var(--hc-primary-soft)] text-[var(--hc-primary)]">{c.group === "cake" ? "Bánh kem" : "Bánh nhỏ"}</span>
                  {!c.visible && <span className="badge bg-[var(--hc-panel)] text-[var(--hc-muted)] border border-[var(--hc-line)]">Đang ẩn</span>}
                </div>
                <div className="flex items-center mt-auto pt-1 -ml-2">
                  <button className={iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label={"Đưa " + c.name + " lên trên"}><Icon name="chevUp" size={17} /></button>
                  <button className={iconBtn} onClick={() => move(i, 1)} disabled={i === cats.length - 1} aria-label={"Đưa " + c.name + " xuống dưới"}><Icon name="chevDown" size={17} /></button>
                  <button className={iconBtn} onClick={() => setEdit({ value: c, original: c.slug })} aria-label={"Sửa " + c.name}><Icon name="pencil" size={16} /></button>
                  <button className={iconBtn + " ml-auto hover:!bg-[var(--hc-danger-bg)] hover:!text-[var(--hc-danger)]"} onClick={() => setDel(c)} aria-label={"Xoá " + c.name}><Icon name="trash" size={16} /></button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      <Editor open={!!edit} value={edit?.value || EMPTY} original={edit?.original} existing={(cats || []).map((c) => c.slug)}
        onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />

      <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={del && counts[del.slug] ? () => setDel(null) : remove} busy={busy} danger={!(del && counts[del.slug])}
        title={del && counts[del.slug] ? "Chưa xoá được danh mục" : "Xoá danh mục?"}
        confirmLabel={del && counts[del.slug] ? "Đã hiểu" : "Xoá"}
        text={del ? (counts[del.slug]
          ? `"${del.name}" còn ${counts[del.slug]} bánh. Hãy chuyển các bánh này sang danh mục khác hoặc xoá chúng trước. Muốn tạm ẩn thì sửa danh mục và tắt "Hiện trên web và app".`
          : `"${del.name}" sẽ bị xoá khỏi web và app. Không khôi phục được.`) : ""} />
    </div>
  );
}
