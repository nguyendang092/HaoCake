import React from "react";

export default function BackToTop() {
  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <button
      onClick={handleBackToTop}
      className="fixed bottom-6 right-6 z-50 bg-pink-600/60 text-white px-3 py-3 rounded-full shadow-lg hover:bg-pink-700 transition-all duration-200 flex flex-row items-center justify-center gap-2"
      aria-label="Back to Top"
    >
      <span className="flex flex-col items-center justify-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={4}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 17l7-7 7 7"
          />
        </svg>
      </span>
    </button>
  );
}
