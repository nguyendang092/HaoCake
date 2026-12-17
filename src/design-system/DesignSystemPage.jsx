import React from "react";
import { Icon, Logo, Qty, StatusBadge, Img, Doodle } from "../shared/ui";
import { ProductCard, FEATURES, EmptyCart } from "../shared/commerce";
import { PRODUCTS, IMG } from "../shared/data";
import { Link } from "../router";

const SECTIONS = [
  ["foundations", "Nền tảng"],
  ["components", "Thành phần"],
  ["pages", "Giao diện"],
];

const PAGES = [
  { to: "/", title: "Website", desc: "Trang chủ, chi tiết sản phẩm, giỏ hàng, thanh toán", icon: "home", img: IMG.choco },
  { to: "/app", title: "App mobile", desc: "Trang chủ, chi tiết, giỏ hàng, đặt hàng thành công, đăng nhập", icon: "phone", img: IMG.strawberry },
  { to: "/admin", title: "Admin", desc: "Tổng quan doanh thu, loại bánh bán chạy, đơn hàng gần đây", icon: "chart", img: IMG.tiramisu },
];

const COLORS = [
  ["--hc-primary", "#155BC4", "Nhấn, nút chính, giá"],
  ["--hc-primary-hover", "#0F4AA3", "Nút chính khi rê chuột"],
  ["--hc-primary-soft", "#E3EEFE", "Nền chọn, nút phụ"],
  ["--hc-ink", "#0E2A5E", "Tiêu đề, chữ đậm"],
  ["--hc-text", "#334A73", "Chữ thân"],
  ["--hc-muted", "#4D6186", "Chữ phụ"],
  ["--hc-line", "#D6E4FA", "Viền, đường kẻ"],
  ["--hc-bg", "#D3EAFE", "Nền trời"],
  ["--hc-panel", "#F3F8FD", "Nền khối lớn"],
  ["--hc-sidebar", "#1A4880", "Sidebar admin"],
];
const STATUS = [
  ["--hc-success", "#15803D", "Thành công"],
  ["--hc-warning", "#B45309", "Chờ xử lý"],
  ["--hc-danger", "#B91C1C", "Lỗi, xoá"],
  ["--hc-star", "#F59E0B", "Sao đánh giá"],
];

// Tương phản trên nền trắng, tính sẵn
const CONTRAST = [
  ["Chữ tiêu đề", "--hc-ink", "14.6"],
  ["Chữ thân", "--hc-text", "9.1"],
  ["Chữ phụ", "--hc-muted", "5.4"],
  ["Nút chính (chữ trắng)", "--hc-primary", "6.3"],
];

function Section({ id, eyebrow, title, desc, children }) {
  return (
    <section id={id} className="scroll-mt-24 pt-14">
      <div className="mb-6 max-w-2xl">
        <div className="text-[13px] font-semibold uppercase tracking-wider text-[var(--hc-primary-hover)]">{eyebrow}</div>
        <h2 className="text-[28px] font-bold text-[var(--hc-ink)] mt-1">{title}</h2>
        {desc && <p className="text-[15px] mt-2">{desc}</p>}
      </div>
      {children}
    </section>
  );
}

function Block({ title, children, className = "" }) {
  return (
    <div className={"glass rounded-3xl p-6 " + className}>
      <h3 className="text-[15px] font-semibold text-[var(--hc-ink)] mb-4">{title}</h3>
      {children}
    </div>
  );
}

function Swatch({ token, hex, use }) {
  return (
    <div className="tile rounded-2xl p-2 flex items-center gap-3">
      <span className="w-12 h-12 rounded-xl border border-black/5 shrink-0" style={{ background: `var(${token})` }} />
      <div className="min-w-0">
        <div className="text-[13px] font-semibold text-[var(--hc-ink)] truncate">{use}</div>
        <div className="text-[12px] text-[var(--hc-muted)] font-mono truncate">{token}</div>
        <div className="text-[12px] text-[var(--hc-muted)] font-mono">{hex}</div>
      </div>
    </div>
  );
}

