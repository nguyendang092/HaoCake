import React from "react";

const cakeSizes = [
  { size: "6 inch", price: "120.000đ" },
  { size: "8 inch", price: "180.000đ" },
  { size: "10 inch", price: "250.000đ" },
];

const fillings = [
  { name: "Socola", price: "+20.000đ" },
  { name: "Dâu tây", price: "+15.000đ" },
  { name: "Matcha", price: "+25.000đ" },
];

const extras = [
  { name: "Thêm kem", price: "+10.000đ" },
  { name: "Trang trí đặc biệt", price: "+30.000đ" },
];

// Icon SVG dễ thương
const SizeIcon = () => (
  <span
    className="inline-block mr-2 text-pink-400 text-lg"
    role="img"
    aria-label="cake"
  >
    🎂
  </span>
);
const FillingIcon = () => (
  <span
    className="inline-block mr-2 text-green-400 text-lg"
    role="img"
    aria-label="filling"
  >
    🍫
  </span>
);
const ExtraIcon = () => (
  <span
    className="inline-block mr-2 text-yellow-400 text-lg"
    role="img"
    aria-label="extra"
  >
    🧁
  </span>
);

export default function CakeOptions() {
  return (
    <section className="my-10 p-6 bg-white rounded-xl shadow-md max-w-2xl mx-auto">
      <div className="overflow-hidden mb-4">
        <div className="whitespace-nowrap animate-marquee text-xl font-bold text-pink-700 text-center">
          • Bảng giá & Tuỳ chọn bánh •
        </div>
      </div>
      <div className="mb-6">
        <h4 className="font-semibold mb-2">Size bánh</h4>
        <table className="w-full text-left border">
          <thead>
            <tr className="bg-pink-100">
              <th className="py-2 px-3">Size</th>
              <th className="py-2 px-3">Giá</th>
            </tr>
          </thead>
          <tbody>
            {cakeSizes.map((s) => (
              <tr key={s.size} className="hover:bg-pink-50 transition-all">
                <td className="py-2 px-3">
                  <SizeIcon />
                  {s.size}
                </td>
                <td className="py-2 px-3">{s.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mb-6">
        <h4 className="font-semibold mb-2">Nhân bánh</h4>
        <table className="w-full text-left border">
          <thead>
            <tr className="bg-pink-100">
              <th className="py-2 px-3">Loại nhân</th>
              <th className="py-2 px-3">Phụ phí</th>
            </tr>
          </thead>
          <tbody>
            {fillings.map((f) => (
              <tr key={f.name} className="hover:bg-green-50 transition-all">
                <td className="py-2 px-3">
                  <FillingIcon />
                  {f.name}
                </td>
                <td className="py-2 px-3">{f.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mb-6">
        <h4 className="font-semibold mb-2">Tuỳ chọn thêm</h4>
        <table className="w-full text-left border">
          <thead>
            <tr className="bg-pink-100">
              <th className="py-2 px-3">Tuỳ chọn</th>
              <th className="py-2 px-3">Phụ phí</th>
            </tr>
          </thead>
          <tbody>
            {extras.map((e) => (
              <tr key={e.name} className="hover:bg-yellow-50 transition-all">
                <td className="py-2 px-3">
                  <ExtraIcon />
                  {e.name}
                </td>
                <td className="py-2 px-3">{e.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: inline-block;
          min-width: 200%;
          animation: marquee 8s linear infinite;
        }
      `}</style>
    </section>
  );
}
