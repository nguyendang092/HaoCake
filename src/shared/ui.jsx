import React, { useEffect, useRef, useState } from "react";

/* ---------- Icon: nét 1.75, cỡ theo prop ---------- */
const P = {
  search: [<circle key="a" cx="11" cy="11" r="8" />, <path key="b" d="m21 21-4.3-4.3" />],
  cart: [
    <circle key="a" cx="8" cy="21" r="1" />,
    <circle key="b" cx="19" cy="21" r="1" />,
    <path key="c" d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />,
  ],
  user: [<path key="a" d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />, <circle key="b" cx="12" cy="7" r="4" />],
  bell: [<path key="a" d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />, <path key="b" d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />],
  truck: [
    <path key="a" d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />,
    <path key="b" d="M15 18H9" />,
    <path key="c" d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />,
    <circle key="d" cx="17" cy="18" r="2" />,
    <circle key="e" cx="7" cy="18" r="2" />,
  ],
  shield: [
    <path key="a" d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />,
    <path key="b" d="m9 12 2 2 4-4" />,
  ],
  gift: [
    <rect key="a" x="3" y="8" width="18" height="4" rx="1" />,
    <path key="b" d="M12 8v13" />,
    <path key="c" d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />,
    <path key="d" d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />,
  ],
  headset: [
    <path key="a" d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />,
  ],
  heart: [
    <path key="a" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
  ],
  trash: [
    <path key="a" d="M3 6h18" />,
    <path key="b" d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />,
    <path key="c" d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />,
  ],
  plus: [<path key="a" d="M5 12h14" />, <path key="b" d="M12 5v14" />],
  minus: [<path key="a" d="M5 12h14" />],
  right: [<path key="a" d="M5 12h14" />, <path key="b" d="m12 5 7 7-7 7" />],
  left: [<path key="a" d="m12 19-7-7 7-7" />, <path key="b" d="M19 12H5" />],
  chevDown: [<path key="a" d="m6 9 6 6 6-6" />],
  chevRight: [<path key="a" d="m9 18 6-6-6-6" />],
  home: [
    <path key="a" d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />,
    <path key="b" d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  ],
  grid: [
    <rect key="a" x="3" y="3" width="7" height="7" rx="1.5" />,
    <rect key="b" x="14" y="3" width="7" height="7" rx="1.5" />,
    <rect key="c" x="14" y="14" width="7" height="7" rx="1.5" />,
    <rect key="d" x="3" y="14" width="7" height="7" rx="1.5" />,
  ],
  receipt: [
    <rect key="a" x="8" y="2" width="8" height="4" rx="1" />,
    <path key="b" d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />,
    <path key="c" d="M12 11h4M12 16h4M8 11h.01M8 16h.01" />,
  ],
  box: [
    <path key="a" d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />,
    <path key="b" d="M12 22V12" />,
    <path key="c" d="m3.3 7 8.7 5 8.7-5" />,
  ],
  users: [
    <path key="a" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />,
    <circle key="b" cx="9" cy="7" r="4" />,
    <path key="c" d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
  ],
  tag: [
    <path key="a" d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />,
    <circle key="b" cx="7.5" cy="7.5" r="1" />,
  ],
  chart: [<path key="a" d="M3 3v16a2 2 0 0 0 2 2h16" />, <path key="b" d="m19 9-5 5-4-4-3 3" />],
  sliders: [
    <path key="a" d="M20 7h-9M14 17H5" />,
    <circle key="b" cx="17" cy="17" r="3" />,
    <circle key="c" cx="7" cy="7" r="3" />,
  ],
  logout: [<path key="a" d="m16 17 5-5-5-5M21 12H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />],
  check: [<path key="a" d="M20 6 9 17l-5-5" />],
  phone: [
    <path key="a" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />,
  ],
  pin: [
    <path key="a" d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />,
    <circle key="b" cx="12" cy="10" r="3" />,
  ],
  lock: [<rect key="a" x="3" y="11" width="18" height="11" rx="2" />, <path key="b" d="M7 11V7a5 5 0 0 1 10 0v4" />],
  pencil: [<path key="a" d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />, <path key="b" d="m15 5 4 4" />],
  image: [<rect key="a" width="18" height="18" x="3" y="3" rx="2" />, <circle key="b" cx="9" cy="9" r="2" />, <path key="c" d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />],
  upload: [<path key="a" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />, <path key="b" d="m17 8-5-5-5 5" />, <path key="c" d="M12 3v12" />],
  chevUp: [<path key="a" d="m18 15-6-6-6 6" />],
  external: [<path key="a" d="M15 3h6v6" />, <path key="b" d="M10 14 21 3" />, <path key="c" d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />],
  alert: [<circle key="a" cx="12" cy="12" r="10" />, <path key="b" d="M12 8v4" />, <path key="c" d="M12 16h.01" />],
  eyeOff: [
    <path key="a" d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />,
    <path key="b" d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />,
    <path key="c" d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />,
    <path key="d" d="m2 2 20 20" />,
  ],
  eye: [
    <path key="a" d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />,
    <circle key="b" cx="12" cy="12" r="3" />,
  ],
  card: [<rect key="a" x="2" y="5" width="20" height="14" rx="2" />, <path key="b" d="M2 10h20" />],
  cash: [<rect key="a" x="2" y="6" width="20" height="12" rx="2" />, <circle key="b" cx="12" cy="12" r="2" />],
  calendar: [
    <rect key="a" x="3" y="4" width="18" height="18" rx="2" />,
    <path key="b" d="M16 2v4M8 2v4M3 10h18" />,
  ],
  inbox: [
    <path key="a" d="M22 12h-6l-2 3h-4l-2-3H2" />,
    <path key="b" d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />,
  ],
  x: [<path key="a" d="M18 6 6 18M6 6l12 12" />],
  copy: [<rect key="a" width="14" height="14" x="8" y="8" rx="2" />, <path key="b" d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />],
  clock: [<circle key="a" cx="12" cy="12" r="10" />, <path key="b" d="M12 6v6l4 2" />],
  menu: [<path key="a" d="M4 6h16M4 12h16M4 18h16" />],
};

export function Icon({ name, size = 18, className = "", strokeWidth = 1.75 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={"shrink-0 " + className}
      aria-hidden="true"
    >
      {P[name]}
    </svg>
  );
}

export function Star({ size = 13 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="var(--hc-star)" aria-hidden="true" className="shrink-0">
      <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
    </svg>
  );
}

/* Logo: cupcake trong ô bo tròn + chữ Hảo Cake */
export function CupcakeMark({ size = 32, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className={"shrink-0 " + className}>
      <path d="M7 17h18l-2.4 10a2 2 0 0 1-1.95 1.5H11.35A2 2 0 0 1 9.4 27z" fill="currentColor" opacity=".18" />
      <path d="M7 17h18l-2.4 10a2 2 0 0 1-1.95 1.5H11.35A2 2 0 0 1 9.4 27zM12.5 17l1 11.5M19.5 17l-1 11.5M16 17v11.5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M6.5 17a3.5 3.5 0 0 1 1.6-6.6A5 5 0 0 1 16 6.5a5 5 0 0 1 7.9 3.9A3.5 3.5 0 0 1 25.5 17z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" fill="#fff" />
      <circle cx="16" cy="4" r="1.7" fill="currentColor" />
    </svg>
  );
}

export function Logo({ size = "md", tagline = true, light = false }) {
  const s = size === "sm" ? { mark: 26, text: "text-[20px]" } : size === "lg" ? { mark: 44, text: "text-[38px]" } : { mark: 34, text: "text-[24px]" };
  return (
    <div className={"flex items-center gap-2 whitespace-nowrap " + (light ? "text-white" : "text-[var(--hc-ink)]")}>
      <CupcakeMark size={s.mark} className={light ? "text-white" : "text-[var(--hc-primary)]"} />
      <div className="leading-none">
        <div className={"font-logo " + s.text}>Hảo Cake</div>
        {tagline && (
          <div className={"mt-1 text-[11px] font-medium " + (light ? "text-white/70" : "text-[var(--hc-muted)]")}>
            Ngọt ngào từng khoảnh khắc
          </div>
        )}
      </div>
    </div>
  );
}

export const vnd = (n) => n.toLocaleString("vi-VN") + "đ";

export function Rating({ value, count, className = "" }) {
  if (!value || count === "0")
    return <div className={"text-[12px] text-[var(--hc-muted)] " + className}>Chưa có đánh giá</div>;
  return (
    <div className={"flex items-center gap-1 text-[12px] text-[var(--hc-muted)] " + className}>
      <Star />
      <span className="font-semibold text-[var(--hc-ink)]">{Number(value).toFixed(1).replace(".", ",")}</span>
      <span>({count} đánh giá)</span>
    </div>
  );
}

// Hàng 5 sao, sao rỗng màu đường kẻ
export function Stars({ value, size = 14 }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={value + " trên 5 sao"}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i <= Math.round(value) ? "var(--hc-star)" : "#d6e4fa"} aria-hidden="true">
          <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
        </svg>
      ))}
    </span>
  );
}

