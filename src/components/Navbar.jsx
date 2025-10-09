import React, { useState } from "react";

const navLinks = [
  { href: "#home", label: "Trang chủ" },
  { href: "#about", label: "Giới thiệu" },
  { href: "#menu", label: "Menu" },
  { href: "#gallery", label: "Hình ảnh" },
  { href: "#contact", label: "Liên hệ" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <nav className="fixed w-full z-30 bg-white/70 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-4 py-2 flex items-center justify-between">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-blue flex items-center justify-center text-white font-bold text-lg shadow-md">
            <span className="tracking-wider">HC</span>
          </div>
          <span className="font-haocake text-pink-600 text-2xl font-normal drop-shadow-sm tracking-wide select-none">
            Hảo Cake
          </span>
        </div>
        {/* Desktop Menu */}
        <ul className="hidden md:flex gap-2 items-center text-base font-medium">
          {navLinks.map((link, idx) => (
            <li key={link.href} className="relative group">
              <a
                href={link.href}
                className="flex items-center gap-2 px-4 py-2 rounded-xl  shadow-sm border border-transparent relative font-semibold tracking-wide transition-all duration-400 ease-in-out  hover:text-pink-600 hover:scale-[1.04] active:bg-pink-200 active:text-pink-700 active:scale-90"
              >
                {/* Icon cho từng mục nếu muốn */}
                {/* <span className=\"text-pink-400\">{icon}</span> */}
                {link.label}
                <span className="absolute left-2 bottom-1 w-0 h-0.5 bg-pink-200 rounded-full transition-all duration-500 ease-in-out group-hover:w-5/6" />
              </a>
            </li>
          ))}
        </ul>
        {/* Desktop Contact Button */}
        <a
          href="#contact"
          className="hidden md:inline-block bg-pink-600 text-white px-5 py-2 rounded-full text-base font-semibold shadow hover:bg-pink-700 transition-colors"
        >
          Liên hệ
        </a>
        {/* Mobile Hamburger */}
        <button
          className="md:hidden flex items-center justify-center p-2 rounded-lg border border-pink-200 bg-white text-pink-600 shadow"
          aria-label="Mở menu"
          onClick={() => setOpen(true)}
        >
          <svg
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        {/* Mobile Menu Overlay */}
        {open && (
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm flex justify-end">
            <div className="w-64 bg-white h-full shadow-lg p-6 flex flex-col gap-6 animate-slide-in">
              <div className="flex justify-between items-center mb-4">
                <span className="font-haocake text-pink-600 text-2xl font-normal tracking-wide">
                  Hảo Cake
                </span>
                <button
                  className="p-2 rounded-full bg-pink-100 text-pink-600"
                  aria-label="Đóng menu"
                  onClick={() => setOpen(false)}
                >
                  <svg
                    width="24"
                    height="24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    viewBox="0 0 24 24"
                  >
                    <line x1="6" y1="6" x2="18" y2="18" />
                    <line x1="6" y1="18" x2="18" y2="6" />
                  </svg>
                </button>
              </div>
              <ul className="flex flex-col gap-2 text-lg font-medium">
                {navLinks.map((link, idx) => (
                  <li key={link.href} className="group">
                    <a
                      href={link.href}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/90 shadow border border-transparent relative font-semibold tracking-wide transition-all duration-400 ease-in-out hover:bg-pink-100 hover:text-pink-600 hover:scale-[1.04] active:bg-pink-200 active:text-pink-700 active:scale-90"
                      onClick={() => setOpen(false)}
                    >
                      {/* <span className=\"text-pink-400\">{icon}</span> */}
                      {link.label}
                      <span className="absolute left-2 bottom-1 w-0 h-0.5 bg-pink-200 rounded-full transition-all duration-500 ease-in-out group-hover:w-5/6" />
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                className="mt-6 bg-pink-600 text-white px-5 py-2 rounded-full text-base font-semibold shadow hover:bg-pink-700 transition-colors text-center"
                onClick={() => setOpen(false)}
              >
                Liên hệ
              </a>
            </div>
            {/* Click outside to close */}
            <div className="flex-1" onClick={() => setOpen(false)} />
          </div>
        )}
      </div>
      {/* Mobile menu animation */}
      <style>{`
        @keyframes slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in {
          animation: slide-in 0.3s cubic-bezier(.4,0,.2,1);
        }
      `}</style>
    </nav>
  );
}
