"use client";

import { usePathname } from "next/navigation";
import AppNavbar from "./AppNavbar";
import AIChatbot from "./AIChatbotPanel";

// Renders the customer-site navbar and AI chatbot, but hides them on
// /admin/** so the admin app feels like its own product.
export default function SiteChrome() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) return null;

  return (
    <>
      <AppNavbar />
      <AIChatbot />
    </>
  );
}
