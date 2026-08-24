"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star, Plus } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";

interface ProductCardProps {
  product: Product;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export default function ProductCard({ product, className, size = "md" }: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const { showToast } = useToast();

  const availableVariant = product.variants.find((v) => v.available) ?? product.variants[0];
  const isAvailable = availableVariant?.available ?? false;
  const hasSecondImage = product.images.length > 1;
  const displayImage = hovered && hasSecondImage ? product.images[1] : product.images[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAvailable) return;
    addItem({
      productId: product.id,
      variantId: availableVariant.id,
      title: product.title,
      slug: product.slug,
      price: availableVariant.price,
      image: product.images[0],
      variantTitle: availableVariant.title,
      quantity: 1,
    });
    showToast(`${product.title} added to cart`);
  };

  const imageClasses = {
    sm: "aspect-square",
    md: "aspect-[4/5]",
    lg: "aspect-[4/5] sm:aspect-[3/4]",
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className={`card-brand h-full flex flex-col ${className ?? ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={`relative ${imageClasses[size]} overflow-hidden bg-[var(--surface-elevated)]`}>
          <Link href={`/product/${product.slug}`} className="block w-full h-full">
            {displayImage ? (
              <Image
                src={displayImage}
                alt={product.title}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-[var(--text-secondary)] text-sm">No image</span>
              </div>
            )}
          </Link>

        {/* Badge */}
        {product.compareAtPrice && product.compareAtPrice > product.price && (
          <span className="absolute top-3 left-3 bg-[var(--accent)] text-[var(--bg-dark)] text-xs font-bold px-2.5 py-1 rounded-full z-10">
            Sale
          </span>
        )}
        {!isAvailable && (
          <span className="absolute top-3 left-3 bg-[var(--danger)] text-white text-xs font-bold px-2.5 py-1 rounded-full z-10">
            Sold Out
          </span>
        )}

        {/* Quick add */}
        {isAvailable && (
          <button
            onClick={handleQuickAdd}
            className="absolute bottom-3 right-3 h-10 w-10 rounded-full bg-[var(--bg-dark)] text-[var(--text-on-dark)] flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-[var(--accent)] hover:text-[var(--bg-dark)] transition-all duration-300 shadow-lg z-10"
            aria-label={`Quick add ${product.title} to cart`}
            style={{ opacity: hovered ? 1 : 0 }}
          >
            <Plus className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex flex-col flex-1 p-4">
        {product.rating > 0 && (
          <div className="flex items-center gap-1 mb-1 min-h-[18px]">
            <Star className="h-3.5 w-3.5 fill-[var(--accent)] text-[var(--accent)]" />
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>
        )}
        {product.rating === 0 && <div className="min-h-[18px] mb-1" />}

        <Link href={`/product/${product.slug}`}>
          <h3 className="text-sm font-semibold line-clamp-2 min-h-[2.5rem] hover:text-[var(--accent)] transition-colors">
            {product.title}
          </h3>
        </Link>

        <p className="text-xs text-[var(--text-secondary)] line-clamp-2 min-h-[2rem] mt-1">
          {product.description}
        </p>

        <div className="flex items-center gap-2 mt-auto pt-3">
          <span className="text-base font-bold">{formatPrice(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-sm text-[var(--text-secondary)] line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
