import React from "react";

export default function About() {
  return (
    <section
      id="about"
      className="py-16 bg-gradient-to-br from-white via-pink-50 to-yellow-50"
    >
      <div className="container mx-auto px-4 flex justify-center">
        <div
          className="max-w-xl w-full rounded-2xl shadow-2xl border-4 border-transparent bg-white/90 relative"
          style={{
            borderImage: "linear-gradient(90deg, #f472b6 0%, #fcd34d 100%) 1",
          }}
        >
          <div className="absolute -top-10 left-1/2 -translate-x-1/2">
            <span
              className="text-6xl drop-shadow-lg animate-bounce"
              role="img"
              aria-label="cake"
            >
              🎂
            </span>
          </div>
          <h2 className="text-3xl font-haocake text-pink-600 font-bold text-center mt-12 mb-4 tracking-wider">
            Hảo Cake
          </h2>
          <p className="text-lg text-gray-700 text-center px-4 pb-4">
            <span className="font-semibold text-pink-500">
              🍰 Bánh ngon chuẩn gu – Yêu thương trao đủ!
            </span>
            <br />
            Mỗi chiếc bánh là một khoảnh khắc ngọt ngào, mang đến niềm vui và sự
            kết nối.
            <br />
            <span className="text-blue-500 font-bold">
              🌸 Đặt bánh trọn tình thân, yêu thương thêm ngàn lần!
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
