"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { siteConfig } from "@/config/site";

const faqs = [
  { q: "How long does shipping take?", a: `Standard shipping takes ${siteConfig.shipping.standardDays} within the continental United States. Expedited shipping takes ${siteConfig.shipping.expeditedDays}. Orders are processed within ${siteConfig.shipping.processingDays}.` },
  { q: "Do you offer free shipping?", a: `Yes, free standard shipping is available on all orders over $${siteConfig.shipping.freeThreshold}. Orders below this threshold are charged $${siteConfig.shipping.standardRate} for standard shipping.` },
  { q: `What is your return policy?`, a: `We accept returns within ${siteConfig.legal.returnsWindowDays} days of delivery. Items must be unused and in original packaging. See our Returns Policy page for full details.` },
  { q: "Do you ship internationally?", a: "Currently, we only ship within the United States, including APO/FPO addresses. International shipping is not available at this time." },
  { q: "How do I track my order?", a: "Once your order ships, you will receive a tracking number via email. You can use this number to track your package on the carrier's website." },
  { q: "Are your products covered by warranty?", a: `Yes, all products come with a ${siteConfig.legal.warrantyYears}-year limited warranty covering manufacturing defects. See our Warranty Policy for details.` },
  { q: "Do I need an account to place an order?", a: "You can check out as a guest or use your local profile. Registration is not required. Orders are saved on our server; local profiles remain on this device." },
  { q: "What payment methods do you accept?", a: "We accept Visa, Mastercard, American Express and Discover in USD. PayPal and Apple Pay are display-only and are not enabled." },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-[var(--border)]">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-4 text-left"
      >
        <span className="text-sm font-semibold pr-4">{q}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <p className="pb-4 text-sm text-[var(--text-secondary)] leading-relaxed">{a}</p>
      )}
    </div>
  );
}

export default function FAQPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
        Frequently Asked Questions
      </h1>
      <p className="text-[var(--text-secondary)] mb-8">
        Quick answers to common questions about ANH ZORVENA.
      </p>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-6">
        {faqs.map((faq, i) => (
          <FAQItem key={i} {...faq} />
        ))}
      </div>
    </div>
  );
}
