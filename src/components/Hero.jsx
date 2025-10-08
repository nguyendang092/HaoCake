import React from "react";
import { motion } from "framer-motion";

export default function Hero() {
  return (
    <section
      id="home"
      className="container mx-auto px-4 py-16 md:py-24 flex flex-col md:flex-row items-center gap-8"
    >
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="md:w-1/2"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-brand-deep mb-4">
          Tiệm bánh trẻ trung — Hương vị tươi mới
        </h1>
        <p className="text-gray-700 mb-6">
          Bánh ngon mỗi ngày, giao tận nơi. Thiết kế bắt mắt, phù hợp mọi dịp.
        </p>
        <div className="flex gap-4">
          <a
            href="#menu"
            className="px-5 py-3 bg-brand-blue text-white rounded-lg shadow"
          >
            Xem Menu
          </a>
          <a
            href="#contact"
            className="px-5 py-3 border border-brand-blue rounded-lg text-brand-deep"
          >
            Liên hệ
          </a>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="md:w-1/2"
      >
        <img
          src="https://images.unsplash.com/photo-1506084868230-bb9d95c24759?auto=format&fit=crop&w=900&q=80"
          alt="cakes"
          className="rounded-2xl shadow-lg w-full object-cover"
        />
      </motion.div>
    </section>
  );
}
