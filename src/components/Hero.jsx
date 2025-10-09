import React from "react";
import { motion } from "framer-motion";

export default function Hero() {
  return (
    <section
      id="home"
      className="container mx-auto px-4 py-8 flex flex-col md:flex-row items-center gap-8"
    >
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="md:w-1/2"
      >
        <h2 className="text-6xl md:text-7xl font-haocake text-pink-600 font-bold drop-shadow-lg mb-2 tracking-wide">
          Hảo Cake
        </h2>
        <h1 className="text-4xl md:text-4xl font-bold text-brand-deep mb-4">
          Tiệm bánh trẻ trung — Hương vị tươi mới
        </h1>
        <p className="text-gray-700 mb-6">
          Bánh ngon mỗi ngày, giao tận nơi. Thiết kế bắt mắt, phù hợp mọi dịp.
          <br /> Hãy để những chiếc bánh đồng hành cùng bạn trong những khoảnh
          khắc ngọt ngào của cuộc sống.
        </p>
        <div className="flex gap-4">
          <a
            href="#menu"
            className="px-5 py-1 bg-brand-blue text-white rounded-lg shadow"
          >
            Xem Menu
          </a>
          <a
            href="#contact"
            className="px-5 py-1 border border-brand-blue rounded-lg text-brand-deep"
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
          src="/images/bg_haocake.jpg"
          alt="cakes"
          className="rounded-2xl shadow-lg w-full object-cover"
        />
      </motion.div>
    </section>
  );
}
