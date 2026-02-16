"use client";

export default function HomeNavbar() {
  return (
    <header className="bg-[#eef6f9] flex items-center justify-between px-12 py-6">
      
      {/* Left: Logo */}
      <div className="flex items-center gap-2 font-semibold text-xl">
        <span>👓</span>
        <span>FitViz</span>
      </div>

      {/* Right: Links */}
      <nav className="hidden md:flex items-center gap-10 text-sm text-gray-700">
        <a href="#features" className="hover:text-black">Features</a>
        <a href="#testimonials" className="hover:text-black">Testimonials</a>
        <a href="#how-it-works" className="hover:text-black">How It Works</a>
        <a href="#faq" className="hover:text-black">FAQ</a>
      </nav>

    </header>
  );
}
