import React, { useEffect, useRef, useState } from "react";
import { Icon } from "../shared/ui";
import { ProductCard } from "../shared/commerce";
import { OCCASIONS } from "../shared/data";
import { api, removeUploaded } from "../shared/catalog";
import { Link, go } from "../router";
import { Switch, Confirm, FormField, PriceInput, ImageUploader, PageHead, useToast } from "./ui";

const EMPTY = { name: "", cat: "", occ: [], price: null, old: null, desc: "", images: [], featured: false, visible: true };
const MAX_DESC = 500;

function validate(d) {
  const e = {};
  if (d.name.trim().length < 2) e.name = "Nhập tên bánh, ít nhất 2 ký tự";
  if (!d.cat) e.cat = "Chọn danh mục để bánh hiện đúng chỗ trên web";
  if (!d.price) e.price = "Nhập giá bán";
  if (d.old && d.price && d.old <= d.price) e.old = "Giá gốc phải cao hơn giá bán, hoặc để trống nếu không giảm giá";
  if (!d.images.length) e.images = "Thêm ít nhất 1 ảnh để khách thấy bánh";
  if (d.desc.length > MAX_DESC) e.desc = `Mô tả tối đa ${MAX_DESC} ký tự`;
  return e;
}

function Section({ title, sub, children }) {
  return (
    <section className="tile rounded-2xl p-4 sm:p-6">
      <h2 className="text-[16px] font-semibold text-[var(--hc-ink)]">{title}</h2>
      {sub && <p className="text-[13px] text-[var(--hc-muted)] mt-0.5">{sub}</p>}
      <div className="grid gap-4 mt-4">{children}</div>
    </section>
  );
}

