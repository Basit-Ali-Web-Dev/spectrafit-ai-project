"use client";

import { Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#eef6f9] text-gray-600">

      {/* ================= TOP FOOTER ================= */}
      <div className="max-w-7xl mx-auto px-8 py-24 grid grid-cols-1 md:grid-cols-4 gap-16">

        {/* Left / Brand */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl font-semibold">👓</span>
          </div>

          <p className="text-sm leading-relaxed max-w-xs">
            Revolutionizing eyewear shopping with AI-powered virtual try-on technology.
          </p>

          <div className="flex gap-5 mt-8 text-gray-500">
            <span className="cursor-pointer hover:text-black">💬</span>
            <span className="cursor-pointer hover:text-black">🔗</span>
            <span className="cursor-pointer hover:text-black">❤️</span>
          </div>
        </div>

        {/* Company */}
        <div>
          <h4 className="font-semibold text-gray-800 mb-6">Company</h4>
          <ul className="space-y-4 text-sm">
            <li className="hover:text-black cursor-pointer">About Us</li>
            <li className="hover:text-black cursor-pointer">Careers</li>
            <li className="hover:text-black cursor-pointer">Press</li>
            <li className="hover:text-black cursor-pointer">Blog</li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="font-semibold text-gray-800 mb-6">Support</h4>
          <ul className="space-y-4 text-sm">
            <li className="hover:text-black cursor-pointer">Help Center</li>
            <li className="hover:text-black cursor-pointer">Privacy Policy</li>
            <li className="hover:text-black cursor-pointer">Terms of Service</li>
            <li className="hover:text-black cursor-pointer">Contact Us</li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold text-gray-800 mb-6">Contact</h4>
          <ul className="space-y-5 text-sm">
            <li className="flex items-center gap-4">
              <Mail size={16} />
              support@spectrafit.ai
            </li>
            <li className="flex items-center gap-4">
              <Phone size={16} />
              +1 (555) 123-4567
            </li>
            <li className="flex items-center gap-4">
              <MapPin size={16} />
              123 Tech Street, San Francisco
            </li>
          </ul>
        </div>
      </div>

      {/* ================= BOTTOM BAR ================= */}
      <div className="border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-8 py-6 flex flex-col md:flex-row items-center justify-between text-sm text-gray-500 gap-4">
          <p>© 2025 SpectraFit AI. All rights reserved.</p>

          <div className="flex gap-8">
            <span className="hover:text-black cursor-pointer">Privacy Policy</span>
            <span className="hover:text-black cursor-pointer">Terms of Service</span>
            <span className="hover:text-black cursor-pointer">Cookies</span>
          </div>
        </div>
      </div>

    </footer>
  );
}
