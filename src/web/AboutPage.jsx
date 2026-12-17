import React from "react";
import { Icon, Img } from "../shared/ui";
import { IMG, SHOP, PRODUCTS, CATEGORIES } from "../shared/data";
import { Link } from "../router";

const VALUES = [
  { icon: "shield", t: "Nguyên liệu tươi", d: "Kem tươi, bơ và socola nhập chính hãng, trái cây chọn mỗi sáng." },
  { icon: "calendar", t: "Làm mới mỗi ngày", d: "Bánh nướng trong ngày, không dùng chất bảo quản." },
  { icon: "gift", t: "Thiết kế theo ý bạn", d: "Chọn cốt, kem, màu và kiểu trang trí cho từng dịp." },
  { icon: "truck", t: "Giao tận nơi", d: "Giao trong ngày khu vực Long Thành và vùng lân cận." },
];
const STEPS = [
  ["Nhận yêu cầu", "Tư vấn mẫu, size và hương vị qua điện thoại hoặc tại tiệm."],
  ["Nướng & làm kem", "Cốt bánh nướng mới, kem đánh tay theo từng đơn."],
  ["Trang trí", "Thợ bánh hoàn thiện, chụp ảnh gửi bạn duyệt trước khi giao."],
  ["Giao bánh", "Đóng hộp giữ lạnh, giao đúng khung giờ bạn chọn."],
];
const GALLERY = [IMG.hero, IMG.mousseStraw, IMG.dripOreo, IMG.weddingNaked, IMG.choco, IMG.macaron, IMG.cheesecakeBlue, IMG.cupcake];

export default function AboutPage() {
  return (
    <div className="wrap pt-6">
      <nav className="flex items-center gap-1 text-[14px] text-[var(--hc-muted)] mb-4" aria-label="Đường dẫn">
        <Link to="/" className="py-1.5 hover:text-[var(--hc-primary)]">Trang chủ</Link>
        <Icon name="chevRight" size={14} />
        <span className="text-[var(--hc-ink)] font-medium">Giới thiệu</span>
      </nav>

      <section className="glass rounded-3xl p-6 sm:p-10 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <div className="text-[13px] font-semibold uppercase tracking-wider text-[var(--hc-primary-hover)]">Về Hảo Cake</div>
          <h1 className="text-[30px] sm:text-[38px] font-bold text-[var(--hc-ink)] leading-tight mt-2">Bánh ngon chuẩn gu, yêu thương trao đủ</h1>
          <p className="font-script text-[26px] text-[var(--hc-primary)] mt-3">Ngọt ngào từng khoảnh khắc</p>
          <p className="text-[15px] mt-4 leading-relaxed">
            Hảo Cake là tiệm bánh nhỏ ở {SHOP.address}. Mỗi chiếc bánh là một khoảnh khắc ngọt ngào, mang đến niềm vui và sự kết nối
            cho những người bạn thương. Từ chiếc bánh sinh nhật đầu tiên của bé tới bánh cưới nhiều tầng, chúng tôi làm từng chiếc bằng tay, theo đúng ý bạn.
          </p>
          <div className="flex gap-2 mt-6 flex-wrap">
            <Link to="/danh-muc" className="btn btn-primary btn-lg">Xem các mẫu bánh <Icon name="right" size={18} /></Link>
            <Link to="/lien-he" className="btn btn-outline btn-lg">Liên hệ</Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Img src={IMG.weddingTier} alt="Bánh cưới ba tầng của Hảo Cake" className="w-full aspect-[3/4] rounded-3xl row-span-2 h-full" />
          <Img src={IMG.croissant} alt="Croissant nướng mỗi sáng" className="w-full aspect-square rounded-3xl" />
          <Img src={IMG.strawberry} alt="Bánh dâu tươi" className="w-full aspect-square rounded-3xl" />
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {VALUES.map((v) => (
          <div key={v.t} className="glass rounded-3xl p-5">
            <span className="w-11 h-11 rounded-xl bg-[var(--hc-primary-soft)] text-[var(--hc-primary)] grid place-items-center"><Icon name={v.icon} size={22} /></span>
            <h2 className="text-[16px] font-bold text-[var(--hc-ink)] mt-4">{v.t}</h2>
            <p className="text-[14px] mt-1">{v.d}</p>
          </div>
        ))}
      </section>

      <section className="glass rounded-3xl p-6 sm:p-8 mt-6">
        <h2 className="text-[22px] font-bold text-[var(--hc-ink)]">Một chiếc bánh ra đời thế nào</h2>
        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="relative">
              <div className="text-[40px] font-bold leading-none text-[#7fa6e3] tabular-nums" aria-hidden="true">0{i + 1}</div>
              <h3 className="text-[16px] font-bold text-[var(--hc-ink)] mt-2">{t}</h3>
              <p className="text-[14px] mt-1">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="pt-10">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-[22px] font-bold text-[var(--hc-ink)]">Bánh của Hảo Cake</h2>
            <p className="text-[14px] mt-1">{PRODUCTS.length} mẫu bánh trong {CATEGORIES.length} danh mục, và mọi mẫu bạn muốn đặt riêng.</p>
          </div>
          <Link to="/danh-muc" className="h-9 shrink-0 text-[14px] font-semibold text-[var(--hc-primary)] inline-flex items-center gap-1">Xem tất cả <Icon name="right" size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {GALLERY.map((src, i) => <Img key={i} src={src} alt="" className="w-full aspect-square rounded-2xl" />)}
        </div>
      </section>

      <section className="mt-10 rounded-3xl bg-[var(--hc-sidebar)] text-white p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-script text-[30px] leading-tight">Đặt bánh trọn tình thân, yêu thương thêm ngàn lần!</p>
          <p className="text-[15px] text-white/80 mt-2">Gọi {SHOP.phone} hoặc gửi yêu cầu, tiệm phản hồi trong 30 phút.</p>
        </div>
        <div className="flex gap-2 flex-wrap shrink-0">
          <Link to="/dat-banh" className="btn btn-lg bg-white text-[var(--hc-ink)] hover:bg-[var(--hc-primary-soft)]">Đặt bánh theo yêu cầu</Link>
          <a href={"tel:" + SHOP.tel} className="btn btn-lg border border-white/40 text-white hover:bg-white/10"><Icon name="phone" size={18} />Gọi ngay</a>
        </div>
      </section>
    </div>
  );
}