export function Qty({ value = 1, small = false }) {
  const b = small ? "w-6 h-6" : "w-8 h-8";
  return (
    <div className="inline-flex items-center gap-1">
      <button className={b + " grid place-items-center rounded-lg text-[var(--hc-muted)] hover:bg-[var(--hc-primary-soft)]"} aria-label="Giảm">
        <Icon name="minus" size={small ? 14 : 16} />
      </button>
      <span className={"tabular-nums font-semibold text-[var(--hc-ink)] text-center " + (small ? "w-5 text-[13px]" : "w-7 text-[15px]")}>{value}</span>
      <button className={b + " grid place-items-center rounded-lg text-[var(--hc-primary)] hover:bg-[var(--hc-primary-soft)]"} aria-label="Tăng">
        <Icon name="plus" size={small ? 14 : 16} />
      </button>
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    processing: ["Đang xử lý", "bg-[var(--hc-warning-bg)] text-[var(--hc-warning)]"],
    delivered: ["Đã giao", "bg-[var(--hc-success-bg)] text-[var(--hc-success)]"],
    shipping: ["Đang giao", "bg-[var(--hc-primary-soft)] text-[var(--hc-primary)]"],
    cancelled: ["Đã huỷ", "bg-[var(--hc-danger-bg)] text-[var(--hc-danger)]"],
  };
  const [label, cls] = map[status];
  return <span className={"badge " + cls}>{label}</span>;
}

