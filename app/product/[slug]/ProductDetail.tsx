"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Minus, Plus, Truck, RotateCcw, ShieldCheck, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";

export default function ProductDetail({ product }: { product: Product }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(
    Math.max(0, product.variants.findIndex((v) => v.available))
  );
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore((s) => s.addItem);
  const { showToast } = useToast();

  const variant = product.variants[selectedVariant] || product.variants[0];
  const isAvailable = variant?.available ?? false;

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addItem({
      productId: product.id,
      variantId: variant.id,
      title: product.title,
      slug: product.slug,
      price: variant.price,
      image: product.images[0],
      variantTitle: variant.title,
      quantity,
    });
    showToast(`${product.title} added to cart`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/shop" className="hover:text-[var(--accent)]">Shop</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-[var(--text)] font-medium line-clamp-1">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Image gallery */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-[var(--surface-elevated)]">
            <motion.div
              key={selectedImage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              <Image
                src={product.images[selectedImage]}
                alt={product.title}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </motion.div>
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`relative shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${i === selectedImage ? "border-[var(--accent)]" : "border-[var(--border)]"}`}
                >
                  <Image src={img} alt={`${product.title} ${i + 1}`} fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="flex flex-col">
          <h1 className="text-2xl sm:text-4xl font-bold mb-3" style={{ fontFamily: "var(--font-display)" }}>
            {product.title}
          </h1>

          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl font-bold">{formatPrice(variant.price)}</span>
            {product.compareAtPrice && (
              <span className="text-lg text-[var(--text-secondary)] line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p className="text-[var(--text-secondary)] mb-6 leading-relaxed">
            {product.description}
          </p>

          {/* Variants */}
          {product.variants.length > 1 && (
            <div className="mb-6">
              <label className="text-sm font-semibold mb-2 block">Options</label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, i) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(i)}
                    disabled={!v.available}
                    className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-colors ${
                      i === selectedVariant
                        ? "border-[var(--accent)] bg-[var(--accent)]/10"
                        : "border-[var(--border)] hover:border-[var(--accent)]"
                    } ${!v.available ? "opacity-40 cursor-not-allowed" : ""}`}
                  >
                    {v.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add to cart */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="flex items-center gap-2 border-2 border-[var(--border)] rounded-full px-2">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 hover:text-[var(--accent)] transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="p-2 hover:text-[var(--accent)] transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={!isAvailable}
              className="btn-brand flex-1 py-3.5 rounded-full text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAvailable ? "Add to Cart" : "Sold Out"}
            </button>
          </div>

          {/* Trust signals */}
          <div className="grid grid-cols-3 gap-4 py-4 border-y border-[var(--border)] mb-6">
            <div className="flex flex-col items-center gap-1 text-center">
              <Truck className="h-5 w-5 text-[var(--bg-dark)]" />
              <span className="text-xs">Free Shipping $35+</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-center">
              <RotateCcw className="h-5 w-5 text-[var(--bg-dark)]" />
              <span className="text-xs">7-Day Returns</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-center">
              <ShieldCheck className="h-5 w-5 text-[var(--bg-dark)]" />
              <span className="text-xs">Secure Checkout</span>
            </div>
          </div>

          {/* Specs */}
          {Object.keys(product.specs).length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Specifications</h3>
              <dl className="grid grid-cols-2 gap-2">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div key={key} className="flex flex-col">
                    <dt className="text-xs text-[var(--text-secondary)]">{key}</dt>
                    <dd className="text-sm font-medium">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Materials */}
          {product.materials.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-2">Materials</h3>
              <div className="flex flex-wrap gap-2">
                {product.materials.map((m) => (
                  <span key={m} className="text-xs px-3 py-1 bg-[var(--surface-elevated)] rounded-full text-[var(--text-secondary)]">
                    {m}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* SKU */}
          <div className="text-xs text-[var(--text-secondary)]">
            SKU: {product.sku}
          </div>
        </div>
      </div>
    </div>
  );
}
