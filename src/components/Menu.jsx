import React, { useState } from "react";
import CakeOptions from "./CakeOptions";
import { motion } from "framer-motion";

const albums = [
  {
    title: "Bánh Kem",
    items: [
      {
        name: "Blueberry Cake",
        price: "150.000đ",
        images: [
          "https://images.unsplash.com/photo-1547514701-8e6bfa3cc5b5?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=800&q=80",
        ],
      },
      {
        name: "Matcha Slice",
        price: "85.000đ",
        images: [
          "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=800&q=80",
        ],
      },
    ],
  },
  {
    title: "Bánh Tart",
    items: [
      {
        name: "Lemon Tart",
        price: "90.000đ",
        images: [
          "https://images.unsplash.com/photo-1563805042-7684f3e3b0f5?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=800&q=80",
        ],
      },
    ],
  },
  {
    title: "Cupcake",
    items: [
      {
        name: "Vanilla Cupcake",
        price: "45.000đ",
        images: [
          "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        ],
      },
    ],
  },
];

export default function Menu() {
  const [activeAlbum, setActiveAlbum] = useState(0);
  const [page, setPage] = useState(0);
  const pageSize = 3;
  const items = albums[activeAlbum].items;
  const totalPages = Math.ceil(items.length / pageSize);
  const pagedItems = items.slice(page * pageSize, page * pageSize + pageSize);

  // Reset về trang đầu khi đổi album
  React.useEffect(() => {
    setPage(0);
  }, [activeAlbum]);

  const [showGallery, setShowGallery] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryIdx, setGalleryIdx] = useState(0);

  // ...existing code...

  // Mở gallery
  const openGallery = (images) => {
    setGalleryImages(images);
    setGalleryIdx(0);
    setShowGallery(true);
  };

  // Đóng gallery
  const closeGallery = () => {
    setShowGallery(false);
    setGalleryImages([]);
    setGalleryIdx(0);
  };

  return (
    <section id="menu" className="py-16 container mx-auto px-4">
      <CakeOptions />
      <h3 className="text-2xl font-semibold text-brand-deep mb-6 text-center">
        Menu các loại bánh
      </h3>
      <div className="flex justify-center mb-8 gap-2 flex-wrap">
        {albums.map((album, idx) => (
          <button
            key={album.title}
            onClick={() => setActiveAlbum(idx)}
            className={`px-4 py-2 rounded-full border font-medium transition-all duration-200 text-sm shadow-sm
              ${
                activeAlbum === idx
                  ? "bg-pink-600 text-white border-pink-600"
                  : "bg-white text-pink-600 border-pink-200 hover:bg-pink-50"
              }`}
          >
            {album.title}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {pagedItems.map((it, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.03 }}
            className="bg-white rounded-xl shadow-md overflow-hidden"
          >
            <img
              src={it.images[0]}
              alt={it.name}
              className="h-40 w-full object-cover"
            />
            <div className="p-4">
              <h4 className="font-semibold">{it.name}</h4>
              <p className="text-brand-blue font-medium my-2">{it.price}</p>
              <div className="flex gap-2">
                <button className="px-3 py-2 bg-brand-blue text-white rounded-md text-sm">
                  Đặt
                </button>
                {it.images.length > 1 && (
                  <button
                    className="px-3 py-2 bg-pink-100 text-pink-600 rounded-md text-sm border border-pink-200"
                    onClick={() => openGallery(it.images)}
                  >
                    Xem hình
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      {totalPages > 1 && (
        <div className="flex justify-center mt-6 gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className={`px-3 py-2 rounded bg-pink-100 text-pink-600 font-medium disabled:opacity-50`}
          >
            Trước
          </button>
          <span className="px-3 py-2 font-semibold">
            {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className={`px-3 py-2 rounded bg-pink-100 text-pink-600 font-medium disabled:opacity-50`}
          >
            Sau
          </button>
        </div>
      )}

      {/* Modal Gallery */}
      {showGallery && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg p-4 max-w-md w-full relative">
            <button
              className="absolute top-2 right-2 text-pink-600 text-xl font-bold"
              onClick={closeGallery}
              aria-label="Đóng"
            >
              ×
            </button>
            <img
              src={galleryImages[galleryIdx]}
              alt={`Góc ${galleryIdx + 1}`}
              className="w-full h-64 object-cover rounded mb-4"
            />
            <div className="flex justify-between items-center">
              <button
                onClick={() => setGalleryIdx((i) => Math.max(0, i - 1))}
                disabled={galleryIdx === 0}
                className="px-3 py-2 bg-pink-100 text-pink-600 rounded disabled:opacity-50"
              >
                Trước
              </button>
              <span className="font-semibold">
                {galleryIdx + 1} / {galleryImages.length}
              </span>
              <button
                onClick={() =>
                  setGalleryIdx((i) =>
                    Math.min(galleryImages.length - 1, i + 1)
                  )
                }
                disabled={galleryIdx === galleryImages.length - 1}
                className="px-3 py-2 bg-pink-100 text-pink-600 rounded disabled:opacity-50"
              >
                Sau
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
