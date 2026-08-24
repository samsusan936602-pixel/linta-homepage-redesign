import RevealOnScroll from "@/components/animations/RevealOnScroll";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { allProducts } from "@/lib/data/products";

export const metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <RevealOnScroll>
        <div className="divider-brand mb-4" />
        <h1 className="text-4xl sm:text-5xl font-bold mb-6" style={{ fontFamily: "var(--font-display)" }}>
          Tools That Earn Their Keep
        </h1>
      </RevealOnScroll>

      <RevealOnScroll delay={0.1}>
        <div className="prose-legal mb-8">
          <p>
            LINTA started with a simple frustration: good clothes ruined by bad tools. Cheap lint removers that scratched fabric. Flimsy travel kits that fell apart after one trip. Folding boards that cracked under pressure.
          </p>
          <p>
            We test every product ourselves before listing it. If it does not make laundry day faster, easier, or more effective, it does not make the cut. That is the only standard that matters.
          </p>
          <p>
            Based in Wilmington, Delaware, we serve customers across the United States. Our focus is narrow on purpose: laundry and garment care tools. Not clothing, not general home goods. Just the tools that keep your wardrobe in good shape.
          </p>
        </div>
      </RevealOnScroll>

      <RevealOnScroll delay={0.2}>
        <div className="grid grid-cols-3 gap-4 mb-12">
          {allProducts.slice(0, 3).map((p) => (
            <div key={p.id} className="relative aspect-square overflow-hidden rounded-xl bg-[var(--surface-elevated)]">
              <Image src={p.images[0]} alt={p.title} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
            </div>
          ))}
        </div>
      </RevealOnScroll>

      <RevealOnScroll delay={0.3}>
        <div className="bg-[var(--bg-dark)] text-[var(--text-on-dark)] rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
            {siteConfig.legal.entityName}
          </h2>
          <p className="text-sm text-[var(--text-on-dark)]/70">
            {siteConfig.address.line1}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}
          </p>
          <p className="text-sm text-[var(--text-on-dark)]/70 mt-1">
            {siteConfig.email} | {siteConfig.phone}
          </p>
        </div>
      </RevealOnScroll>
    </div>
  );
}
