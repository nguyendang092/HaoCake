import React from "react";

export default function About() {
  return (
    <section id="about" className="bg-white py-16">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-semibold text-brand-deep mb-4">
          <span className="text-5xl font-haocake text-pink-600 font-bold drop-shadow-lg tracking-wider inline-block">
            Hảo Cake
          </span>
        </h2>
        <p className="max-w-2xl mx-auto text-gray-700">
          Chúng tôi tin rằng mỗi chiếc bánh là một câu chuyện, một khoảnh khắc
          ngọt ngào trong cuộc sống. Tại{" "}
          <span className="font-haocake text-pink-600 font-bold">Hảo Cake</span>
          , chúng tôi không chỉ tạo ra những chiếc bánh ngon mà còn mang đến
          trải nghiệm ấm áp và tràn đầy yêu thương. Hãy để chúng tôi đồng hành
          cùng bạn trong những dịp đặc biệt và những khoảnh khắc thường ngày.
        </p>
      </div>
    </section>
  );
}
