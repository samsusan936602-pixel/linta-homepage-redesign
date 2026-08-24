import { NextRequest, NextResponse } from "next/server";

// POST /api/cart — Add item to cart (backend interface ready)
export async function POST(request: NextRequest) {
  const body = await request.json();
  // Backend interface: accepts { productId, variantId, quantity }
  // Returns { success: true, cartId, itemId }
  return NextResponse.json({ success: true, message: "Cart API ready for backend integration", body });
}

// GET /api/cart — Get cart (backend interface ready)
export async function GET() {
  // Backend interface: returns cart items
  return NextResponse.json({ items: [], message: "Cart API ready for backend integration" });
}

// DELETE /api/cart — Clear cart (backend interface ready)
export async function DELETE() {
  return NextResponse.json({ success: true, message: "Cart cleared" });
}
