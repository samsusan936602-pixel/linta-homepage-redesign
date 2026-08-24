"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import { allProducts, productCategories } from "@/lib/data/products";

function ShopContent() {
  const searchParams = useSearchParams();
  const selectedCat = searchParams.get("cat") || "all";
  const searchTerm = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const [sortBy, setSortBy] = useState("featured");

  const filtered = useMemo(() => {
    let result = selectedCat === "all" ? allProducts : allProducts.filter((p) => p.categorySlug === selectedCat);
    if (searchTerm) {
      result = result.filter((product) =>
        [product.title, product.description, product.categorySlug, product.tags.join(" ")]
          .some((value) => value.toLowerCase().includes(searchTerm))
      );
    }
    if (sortBy === "price-low") result = [...result].sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") result = [...result].sort((a, b) => b.price - a.price);
    if (sortBy === "rating") result = [...result].sort((a, b) => b.rating - a.rating);
    return result;
  }, [searchTerm, selectedCat, sortBy]);

  const currentCat = productCategories.find((c) => c.slug === selectedCat);
  const count = filtered.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-[var(--text-secondary)]">
        <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--text)] font-medium">{currentCat ? currentCat.name : "All Products"}</span>
      </nav>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
          {searchTerm ? `Search results for “${searchTerm}”` : currentCat ? currentCat.name : "All Products"}
        </h1>
        <p className="text-[var(--text-secondary)]">
          {count} product{count !== 1 ? "s" : ""}
        </p>
      </div>

      <form action="/shop" method="get" className="mb-8 max-w-xl">
        <label htmlFor="shop-search" className="sr-only">Search products</label>
        <div className="flex gap-2">
          <input
            id="shop-search"
            name="q"
            type="search"
            defaultValue={searchTerm}
            placeholder="Search products"
            className="input-brand flex-1"
          />
          <button type="submit" className="btn-brand px-5 text-sm font-semibold">
            Search
          </button>
        </div>
      </form>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Link href="/shop">
          <span className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedCat === "all" ? "bg-[var(--bg-dark)] text-[var(--text-on-dark)]" : "bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)]"}`}>
            All Products
          </span>
        </Link>
        {productCategories.map((cat) => (
          <Link key={cat.slug} href={`/shop?cat=${cat.slug}`}>
            <span className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedCat === cat.slug ? "bg-[var(--bg-dark)] text-[var(--text-on-dark)]" : "bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)]"}`}>
              {cat.shortName}
            </span>
          </Link>
        ))}
      </div>

      {/* Sort */}
      <div className="flex items-center justify-between mb-6">
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="input-brand max-w-xs"
        >
          <option value="featured">Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* Products grid — asymmetric masonry */}
      {count === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-lg font-medium mb-2">No products found</p>
          <p className="text-sm text-[var(--text-secondary)] mb-6">Try a different search or category.</p>
          <Link href="/shop" className="btn-brand px-6 py-3 rounded-full text-sm font-semibold">
            View All Products
          </Link>
        </div>
      ) : (
        <div className="masonry-grid">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-20 text-center">Loading...</div>}>
      <ShopContent />
    </Suspense>
  );
}