export function Img({ src, alt, className = "" }) {
  if (!src)
    return (
      <div role="img" aria-label={alt || "Chưa có ảnh"} className={"grid place-items-center bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] " + className}>
        <CupcakeMark size={36} className="opacity-60" />
      </div>
    );
  return <LoadImg key={src} src={src} alt={alt} className={className} />;
}

// Khung bọc ảnh để ảnh phóng nhẹ khi rê chuột mà không tràn góc bo (.img-frame trong styles.css).
// Lúc ảnh đang tải, khung là .skeleton; tải xong ảnh hiện dần từ nhoè sang nét.
function LoadImg({ src, alt, className }) {
  const [ok, setOk] = useState(false);
  const ref = useRef(null);
  useEffect(() => { if (ref.current?.complete && ref.current.naturalWidth) setOk(true); }, []);
  return (
    <span className={"img-frame block overflow-hidden " + (ok ? "bg-[var(--hc-primary-soft)] " : "skeleton ") + className}>
      <img ref={ref} src={src} alt={alt} loading="lazy" decoding="async" onLoad={() => setOk(true)} onError={() => setOk(true)}
        className={"w-full h-full object-cover" + (ok ? "" : " is-loading")} />
    </span>
  );
}

/* Màn chờ có dấu hiệu tiệm. Dùng khi chờ cả màn mà chưa biết nội dung trông ra sao.
   delay: chờ ngắn hơn ~0,25s thì không hiện, tránh chớp. */
export function Loader({ label = "Đang tải", sub, size = 76, delay = true, className = "" }) {
  return (
    <div role="status" aria-live="polite" className={"hc-loader " + (delay ? "is-delayed " : "") + className}>
      <div className="hc-loader-mark" style={{ "--size": size + "px" }}>
        <span className="hc-loader-core"><CupcakeMark size={Math.round(size * 0.4)} /></span>
      </div>
      <div className="hc-loader-label">{label}<span className="hc-dots" aria-hidden="true"><i /><i /><i /></span></div>
      {sub && <p className="hc-loader-sub">{sub}</p>}
    </div>
  );
}

/* Vòng xoay nhỏ trong dòng chữ, trong ô */
export const Spin = ({ size = "md", className = "", label }) => (
  <span className={"hc-spin " + (size === "sm" ? "hc-spin-sm " : size === "lg" ? "hc-spin-lg " : "") + className} role={label ? "status" : undefined} aria-label={label} aria-hidden={label ? undefined : true} />
);

