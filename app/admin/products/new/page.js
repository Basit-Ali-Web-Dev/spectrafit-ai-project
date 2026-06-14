import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import AdminProductForm from "@/components/AdminProductForm";

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-400 transition hover:text-white"
      >
        <ChevronLeft size={16} />
        Back to products
      </Link>
      <AdminProductForm mode="new" />
    </div>
  );
}
