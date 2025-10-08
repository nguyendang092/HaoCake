import React from "react";

export default function Gallery() {
  const imgs = [
    "https://images.unsplash.com/photo-1542831371-d531d36971e6?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1505250469679-203ad9ced0cb?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1541592106381-3bfa7568e8a9?auto=format&fit=crop&w=800&q=80",
  ];
  return (
    <section id="gallery" className="py-16">
      <div className="container mx-auto px-4">
        <h3 className="text-2xl font-semibold text-brand-deep mb-6 text-center">
          Hình ảnh
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {imgs.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`g${i}`}
              className="rounded-lg w-full h-40 object-cover shadow-sm"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
