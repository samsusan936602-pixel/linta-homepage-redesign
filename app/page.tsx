"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  LockKeyhole,
  RotateCcw,
  Truck,
} from "lucide-react";
import RevealOnScroll from "@/components/animations/RevealOnScroll";
import ProductCard from "@/components/product/ProductCard";
import { allProducts, productCategories } from "@/lib/data/products";

const reassuranceItems = [
  { icon: Truck, title: "Shipping on $35+", detail: "Free U.S. shipping on qualifying orders" },
  { icon: RotateCcw, title: "7-day returns", detail: "A straightforward return window" },
  { icon: LockKeyhole, title: "Secure checkout", detail: "Payments are processed securely" },
];

const featuredProducts = allProducts.slice(0, 4);
const storyProduct = allProducts[17] ?? featuredProducts[1];

export default function HomePage() {
  return (
    <>
      <section className="bg-[var(--bg-dark)] text-[var(--text-on-dark)]">
        <div className="mx-auto grid min-h-[min(760px,calc(100vh-84px))] max-w-[1440px] lg:grid-cols-[0.95fr_1.05fr]">
          <div className="flex flex-col justify-center px-6 py-16 sm:px-10 lg:px-16 xl:px-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="mb-7 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
                LINTA · laundry & garment care
              </p>
              <h1 className="max-w-xl text-5xl font-semibold leading-[0.94] tracking-[-0.055em] sm:text-6xl lg:text-7xl xl:text-8xl">
                The Care<br />Ritual
              </h1>
              <p className="mt-7 max-w-md text-base leading-7 text-[var(--text-on-dark)]/72 sm:text-lg">
                Considered tools for the laundry and garment care routines that keep your favourites in rotation.
              </p>
              <Link
                href="/shop"
                className="mt-9 inline-flex w-fit items-center gap-3 bg-[var(--accent)] px-6 py-3.5 text-sm font-bold text-[var(--bg-dark)] transition-transform duration-300 hover:-translate-y-0.5"
              >
                Shop all tools <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>

          <div className="care-hero-frame min-h-[440px] lg:min-h-0">
            <Image
              src="/images/linta-care-ritual-hero.png"
              alt="Folded knitwear in the LINTA care ritual campaign"
              fill
              priority
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-7xl divide-y divide-[var(--border)] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6">
          {reassuranceItems.map(({ icon: Icon, title, detail }) => (
            <div key={title} className="flex items-center gap-4 py-6 sm:px-6 sm:py-7 first:sm:pl-0 last:sm:pr-0">
              <Icon className="h-5 w-5 shrink-0 text-[var(--bg-dark)]" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">{title}</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[var(--bg)] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <RevealOnScroll>
            <div className="mb-10 flex items-end justify-between gap-6 sm:mb-12">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">Shop by category</p>
                <h2 className="text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Tools for the details.</h2>
              </div>
              <Link href="/shop" className="care-link hidden shrink-0 text-sm font-semibold sm:inline-flex">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-2 border-l border-t border-[var(--border)] md:grid-cols-5">
            {productCategories.map((category, index) => {
              const categoryProduct = allProducts.find((product) => product.categorySlug === category.slug);

              return (
                <RevealOnScroll key={category.slug} delay={index * 0.07}>
                  <Link href={`/shop?cat=${category.slug}`} className="group block border-b border-r border-[var(--border)] bg-[var(--surface)]">
                    <div className="care-category-tile relative aspect-[4/5] bg-[var(--surface-elevated)]">
                      {categoryProduct?.images[0] && (
                        <Image
                          src={categoryProduct.images[0]}
                          alt={category.name}
                          fill
                          sizes="(min-width: 768px) 20vw, 50vw"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 p-4">
                      <span className="text-sm font-semibold leading-5">{category.shortName}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </Link>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--surface)] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <RevealOnScroll>
            <div className="mb-10 flex items-end justify-between gap-6 sm:mb-12">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">Featured tools</p>
                <h2 className="text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Start with what earns its place.</h2>
              </div>
              <Link href="/shop" className="care-link hidden shrink-0 text-sm font-semibold sm:inline-flex">
                Shop all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product, index) => (
              <RevealOnScroll key={product.id} delay={index * 0.09}>
                <ProductCard product={product} className="rounded-none border-x-0 border-t-0 shadow-none hover:shadow-none" />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--bg)]">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
          <div className="relative min-h-[440px] bg-[var(--surface-elevated)]">
            {storyProduct?.images[0] && (
              <Image
                src={storyProduct.images[0]}
                alt={storyProduct.title}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            )}
          </div>
          <RevealOnScroll className="flex items-center px-6 py-16 sm:px-12 sm:py-24 lg:px-20">
            <div className="max-w-md">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">Everyday care</p>
              <h2 className="text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-5xl">Small acts. Lasting care.</h2>
              <p className="mt-6 text-base leading-7 text-[var(--text-secondary)]">
                The right tool makes it easier to care for the pieces you already reach for. Explore the collection by task, material, or routine.
              </p>
              <Link href="/about" className="care-link mt-8 inline-flex text-sm font-semibold">
                About LINTA <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <section className="bg-[var(--bg-dark)] px-4 py-20 text-center text-[var(--text-on-dark)] sm:px-6 sm:py-24">
        <RevealOnScroll>
          <p className="mx-auto max-w-2xl text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">LINTA notes</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Care is a practice.</h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[var(--text-on-dark)]/70">
            Get thoughtful care tips and new arrivals in your inbox. No spam — we respect your inbox.
          </p>
          <form className="mx-auto mt-8 flex max-w-lg flex-col gap-2 sm:flex-row" onSubmit={(event) => event.preventDefault()}>
            <input
              type="email"
              required
              placeholder="Email address"
              className="min-w-0 flex-1 border border-white/25 bg-white px-4 py-3.5 text-sm text-[var(--text)] outline-none transition-colors placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)]"
            />
            <button type="submit" className="bg-[var(--accent)] px-6 py-3.5 text-sm font-bold text-[var(--bg-dark)] transition-transform hover:-translate-y-0.5">
              Subscribe
            </button>
          </form>
        </RevealOnScroll>
      </section>
    </>
  );
}
