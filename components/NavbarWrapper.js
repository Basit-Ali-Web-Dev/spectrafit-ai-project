"use client";

import { usePathname } from "next/navigation";
import AppNavbar from "./AppNavbar";

export default function NavbarWrapper() {
  const pathname = usePathname();

  // Home page par navbar nahi
  if (pathname === "/") return null;

  return <AppNavbar />;
}
