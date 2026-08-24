import { notFound } from "next/navigation";
import { allProducts, productsBySlug } from "@/lib/data/products";
import type { Metadata } from "next";
import ProductDetail from "./ProductDetail";

export function generateStaticParams() {
  return allProducts.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return params.then(({ slug }) => {
    const product = productsBySlug(slug);
    if (!product) return { title: "Product Not Found" };
    return {
      title: product.title,
      description: product.description,
      openGraph: {
        title: product.title,
        description: product.description,
        images: product.images,
      },
    };
  });
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return params.then(({ slug }) => {
    const product = productsBySlug(slug);
    if (!product) notFound();
    return <ProductDetail product={product} />;
  });
}