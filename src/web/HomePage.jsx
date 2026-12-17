import React from "react";
import { Icon, Img, Doodle, Rail } from "../shared/ui";
import { ProductCard, FEATURES } from "../shared/commerce";
import { PRODUCTS, IMG, CATEGORIES, OCCASIONS } from "../shared/data";
import { Link } from "../router";

export default function HomePage({ onAdd }) {
  return (
    <>
      {/* Hero */}
      <section className="relative wrap pt-10 pb-12 grid md:grid-cols-[1fr_1.15fr] 2xl:grid-cols-[1fr_1.3fr] gap-10 2xl:gap-16 items-center">
        <Doodle className="absolute left-4 top-6 text-[var(--hc-primary)] opacity-40" />
        <Doodle className="absolute right-8 top-4 text-[var(--hc-primary)] opacity-30" size={22} />
        <div className="relative">
          <h1 className="font-logo text-[56px] sm:text-[72px] lg:text-[88px] leading-none whitespace-nowrap text-[var(--hc-ink)]">Hảo Cake</h1>
          <p className="font-script text-[30px] sm:text-[38px] leading-tight text-[var(--hc-ink)] mt-4">
            Ngọt ngào
            <br />
            từng khoảnh khắc
          </p>
          <p className="mt-5 text-[16px] max-w-md">Bánh kem làm mới mỗi sáng tại Long Thành, giao tận nơi trong ngày. Đặt sẵn hoặc thiết kế theo ý bạn.</p>
          <div className="flex flex-wrap gap-3 mt-7">
            <Link to="/danh-muc" className="btn btn-primary btn-lg">
              Xem các mẫu bánh <Icon name="right" size={18} />
            </Link>
            <Link to="/dat-banh" className="btn btn-outline btn-lg">Đặt bánh theo yêu cầu</Link>
          </div>
        </div>
        <div className="relative">
          <div className="glass rounded-[32px] p-3">
            <Img src={IMG.hero} alt="Bánh kem dâu việt quất hai tầng" className="w-full aspect-[5/4] 2xl:aspect-[16/10] rounded-3xl" />
          </div>
          <span className="absolute -bottom-4 right-6 font-script text-[32px] text-[var(--hc-primary)] bg-white/90 backdrop-blur px-5 rounded-2xl shadow-[0_6px_16px_-10px_rgba(21,91,196,.55)]">
            Happy Day!
          </span>
        </div>
      </section>

      {/* Cam kết */}
      <section className="wrap">
        <div className="glass rounded-3xl p-3 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {FEATURES.map((f) => (
            <Link key={f.t} to={f.icon === "gift" ? "/dat-banh" : f.icon === "headset" ? "/lien-he" : "/gioi-thieu"} className="tile rounded-2xl min-h-[72px] p-3 sm:px-4 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 hover:border-[var(--hc-primary)] transition-colors">
              <span className="w-11 h-11 grid place-items-center rounded-xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)]">
                <Icon name={f.icon} size={22} />
              </span>
              <span className="text-[14px] font-semibold text-[var(--hc-ink)] leading-tight">{f.t}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Danh mục */}
      <section id="danh-muc" className="wrap pt-12">
        <Rail
          label="Danh mục bánh"
          auto
          title={<h2 className="h-sec">Danh mục bánh</h2>}
          action={
            <Link to="/danh-muc" className="h-9 shrink-0 whitespace-nowrap text-[14px] font-semibold text-[var(--hc-primary)] inline-flex items-center gap-1">
              Xem tất cả <Icon name="right" size={16} />
            </Link>
          }
        >
          {CATEGORIES.map((c) => (
            <Link key={c.slug} to={"/danh-muc/" + c.slug} className="tile rounded-2xl p-2 hover:border-[var(--hc-primary)] transition-colors block">
              <Img src={c.img} alt="" className="w-full aspect-[4/3] rounded-xl" />
              <div className="px-1.5 pt-2.5 pb-1">
                <div className="text-[14px] font-semibold text-[var(--hc-ink)] truncate">{c.name}</div>
                <div className="text-[12px] text-[var(--hc-muted)] mt-0.5">{PRODUCTS.filter((p) => p.cat === c.slug).length} mẫu</div>
              </div>
            </Link>
          ))}
        </Rail>
      </section>

      {/* Bánh nổi bật */}
      <section className="wrap pt-12">
        <div className="flex items-center justify-between mb-5 gap-4">
          <h2 className="h-sec">Bánh bán chạy</h2>
          <Link to="/danh-muc" className="h-9 shrink-0 whitespace-nowrap text-[14px] font-semibold text-[var(--hc-primary)] inline-flex items-center gap-1">
            Xem tất cả <Icon name="right" size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 gap-4 sm:gap-5">
          {[...PRODUCTS].sort((a, b) => b.count - a.count).slice(0, 12).map((p) => (
            <ProductCard key={p.id} p={p} to={"/san-pham/" + p.id} onAdd={() => onAdd(p)} />
          ))}
        </div>
      </section>

      {/* Theo dịp */}
      <section className="wrap pt-12">
        <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--hc-ink)] mb-5">Bánh cho từng dịp</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {OCCASIONS.map((o) => (
            <Link key={o.slug} to={"/dip/" + o.slug} className="glass rounded-2xl p-4 flex flex-col items-start gap-3 hover:border-[var(--hc-primary)] border border-white transition-colors">
              <span className="w-11 h-11 rounded-xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name={o.icon} size={21} /></span>
              <span>
                <span className="block text-[15px] font-semibold text-[var(--hc-ink)]">{o.name}</span>
                <span className="block text-[13px] mt-0.5">{PRODUCTS.filter((p) => p.occ.includes(o.slug)).length} mẫu</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Đặt bánh theo yêu cầu */}
      <section className="wrap pt-12">
        <div className="rounded-3xl bg-[var(--hc-sidebar)] text-white overflow-hidden grid md:grid-cols-[1.2fr_1fr] items-center">
          <div className="p-6 sm:p-10">
            <p className="font-script text-[28px] text-[#bcd8fb]">Bánh của riêng bạn</p>
            <h2 className="text-[26px] sm:text-[32px] font-bold leading-tight mt-1">Đặt bánh theo yêu cầu</h2>
            <p className="text-[15px] text-white/80 mt-3 max-w-md">Chọn cốt, kem, màu, kiểu trang trí và gửi ảnh mẫu. Thợ bánh gọi lại tư vấn và báo giá trong 30 phút.</p>
            <Link to="/dat-banh" className="btn btn-lg mt-6 bg-white text-[var(--hc-ink)] hover:bg-[var(--hc-primary-soft)]">Bắt đầu đặt bánh <Icon name="right" size={18} /></Link>
          </div>
          <div className="grid grid-cols-3 gap-2 p-4 md:p-6 md:pl-0">
            {[IMG.dripOreo, IMG.weddingNaked, IMG.dripGold].map((src, i) => (
              <Img key={i} src={src} alt="" className={"w-full aspect-[3/4] rounded-2xl " + (i === 1 ? "md:-translate-y-4" : "md:translate-y-4")} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