/* Trái tim nét vẽ tay trang trí */
export function Doodle({ className = "", size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className={"pointer-events-none " + className}>
      <path d="M16 27S4 19.5 4 11.5A6 6 0 0 1 16 9a6 6 0 0 1 12 2.5C28 19.5 16 27 16 27Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Dải trượt ngang một dòng, có nút trước / sau ----------
   Dùng: <Rail title={<h2>…</h2>} action={<Link>Xem tất cả</Link>} label="Danh mục bánh" auto>{các thẻ}</Rail>
   Số thẻ thấy cùng lúc đặt bằng biến --per trên className của track (perClass). Trên điện thoại
   để lẻ (2,3) cho thẻ cuối lộ một phần, người dùng biết vuốt được.
   auto: dải tự trôi chậm từ phải sang trái, nối vòng không có điểm dừng. Dừng khi rê chuột, chạm,
   hay focus bằng bàn phím; tự chạy lại sau 2 giây. Không chạy khi người dùng bật giảm chuyển động. */
export function Rail({ title, action, label, children, auto = false, speed = 28, perClass = "[--per:2.3] sm:[--per:4] lg:[--per:5] xl:[--per:6] 2xl:[--per:7]" }) {
  const ref = useRef(null);
  const id = React.useId();
  const items = React.Children.toArray(children);
  const [edge, setEdge] = useState({ start: true, end: false, fits: false });
  const [loop, setLoop] = useState(false); // đang tự trôi (đã nhân đôi thẻ để nối vòng)
  const hold = useRef(0); // > 0: đang dừng (rê chuột, chạm, focus)
  const resumeAt = useRef(0);
  const pos = useRef(0);

  const stepOf = (t) => {
    const item = t.firstElementChild;
    return item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(t).columnGap || 0) : 0;
  };
  const measure = React.useCallback(() => {
    const t = ref.current;
    if (!t) return;
    const step = stepOf(t);
    const fits = step * items.length - 2 <= t.clientWidth + 1;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLoop(auto && !fits && !reduce);
    const max = t.scrollWidth - t.clientWidth;
    setEdge({ start: t.scrollLeft <= 2, end: t.scrollLeft >= max - 2, fits });
  }, [auto, items.length]);
  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [measure]);

  // Tự trôi: cộng dồn vị trí theo thời gian thật, qua hết nửa đầu thì lùi đúng nửa (nửa sau là bản sao) nên không thấy chỗ nối
  useEffect(() => {
    if (!loop) return;
    const t = ref.current;
    pos.current = t.scrollLeft;
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = Math.min(64, now - last);
      last = now;
      const half = t.scrollWidth / 2;
      if (Math.abs(t.scrollLeft - pos.current) > 2) pos.current = t.scrollLeft; // người dùng vừa cuộn tay hay bấm nút
      if (!hold.current && now >= resumeAt.current) {
        pos.current += (speed * dt) / 1000;
        if (pos.current >= half) pos.current -= half;
        t.scrollLeft = pos.current;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [loop, speed]);

  const pause = () => { hold.current += 1; };
  const resume = () => { hold.current = Math.max(0, hold.current - 1); resumeAt.current = performance.now() + 2000; };

  // Mỗi lần bấm trượt đúng số thẻ đang thấy trọn vẹn
  const move = (dir) => {
    const t = ref.current;
    const step = stepOf(t);
    if (!step) return;
    const per = Math.max(1, Math.floor((t.clientWidth + 1) / step));
    const half = t.scrollWidth / 2;
    // Đang nối vòng mà lùi quá đầu: nhảy sang bản sao trước (không thấy) rồi mới lùi
    if (loop && dir < 0 && t.scrollLeft < per * step) t.scrollLeft += half;
    if (loop && dir > 0 && t.scrollLeft + per * step >= half * 2 - t.clientWidth) t.scrollLeft -= half;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Khớp mép trái vào đầu một thẻ
    const target = Math.round((t.scrollLeft + dir * per * step) / step) * step;
    t.scrollTo({ left: target, behavior: smooth ? "smooth" : "auto" });
    resumeAt.current = performance.now() + 2500;
  };

  const btn = "rail-btn w-11 h-11 rounded-full grid place-items-center";
  return (
    <div role="region" aria-roledescription="dải trượt" aria-label={label}>
      <div className="flex items-center justify-between mb-5 gap-4">
        {title}
        <div className="flex items-center gap-2 shrink-0">
          {action}
          {!edge.fits && (
            <div className="hidden sm:flex items-center gap-2 ml-2">
              <button type="button" className={btn} onClick={() => move(-1)} disabled={!loop && edge.start} aria-controls={id} aria-label="Xem các mục trước"><Icon name="left" size={18} /></button>
              <button type="button" className={btn} onClick={() => move(1)} disabled={!loop && edge.end} aria-controls={id} aria-label="Xem các mục tiếp theo"><Icon name="right" size={18} /></button>
            </div>
          )}
        </div>
      </div>
      <div className="relative" onPointerEnter={pause} onPointerLeave={resume} onFocus={pause} onBlur={resume} onTouchStart={pause} onTouchEnd={resume}>
        <div id={id} ref={ref} onScroll={loop ? undefined : measure} className={"rail-track no-scrollbar " + (loop ? "is-auto " : "") + perClass}>
          {items.map((c, i) => <div key={i} className="rail-item">{c}</div>)}
          {/* Bản sao để nối vòng: trình đọc màn hình và phím Tab bỏ qua */}
          {loop && items.map((c, i) => <div key={"c" + i} className="rail-item" aria-hidden="true" ref={(el) => el && el.setAttribute("inert", "")}>{c}</div>)}
        </div>
        {/* Mép mờ báo còn nội dung ở phía đó */}
        <span aria-hidden="true" className={"rail-fade rail-fade-l " + (loop || !edge.start ? "is-on" : "")} />
        <span aria-hidden="true" className={"rail-fade rail-fade-r " + (loop || !(edge.end || edge.fits) ? "is-on" : "")} />
      </div>
    </div>
  );
}
