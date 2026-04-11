import { NextResponse } from "next/server";
import { PRODUCT_CATALOG } from "@/lib/productCatalog";

export async function GET() {
  return NextResponse.json({
    products: PRODUCT_CATALOG,
  });
}