export default function ProductEditor({ id }) {
  const toast = useToast();
  const isNew = !id;
  const [draft, setDraft] = useState(isNew ? EMPTY : null);
  const [initial, setInitial] = useState(isNew ? EMPTY : null);
  const [cats, setCats] = useState([]);
  const [errors, setErrors] = useState({});
  const [loadErr, setLoadErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [ask, setAsk] = useState(null); // "leave" | "delete"
  const uploads = useRef([]); // ảnh tải lên trong lần sửa này, để dọn nếu bỏ ngang

  useEffect(() => {
    api.listCategories().then(setCats).catch((e) => setLoadErr(e.message));
    if (!isNew)
      api.getProduct(id).then((p) => {
        if (!p) return setLoadErr("Không tìm thấy bánh này, có thể đã bị xoá.");
        const d = { ...EMPTY, ...p, images: p.images?.length ? p.images : p.img ? [p.img] : [], old: p.old || null };
        setDraft(d); setInitial(d);
      }).catch((e) => setLoadErr(e.message));
  }, [id]);

  const dirty = draft && initial && JSON.stringify(draft) !== JSON.stringify(initial);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (k) => (v) => {
    setDraft((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const toggleOcc = (slug) => set("occ")(draft.occ.includes(slug) ? draft.occ.filter((x) => x !== slug) : [...draft.occ, slug]);

  const leave = () => {
    removeUploaded(uploads.current.filter((u) => !initial.images.includes(u)));
    go("/admin/san-pham");
  };

  const save = async (e) => {
    e.preventDefault();
    const err = validate(draft);
    setErrors(err);
    const first = Object.keys(err)[0];
    if (first) { document.getElementById("pe-" + first)?.focus(); toast("Còn " + Object.keys(err).length + " chỗ cần sửa", "error"); return; }
    setSaving(true);
    try {
      const saved = await api.saveProduct({ ...draft, id: isNew ? undefined : id });
      // Dọn ảnh đã gỡ khỏi bánh
      removeUploaded([...initial.images, ...uploads.current].filter((u) => !draft.images.includes(u)));
      uploads.current = [];
      setInitial(draft);
      toast(isNew ? `Đã thêm "${saved.name}"` + (saved.visible ? ", bánh đã hiện trên web và app" : " (đang ẩn)") : "Đã lưu thay đổi");
      go(isNew ? "/admin/san-pham/" + saved.id : "/admin/san-pham");
    } catch (e) { toast(e.message, "error"); }
    setSaving(false);
  };

  const remove = async () => {
    setSaving(true);
    try { await api.deleteProduct({ ...initial, id }); toast(`Đã xoá "${initial.name}"`); go("/admin/san-pham"); }
    catch (e) { toast(e.message, "error"); setSaving(false); }
  };

  const back = (
    <button type="button" onClick={() => (dirty ? setAsk("leave") : go("/admin/san-pham"))} className="inline-flex items-center gap-1.5 h-9 mb-1 text-[14px] font-medium text-[var(--hc-muted)] hover:text-[var(--hc-primary)] transition-colors group">
      <Icon name="left" size={16} className="transition-transform duration-500 group-hover:-translate-x-1" />Sản phẩm
    </button>
  );

  if (loadErr)
    return (
      <div className="grid gap-5">
        <PageHead title="Không mở được bánh" back={back} />
        <div className="rounded-2xl bg-[var(--hc-danger-bg)] text-[var(--hc-danger)] px-4 py-3 text-[14px]">{loadErr}</div>
      </div>
    );
  if (!draft) return <div className="grid gap-4"><div className="skeleton h-10 w-60" /><div className="skeleton h-72 rounded-2xl" /></div>;

  const off = draft.old && draft.price && draft.old > draft.price ? Math.round((1 - draft.price / draft.old) * 100) : 0;
  const preview = { ...draft, id: id || 0, name: draft.name || "Tên bánh", price: draft.price || 0, old: off ? draft.old : undefined, img: draft.images[0] || "", rating: initial.rating || 0, reviews: initial.reviews || "0" };

  return (
    <form onSubmit={save} noValidate className="grid gap-5">
      <PageHead
        back={back}
        title={isNew ? "Thêm mẫu bánh" : draft.name || "Sửa bánh"}
        sub={isNew ? "Lưu xong, bánh hiện ngay trên web và app." : `Mã #${id}${dirty ? " · Có thay đổi chưa lưu" : ""}`}
        actions={!isNew && <a href={"#/san-pham/" + id} target="_blank" rel="noopener" className="btn btn-ghost"><Icon name="external" size={17} />Xem trên web</a>}
      />

      <div className="grid xl:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <div className="grid gap-5 min-w-0">
          <Section title="Thông tin bánh">
            <FormField id="pe-name" label="Tên bánh" error={errors.name}>
              <input id="pe-name" className={"field h-12 " + (errors.name ? "border-[var(--hc-danger)]" : "")} value={draft.name} onChange={(e) => set("name")(e.target.value)} maxLength={120} placeholder="Ví dụ: Bánh Kem Dâu Đà Lạt" aria-invalid={!!errors.name} aria-describedby={errors.name ? "pe-name-err" : undefined} />
            </FormField>
            <FormField id="pe-cat" label="Danh mục" error={errors.cat} hint={cats.length === 0 ? "Chưa có danh mục nào, hãy tạo ở trang Danh mục trước." : undefined}>
              <select id="pe-cat" className={"field h-12 cursor-pointer " + (errors.cat ? "border-[var(--hc-danger)]" : "")} value={draft.cat} onChange={(e) => set("cat")(e.target.value)} aria-invalid={!!errors.cat}>
                <option value="">Chọn danh mục…</option>
                {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}{c.visible ? "" : " (đang ẩn)"}</option>)}
              </select>
            </FormField>
            <fieldset className="grid gap-2">
              <legend className="text-[14px] font-medium text-[var(--hc-ink)]">Hợp với dịp <span className="font-normal text-[var(--hc-muted)]">(không bắt buộc, chọn nhiều)</span></legend>
              <div className="flex flex-wrap gap-2 mt-1.5">
                {OCCASIONS.map((o) => {
                  const on = draft.occ.includes(o.slug);
                  return (
                    <button key={o.slug} type="button" aria-pressed={on} onClick={() => toggleOcc(o.slug)} className={"chip h-10 gap-1.5 " + (on ? "chip-on" : "")}>
                      {on && <Icon name="check" size={14} strokeWidth={2.4} />}{o.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <FormField id="pe-desc" label="Mô tả" optional error={errors.desc}
              counter={<span className={"text-[12px] tabular-nums " + (draft.desc.length > MAX_DESC ? "text-[var(--hc-danger)]" : "text-[var(--hc-muted)]")}>{draft.desc.length}/{MAX_DESC}</span>}>
              <textarea id="pe-desc" rows={4} className={"field h-auto py-3 leading-relaxed resize-y " + (errors.desc ? "border-[var(--hc-danger)]" : "")} value={draft.desc} onChange={(e) => set("desc")(e.target.value)} placeholder="Cốt bánh, loại kem, trang trí, bảo quản…" />
            </FormField>
          </Section>

          <Section title="Ảnh bánh" sub="Ảnh đầu tiên là ảnh bìa trên web và app. Nên chụp sáng, bánh nằm giữa khung.">
            <div id="pe-images" tabIndex={-1}>
              <ImageUploader id="pe-images-input" value={draft.images} onChange={set("images")} onUploaded={(u) => { uploads.current.push(...u); }} />
            </div>
            {errors.images && <p id="pe-images-err" className="text-[13px] text-[var(--hc-danger)] -mt-2 auth-msg">{errors.images}</p>}
          </Section>

          <Section title="Giá">
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField id="pe-price" label="Giá bán" error={errors.price} hint="Giá size nhỏ nhất. Size lớn hơn tự cộng thêm trên web.">
                <PriceInput id="pe-price" value={draft.price} onChange={set("price")} error={errors.price} placeholder="299.000" />
              </FormField>
              <FormField id="pe-old" label="Giá gốc" optional error={errors.old} hint={off ? `Hiện nhãn "Giảm ${off}%" trên bánh` : "Điền khi đang giảm giá, web sẽ gạch giá này."}>
                <PriceInput id="pe-old" value={draft.old} onChange={set("old")} error={errors.old} placeholder="349.000" />
              </FormField>
            </div>
          </Section>
        </div>

        {/* Cột phải: xem trước, trạng thái, nút lưu */}
        <aside className="grid gap-5 xl:sticky xl:top-6">
          <section className="tile rounded-2xl p-4 sm:p-5">
            <h2 className="text-[16px] font-semibold text-[var(--hc-ink)]">Hiển thị</h2>
            <div className="grid mt-2 divide-y divide-[var(--hc-line)]">
              <Switch id="pe-visible" checked={draft.visible} onChange={set("visible")} label="Đang bán" hint={draft.visible ? "Khách thấy bánh trên web và app" : "Đang ẩn, khách không thấy"} />
              <Switch id="pe-featured" checked={draft.featured} onChange={set("featured")} label="Bánh nổi bật" hint="Hiện ở mục nổi bật trên trang chủ app" />
            </div>
          </section>

          <section className="tile rounded-2xl p-4 sm:p-5">
            <h2 className="text-[16px] font-semibold text-[var(--hc-ink)] mb-3">Xem trước</h2>
            <div className="max-w-[280px] mx-auto xl:max-w-none pointer-events-none" aria-hidden="true">
              <ProductCard p={preview} onAdd={() => {}} />
            </div>
          </section>

          <div className="grid gap-2">
            <button className="btn btn-primary btn-lg w-full" disabled={saving} aria-busy={saving}>
              <span>{isNew ? "Thêm bánh" : "Lưu thay đổi"}</span>
            </button>
            {!isNew && (
              <button type="button" onClick={() => setAsk("delete")} className="btn btn-lg w-full text-[var(--hc-danger)] hover:bg-[var(--hc-danger-bg)]">
                <Icon name="trash" size={17} />Xoá bánh
              </button>
            )}
          </div>
        </aside>
      </div>

      <Confirm open={ask === "leave"} onClose={() => setAsk(null)} onConfirm={leave} title="Bỏ thay đổi?" confirmLabel="Bỏ thay đổi"
        text="Các thay đổi chưa lưu sẽ mất, ảnh vừa tải lên cũng bị xoá." />
      <Confirm open={ask === "delete"} onClose={() => setAsk(null)} onConfirm={remove} busy={saving} title="Xoá mẫu bánh?"
        text={`"${initial?.name}" sẽ biến mất khỏi web và app, ảnh của bánh cũng bị xoá. Không khôi phục được.`} />
    </form>
  );
}
