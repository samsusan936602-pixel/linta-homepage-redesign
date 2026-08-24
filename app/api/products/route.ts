import { NextRequest, NextResponse } from "next/server";
import { allProducts } from "@/lib/data/products";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const category = searchParams.get("category");
  const sort = searchParams.get("sort");
  const limit = searchParams.get("limit");

  let result = [...allProducts];

  if (id) {
    const product = result.find((p) => p.id === id || p.slug === id);
    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(product);
  }

  if (category && category !== "all") {
    result = result.filter((p) => p.categorySlug === category);
  }

  if (sort === "price-low") result.sort((a, b) => a.price - b.price);
  if (sort === "price-high") result.sort((a, b) => b.price - a.price);
  if (sort === "rating") result.sort((a, b) => b.rating - a.rating);

  if (limit) result = result.slice(0, parseInt(limit, 10));

  return NextResponse.json(result);
}
