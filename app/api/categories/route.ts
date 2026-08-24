import { NextResponse } from "next/server";
import { productCategories } from "@/lib/data/products";

export async function GET() {
  return NextResponse.json(productCategories);
}
