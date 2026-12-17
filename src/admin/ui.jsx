import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon, Img } from "../shared/ui";
import { uploadImage } from "../shared/catalog";

/* ---------- Công tắc bật/tắt ---------- */
export function Switch({ checked, onChange, label, hint, disabled, id, ariaLabel }) {
  return (
    <label htmlFor={id} className={(label ? "flex items-start justify-between gap-4 " : "inline-flex items-center justify-center min-w-[44px] ") + "min-h-[44px] py-1 " + (disabled ? "opacity-45" : "cursor-pointer")}>
      {label && (
        <span className="min-w-0">
          <span className="block text-[14px] font-medium text-[var(--hc-ink)]">{label}</span>
          {hint && <span className="block text-[13px] text-[var(--hc-muted)] mt-0.5">{hint}</span>}
        </span>
      )}
      <span className="relative shrink-0 mt-0.5">
        <input id={id} type="checkbox" role="switch" aria-label={ariaLabel} className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span className="block w-11 h-6 rounded-full bg-[#c5d3ea] transition-colors duration-300 peer-checked:bg-[var(--hc-primary)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--hc-primary)]" />
        <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

/* ---------- Thông báo nhỏ ở đáy màn ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((text, tone = "success") => {
    const id = Math.random();
    setItems((s) => [...s, { id, text, tone }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), tone === "error" ? 6000 : 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      {createPortal(
        <div className="fixed z-[70] bottom-5 left-1/2 -translate-x-1/2 grid gap-2 w-[min(92vw,420px)] pointer-events-none" aria-live="polite">
          {items.map((t) => (
            <div key={t.id} role={t.tone === "error" ? "alert" : "status"} className="auth-swap pointer-events-auto rounded-2xl px-4 py-3 flex items-start gap-3 text-[14px] font-medium bg-[#0e2a5e] text-white shadow-[0_20px_40px_-20px_rgba(14,42,94,.8)]">
              <Icon name={t.tone === "error" ? "alert" : "check"} size={18} strokeWidth={2.2} className={"mt-0.5 shrink-0 " + (t.tone === "error" ? "text-[#fca5a5]" : "text-[#86efac]")} />
              <span>{t.text}</span>
            </div>
          ))}
        </div>,
        document.body
      )}
    </ToastCtx.Provider>
  );
}

/* ---------- Hộp thoại: giữa màn trên máy tính, trượt từ đáy trên điện thoại ---------- */
export function Modal({ open, onClose, title, children, footer, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    setTimeout(() => ref.current?.querySelector("input, select, textarea, button:not([data-close])")?.focus(), 30);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-6">
      <button data-close className="absolute inset-0 bg-[#0e2a5e]/40 backdrop-blur-[2px] modal-fade" onClick={onClose} aria-label="Đóng" tabIndex={-1} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title}
        className={"relative w-full max-h-[92dvh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl shadow-[0_30px_60px_-30px_rgba(14,42,94,.7)] modal-rise " + (wide ? "sm:max-w-[640px]" : "sm:max-w-[440px]")}>
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 h-16 shrink-0 border-b border-[var(--hc-line)]">
          <h2 className="text-[17px] font-bold text-[var(--hc-ink)] truncate">{title}</h2>
          <button data-close onClick={onClose} className="w-10 h-10 -mr-2 grid place-items-center rounded-xl text-[var(--hc-muted)] hover:bg-[var(--hc-primary-soft)] hover:text-[var(--hc-primary)] transition-colors" aria-label="Đóng"><Icon name="x" size={20} /></button>
        </div>
        <div className="px-5 sm:px-6 py-5 overflow-y-auto">{children}</div>
        {footer && <div className="px-5 sm:px-6 py-4 border-t border-[var(--hc-line)] flex flex-col-reverse sm:flex-row sm:justify-end gap-2 shrink-0 safe-b-modal">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

export function Confirm({ open, title, text, confirmLabel = "Xoá", onConfirm, onClose, busy, danger = true }) {
  return (
    <Modal open={open} onClose={onClose} title={title}
      footer={<>
        {danger && <button className="btn btn-ghost btn-lg" onClick={onClose}>Huỷ</button>}
        <button className={"btn btn-lg " + (danger ? "bg-[var(--hc-danger)] text-white hover:bg-[#991b1b]" : "btn-primary")} onClick={onConfirm} disabled={busy} aria-busy={busy}><span>{confirmLabel}</span></button>
      </>}>
      <p className="text-[15px]">{text}</p>
    </Modal>
  );
}

/* ---------- Ô nhập có nhãn ---------- */
export function FormField({ id, label, hint, error, optional, children, counter }) {
  return (
    <div className="grid gap-1.5 content-start">
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-medium text-[var(--hc-ink)]">
          {label}{optional && <span className="font-normal text-[var(--hc-muted)]"> (không bắt buộc)</span>}
        </label>
        {counter}
      </div>
      {children}
      {error ? <p id={id + "-err"} className="text-[13px] text-[var(--hc-danger)] auth-msg">{error}</p> : hint ? <p className="text-[13px] text-[var(--hc-muted)]">{hint}</p> : null}
    </div>
  );
}

/* Giá tiền: gõ số, tự chấm hàng nghìn, chữ "đ" cố định bên phải */
export function PriceInput({ id, value, onChange, error, placeholder = "0" }) {
  const shown = value ? Number(value).toLocaleString("vi-VN") : "";
  return (
    <span className="relative block">
      <input id={id} inputMode="numeric" className={"field h-12 pr-10 tabular-nums " + (error ? "border-[var(--hc-danger)]" : "")}
        value={shown} placeholder={placeholder} aria-invalid={!!error} aria-describedby={error ? id + "-err" : undefined}
        onChange={(e) => { const n = e.target.value.replace(/\D/g, "").slice(0, 10); onChange(n ? Number(n) : null); }} />
      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-[var(--hc-muted)] pointer-events-none">đ</span>
    </span>
  );
}

/* ---------- Khung ảnh: kéo thả hoặc bấm chọn, ảnh đầu là ảnh bìa ---------- */
export function ImageUploader({ value, onChange, max = 8, single = false, onUploaded, id = "images" }) {
  const [busy, setBusy] = useState(0);
  const [errors, setErrors] = useState([]);
  const [over, setOver] = useState(false);
  const input = useRef(null);
  const room = single ? 1 : max - value.length;

  const add = async (files) => {
    const list = [...files].slice(0, single ? 1 : room);
    if (!list.length) { if (files.length) setErrors([`Mỗi bánh tối đa ${max} ảnh`]); return; }
    setErrors([]); setBusy(list.length);
    const urls = [], errs = [];
    await Promise.all(list.map(async (f) => {
      try { urls.push(await uploadImage(f)); } catch (e) { errs.push(f.name + ": " + e.message); } finally { setBusy((n) => n - 1); }
    }));
    if (urls.length) { onUploaded?.(urls); onChange(single ? urls.slice(0, 1) : [...value, ...urls]); }
    setErrors(errs);
  };
  const move = (i, d) => { const n = [...value]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n); };
  const cover = (i) => onChange([value[i], ...value.filter((_, j) => j !== i)]);
  const remove = (i) => onChange(value.filter((_, j) => j !== i));
  const iconBtn = "w-11 h-11 sm:w-9 sm:h-9 grid place-items-center rounded-lg text-[var(--hc-ink)] hover:bg-[var(--hc-primary-soft)] hover:text-[var(--hc-primary)] transition-colors disabled:opacity-30 disabled:pointer-events-none";

  return (
    <div className="grid gap-3">
      {value.length > 0 && (
        <ul className={"grid gap-3 " + (single ? "grid-cols-1 max-w-[240px]" : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4")}>
          {value.map((src, i) => (
            <li key={src + i} className="tile rounded-2xl p-1.5 group">
              <div className="relative">
                <Img src={src} alt={"Ảnh " + (i + 1)} className="w-full aspect-square rounded-xl" />
                {i === 0 && !single && <span className="absolute left-2 top-2 badge bg-[var(--hc-primary)] text-white">Ảnh bìa</span>}
              </div>
              <div className="flex items-center justify-between mt-1">
                {single ? <span className="text-[13px] text-[var(--hc-muted)] px-1">Ảnh danh mục</span> : (
                  <span className="flex">
                    <button type="button" className={iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Chuyển ảnh ${i + 1} sang trái`}><Icon name="left" size={17} /></button>
                    <button type="button" className={iconBtn} onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label={`Chuyển ảnh ${i + 1} sang phải`}><Icon name="right" size={17} /></button>
                    {i > 0 && <button type="button" className={iconBtn} onClick={() => cover(i)} aria-label={`Đặt ảnh ${i + 1} làm ảnh bìa`} title="Đặt làm ảnh bìa"><Icon name="image" size={17} /></button>}
                  </span>
                )}
                <button type="button" className={iconBtn + " hover:!text-[var(--hc-danger)] hover:!bg-[var(--hc-danger-bg)]"} onClick={() => remove(i)} aria-label={`Xoá ảnh ${i + 1}`}><Icon name="trash" size={17} /></button>
              </div>
            </li>
          ))}
          {Array.from({ length: busy }).map((_, i) => (
            <li key={"b" + i} className="tile rounded-2xl p-1.5" aria-label="Đang tải ảnh lên">
              <div className="skeleton w-full aspect-square rounded-xl grid place-items-center"><span className="hc-spin hc-spin-lg" /></div>
              <div className="h-11 sm:h-9 mt-1 px-1 flex items-center text-[13px] text-[var(--hc-muted)]">Đang tải lên…</div>
            </li>
          ))}
        </ul>
      )}

      {(room > 0 || single) && (
        <div
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
          className={"rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-colors duration-300 " + (over ? "border-[var(--hc-primary)] bg-[var(--hc-primary-soft)]" : "border-[#b9cdee] bg-white/60 hover:border-[#7fa6e3]")}
        >
          {value.length === 0 && busy > 0 ? (
            <div className="flex items-center justify-center gap-3 text-[14px] text-[var(--hc-ink)]"><span className="hc-spin" />Đang tải {busy} ảnh lên…</div>
          ) : (
            <>
              <span className="w-12 h-12 mx-auto rounded-2xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name="upload" size={22} /></span>
              <p className="text-[14px] text-[var(--hc-ink)] font-medium mt-3">
                Kéo thả ảnh vào đây hoặc{" "}
                <button type="button" onClick={() => input.current.click()} className="ul-link font-semibold text-[var(--hc-primary)]">chọn từ máy</button>
              </p>
              <p className="text-[13px] text-[var(--hc-muted)] mt-1">
                {single ? "Một ảnh, JPG/PNG/WebP." : `JPG/PNG/WebP, còn thêm được ${room} ảnh.`} Ảnh tự thu nhỏ trước khi tải lên.
              </p>
            </>
          )}
          <input id={id} ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple={!single} className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </div>
      )}
      {errors.map((e) => <p key={e} className="text-[13px] text-[var(--hc-danger)] auth-msg">{e}</p>)}
    </div>
  );
}

/* Đầu trang quản trị: tên trang, mô tả, nút bên phải */
export function PageHead({ title, sub, actions, back }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back}
        <h1 className="text-[24px] sm:text-[26px] font-bold text-[var(--hc-ink)] leading-tight">{title}</h1>
        {sub && <p className="text-[14px] text-[var(--hc-muted)] mt-1">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
