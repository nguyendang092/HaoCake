import React from "react";

// Thay link QR và thông tin tài khoản theo thực tế
const BANK_INFO = {
  name: "Nguyễn Văn A",
  bank: "Vietcombank",
  number: "0123456789",
  qr: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=0123456789-Vietcombank-NguyenVanA",
};

export default function BankQR() {
  return (
    <section className="my-10 flex flex-col items-center justify-center">
      <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center border-2 border-pink-200 max-w-xs">
        <h3 className="text-lg font-bold text-pink-600 mb-2">
          Quét mã QR để chuyển khoản
        </h3>
        <img
          src={BANK_INFO.qr}
          alt="QR tài khoản ngân hàng"
          className="w-40 h-40 mb-4 rounded-lg border"
        />
        <div className="text-center">
          <div className="font-semibold text-gray-700">{BANK_INFO.name}</div>
          <div className="text-pink-500">{BANK_INFO.bank}</div>
          <div className="font-mono text-lg">{BANK_INFO.number}</div>
        </div>
      </div>
    </section>
  );
}
