import React from "react";
import { motion } from "framer-motion";

const items = [
  {
    name: "Blueberry Cake",
    price: "150.000đ",
    img: "https://images.unsplash.com/photo-1547514701-8e6bfa3cc5b5?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Lemon Tart",
    price: "90.000đ",
    img: "https://images.unsplash.com/photo-1563805042-7684f3e3b0f5?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Vanilla Cupcake",
    price: "45.000đ",
    img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Matcha Slice",
    price: "85.000đ",
    img: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=800&q=80",
  },
];

export default function Menu() {
  return (
    <section id="menu" className="py-16 container mx-auto px-4">
      <h3 className="text-2xl font-semibold text-brand-deep mb-6 text-center">
        Menu nổi bật
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {items.map((it, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.03 }}
            className="bg-white rounded-xl shadow-md overflow-hidden"
          >
            <img
              src={it.img}
              alt={it.name}
              className="h-40 w-full object-cover"
            />
            <div className="p-4">
              <h4 className="font-semibold">{it.name}</h4>
              <p className="text-brand-blue font-medium my-2">{it.price}</p>
              <button className="px-3 py-2 bg-brand-blue text-white rounded-md text-sm">
                Đặt
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