function Foundations() {
  return (
    <Section id="foundations" eyebrow="01 · Nền tảng" title="Màu, chữ, bề mặt" desc="Một màu nhấn xanh dương, nền xanh rất nhạt, bề mặt kính trắng mờ. Toàn bộ nằm trong src/design-system/ds.css.">
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4">
        <Block title="Bảng màu">
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2">
            {COLORS.map(([t, h, u]) => <Swatch key={t} token={t} hex={h} use={u} />)}
          </div>
          <div className="text-[13px] font-semibold text-[var(--hc-ink)] mt-5 mb-2">Trạng thái</div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
            {STATUS.map(([t, h, u]) => <Swatch key={t} token={t} hex={h} use={u} />)}
          </div>
        </Block>
        <div className="grid gap-4 content-start">
          <Block title="Tương phản trên nền trắng">
            <table className="w-full text-[13px]">
              <tbody>
                {CONTRAST.map(([n, t, r]) => (
                  <tr key={n} className="border-t border-[var(--hc-line)] first:border-0">
                    <td className="py-2.5 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ background: `var(${t})` }} />{n}
                    </td>
                    <td className="py-2.5 text-right tabular-nums font-semibold text-[var(--hc-ink)]">{r}:1</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Block>
          <Block title="Bề mặt">
            <div className="grid grid-cols-3 gap-3 text-[12px] text-center">
              <div><div className="glass rounded-2xl h-16" /><div className="mt-2">Kính · khung lớn</div></div>
              <div><div className="tile rounded-2xl h-16" /><div className="mt-2">Ô trắng · card</div></div>
              <div><div className="rounded-2xl h-16 bg-[var(--hc-primary-soft)]" /><div className="mt-2">Nền nhấn nhạt</div></div>
            </div>
            <div className="text-[12px] text-[var(--hc-muted)] mt-4">Bo góc: 8 · 12 · 16 · 24 · 32px (khung máy)</div>
          </Block>
        </div>
      </div>

      <Block title="Chữ" className="mt-4">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.3fr] gap-6 items-start">
          <div className="grid gap-4">
            <div>
              <div className="font-logo text-[32px] sm:text-[56px] leading-none text-[var(--hc-ink)]">Hảo Cake</div>
              <div className="text-[12px] text-[var(--hc-muted)] mt-2">Logo · font thương hiệu (TDF Navisha)</div>
            </div>
            <div>
              <div className="font-script text-[26px] sm:text-[32px] leading-tight text-[var(--hc-ink)]">Ngọt ngào từng khoảnh khắc</div>
              <div className="text-[12px] text-[var(--hc-muted)] mt-2">Khẩu hiệu · Dancing Script 600–700, chỉ dùng cho câu trang trí</div>
            </div>
          </div>
          <ul className="grid grid-cols-1 gap-3 min-w-0">
            {[
              ["text-[28px] font-bold", "Tiêu đề trang", "28 / Bold"],
              ["text-[20px] font-bold", "Các mẫu bánh nổi bật", "20 / Bold"],
              ["text-[15px] font-semibold", "Bánh Socola Delight", "15 / Semibold"],
              ["text-[14px]", "Bánh kem socola hảo hạng, mềm mịn, thơm ngon.", "14 / Regular"],
              ["text-[12px] text-[var(--hc-muted)]", "4,9 (1,2k đánh giá)", "12 / Regular"],
            ].map(([c, t, m]) => (
              <li key={m} className="flex items-baseline justify-between gap-4 border-b border-[var(--hc-line)] pb-2">
                <span className={c + " min-w-0 text-[var(--hc-ink)] truncate"}>{t}</span>
                <span className="text-[12px] font-mono text-[var(--hc-muted)] shrink-0">{m}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="text-[12px] text-[var(--hc-muted)] mt-4">Font giao diện: Be Vietnam Pro (đủ dấu tiếng Việt). Số tiền dùng chữ số đều cột (tabular).</div>
      </Block>
    </Section>
  );
}

function Components() {
  return (
    <Section id="components" eyebrow="02 · Thành phần" title="Khối dựng dùng chung" desc="Web, app và admin cùng dùng đúng các khối này. Không tạo biến thể riêng cho từng màn.">
      <div className="grid lg:grid-cols-2 gap-4">
        <Block title="Nút: bốn dạng, ba cỡ">
          <div className="flex flex-wrap gap-2 items-center">
            <button className="btn btn-primary">Đặt bánh ngay <Icon name="right" size={16} /></button>
            <button className="btn btn-outline">Đặt ngay</button>
            <button className="btn btn-soft">Tháng này</button>
            <button className="btn btn-ghost">Xoá tất cả</button>
          </div>
          <div className="flex flex-wrap gap-2 items-center mt-3">
            <button className="btn btn-primary btn-sm">Nhỏ 32</button>
            <button className="btn btn-primary">Vừa 40</button>
            <button className="btn btn-primary btn-lg">Lớn 48</button>
            <button className="btn btn-primary" disabled>Đang khoá</button>
          </div>
        </Block>
        <Block title="Ô nhập và lựa chọn">
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="grid gap-1.5">
              <span className="text-[13px] font-medium text-[var(--hc-ink)]">Số điện thoại</span>
              <input className="field" placeholder="0912 345 678" />
            </label>
            <label className="grid gap-1.5">
              <span className="text-[13px] font-medium text-[var(--hc-ink)]">Mật khẩu</span>
              <input className="field border-[var(--hc-danger)]" defaultValue="123" type="password" aria-invalid="true" />
              <span className="text-[12px] text-[var(--hc-danger)]">Mật khẩu cần ít nhất 8 ký tự</span>
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-4 mt-4">
            <div className="flex gap-2">
              {["12cm", "16cm", "20cm"].map((s, i) => <button key={s} className={"chip " + (i === 0 ? "chip-on" : "")}>{s}</button>)}
            </div>
            <div className="tile rounded-xl px-1"><Qty /></div>
          </div>
        </Block>
        <Block title="Nhãn trạng thái đơn hàng">
          <div className="flex flex-wrap gap-2">
            <StatusBadge status="processing" />
            <StatusBadge status="shipping" />
            <StatusBadge status="delivered" />
            <StatusBadge status="cancelled" />
            <span className="badge bg-[var(--hc-primary)] text-white">Giảm 14%</span>
          </div>
        </Block>
        <Block title="Ô cam kết">
          <div className="grid grid-cols-2 gap-2">
            {FEATURES.map((f) => (
              <div key={f.t} className="tile rounded-2xl h-14 px-3 flex items-center gap-2.5">
                <span className="w-9 h-9 grid place-items-center rounded-xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)]"><Icon name={f.icon} size={18} /></span>
                <span className="text-[13px] font-semibold text-[var(--hc-ink)] leading-tight">{f.t}</span>
              </div>
            ))}
          </div>
        </Block>
        <Block title="Card sản phẩm (tên dài 2 dòng, ảnh lỗi)">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <ProductCard p={PRODUCTS[0]} />
            <ProductCard p={PRODUCTS[2]} />
            <ProductCard p={{ ...PRODUCTS[3], img: "", name: "Bánh chưa có ảnh" }} />
          </div>
        </Block>
        <Block title="Giỏ hàng rỗng">
          <EmptyCart cta={<button className="btn btn-primary mt-5">Xem các mẫu bánh</button>} />
        </Block>
      </div>
    </Section>
  );
}

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 bg-white/70 backdrop-blur-md border-b border-white">
        <div className="max-w-[1400px] mx-auto px-5 h-16 flex items-center gap-6">
          <Logo size="sm" tagline={false} />
          <span className="hidden sm:inline badge bg-[var(--hc-primary-soft)] text-[var(--hc-primary)]">Design System v1.0</span>
          <nav className="ml-auto min-w-0 flex gap-1 overflow-x-auto no-scrollbar text-[14px] font-medium [mask-image:linear-gradient(to_right,black_80%,transparent)] md:[mask-image:none]">
            {SECTIONS.map(([id, t]) => (
              <button key={id} onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })} className="px-3 h-9 inline-flex items-center rounded-lg whitespace-nowrap text-[var(--hc-ink)] hover:bg-[#d3e4fd] hover:text-[var(--hc-primary)]">{t}</button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-5 pb-16">
        {/* Bìa */}
        <section className="relative pt-12 grid md:grid-cols-[1.2fr_1fr] gap-8 items-center">
          <Doodle className="absolute left-0 top-6 text-[var(--hc-primary)] opacity-30" />
          <div>
            <div className="text-[13px] font-semibold uppercase tracking-wider text-[var(--hc-primary-hover)]">Tiệm bánh Hảo Cake</div>
            <h1 className="text-[40px] md:text-[52px] font-bold text-[var(--hc-ink)] leading-[1.1] mt-2">
              Một hệ thống cho website, app và trang quản trị
            </h1>
            <p className="font-script text-[28px] text-[var(--hc-primary)] mt-3">Ngọt ngào lan toả yêu thương</p>
          </div>
          <div className="glass rounded-[32px] p-3">
            <Img src={IMG.hero} alt="Bánh kem dâu việt quất" className="w-full aspect-[16/10] rounded-3xl" />
          </div>
        </section>

        <Foundations />
        <Components />

        <Section id="pages" eyebrow="03 · Giao diện" title="Ba giao diện, mỗi cái một trang riêng" desc="Cùng dùng bộ màu và thành phần ở trên. Bấm để mở.">
          <div className="grid md:grid-cols-3 gap-4">
            {PAGES.map((p) => (
              <Link key={p.to} to={p.to} className="glass rounded-3xl p-3 border-2 border-white hover:border-[var(--hc-primary)] transition-colors">
                <Img src={p.img} alt="" className="w-full aspect-[16/9] rounded-2xl" />
                <div className="p-3 flex items-start gap-3">
                  <span className="w-10 h-10 shrink-0 rounded-xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name={p.icon} size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[17px] font-bold text-[var(--hc-ink)] flex items-center gap-1">{p.title}<Icon name="right" size={16} className="text-[var(--hc-primary)]" /></div>
                    <div className="text-[14px] mt-0.5">{p.desc}</div>
                    <div className="text-[13px] font-mono text-[var(--hc-muted)] mt-2">#{p.to}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Section>
      </main>
    </div>
  );
}
