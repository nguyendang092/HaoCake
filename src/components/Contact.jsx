import React from "react";

export default function Contact() {
  return (
    <section id="contact" className="py-16 bg-white">
      <div className="container mx-auto px-4 max-w-xl">
        <h3 className="text-2xl font-semibold text-brand-deep mb-4 text-center">
          Liên hệ
        </h3>
        <p className="text-center text-gray-700 mb-6">
          Gọi cho chúng tôi hoặc ghé cửa hàng
        </p>
        <div className="space-y-4">
          <div className="p-4 border rounded-lg">
            <p className="font-semibold">Địa chỉ</p>
            <p>123 Đường Bánh Ngọt, Quận X, TP. HCM</p>
          </div>
          <div className="p-4 border rounded-lg">
            <p className="font-semibold">Điện thoại</p>
            <p>0909 123 456</p>
          </div>
          <div className="p-4 border rounded-lg">
            <p className="font-semibold">Giờ mở cửa</p>
            <p>08:00 - 20:00 (Tất cả các ngày)</p>
          </div>
        </div>
      </div>
    </section>
  );
}
