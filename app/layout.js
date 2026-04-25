import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import NavbarWrapper from "@/components/NavbarWrapper";
import CartButton from "@/components/CartButton";
import AIChatbot from "@/components/AIChatbotPanel";
import { Providers } from "@/components/Providers";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "SpectraFit AI",
  description: "AI Powered Virtual Try-On Platform",
};

export default function RootLayout({ children }) {
  return (
    <html suppressHydrationWarning lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#eef6f9]`}
      >
        <Providers>
          {/* Navbar logic yahan nahi, wrapper handle karega */}
          <NavbarWrapper />

          {children}
          <CartButton />
          <AIChatbot />
        </Providers>
      </body>
    </html>
  );
}
