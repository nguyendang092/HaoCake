import React from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Menu from "./components/Menu";
import Gallery from "./components/Gallery";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import BankQR from "./components/BankQR";

export default function App() {
  return (
    <div className="bg-brand-ice min-h-screen">
      <Navbar />
      <main className="pt-20">
        <Hero />
        <About />
        <Menu />
        <Gallery />
        <BankQR />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
