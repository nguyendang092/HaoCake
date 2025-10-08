import React from "react";

export default function Navbar() {
  return (
    <nav className="fixed w-full z-30 bg-white/60 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-blue flex items-center justify-center text-white font-bold">
            SD
          </div>
          <span className="text-lg font-semibold">SweetDay</span>
        </div>
        <ul className="hidden md:flex gap-6 items-center text-sm">
          <li>
            <a href="#home" className="hover:text-brand-deep">
              Trang chủ
            </a>
          </li>
          <li>
            <a href="#about" className="hover:text-brand-deep">
              Giới thiệu
            </a>
          </li>
          <li>
            <a href="#menu" className="hover:text-brand-deep">
              Menu
            </a>
          </li>
          <li>
            <a href="#gallery" className="hover:text-brand-deep">
              Hình ảnh
            </a>
          </li>
          <li>
            <a href="#contact" className="hover:text-brand-deep">
              Liên hệ
            </a>
          </li>
        </ul>
        <a
          href="#contact"
          className="hidden md:inline-block bg-brand-blue text-white px-4 py-2 rounded-lg text-sm"
        >
          Liên hệ
        </a>
        <div className="md:hidden">
          <button aria-label="menu" className="px-3 py-2 border rounded-lg">
            Menu
          </button>
        </div>
      </div>
    </nav>
  );
}
