"use client";

import Link from "next/link";
import { useState } from "react";
import { MapPin, Phone, Mail, Instagram, Facebook } from "lucide-react";
import { siteConfig } from "@/config/site";
import PaymentIcons from "@/components/payment/PaymentIcons";

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setEmail("");
  };

  return (
    <footer className="bg-[var(--bg-dark)] text-[var(--text-on-dark)]">
      {/* Newsletter */}
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
                Join the care club
              </h3>
              <p className="text-[var(--text-on-dark)]/70 text-sm">
                Tips, new arrivals, and exclusive offers. No spam — we respect your inbox.
              </p>
            </div>
            <form onSubmit={handleSubscribe} className="flex gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 px-5 py-3 rounded-full bg-white/10 border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:border-[var(--accent)]"
              />
              <button type="submit" className="btn-amber whitespace-nowrap">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1 lg:col-span-1">
            <h4 className="text-lg font-bold mb-4" style={{ fontFamily: "var(--font-display)" }}>
              LINTA
            </h4>
            <p className="text-sm text-[var(--text-on-dark)]/60 mb-4">
              {siteConfig.tagline}. Premium tools for laundry and garment care.
            </p>
            <div className="flex gap-3">
              <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors" aria-label="Instagram">
                <Instagram className="h-4 w-4" />
              </a>
              <a href={siteConfig.social.facebook} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors" aria-label="Facebook">
                <Facebook className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4 uppercase tracking-wider text-[var(--accent)]">Shop</h4>
            <ul className="space-y-2 text-sm text-[var(--text-on-dark)]/70">
              <li><Link href="/shop" className="hover:text-[var(--accent)] transition-colors">All Products</Link></li>
              <li><Link href="/shop?cat=sweater-defuzzers" className="hover:text-[var(--accent)] transition-colors">Defuzzers</Link></li>
              <li><Link href="/shop?cat=folding-boards" className="hover:text-[var(--accent)] transition-colors">Folding Boards</Link></li>
              <li><Link href="/shop?cat=shoe-care" className="hover:text-[var(--accent)] transition-colors">Shoe Care</Link></li>
              <li><Link href="/shop?cat=lint-removers" className="hover:text-[var(--accent)] transition-colors">Lint Removers</Link></li>
              <li><Link href="/shop?cat=travel-kits" className="hover:text-[var(--accent)] transition-colors">Travel Kits</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4 uppercase tracking-wider text-[var(--accent)]">Company</h4>
            <ul className="space-y-2 text-sm text-[var(--text-on-dark)]/70">
              <li><Link href="/about" className="hover:text-[var(--accent)] transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--accent)] transition-colors">Contact</Link></li>
              <li><Link href="/faq" className="hover:text-[var(--accent)] transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4 uppercase tracking-wider text-[var(--accent)]">Policies</h4>
            <ul className="space-y-2 text-sm text-[var(--text-on-dark)]/70">
              <li><Link href="/policies/shipping" className="hover:text-[var(--accent)] transition-colors">Shipping</Link></li>
              <li><Link href="/policies/returns" className="hover:text-[var(--accent)] transition-colors">Returns (7 Days)</Link></li>
              <li><Link href="/policies/privacy" className="hover:text-[var(--accent)] transition-colors">Privacy</Link></li>
              <li><Link href="/policies/terms" className="hover:text-[var(--accent)] transition-colors">Terms of Service</Link></li>
              <li><Link href="/policies/cookie" className="hover:text-[var(--accent)] transition-colors">Cookie Policy</Link></li>
              <li><Link href="/policies/prop65" className="hover:text-[var(--accent)] transition-colors">Prop 65 Warning</Link></li>
              <li><Link href="/policies/accessibility" className="hover:text-[var(--accent)] transition-colors">Accessibility</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4 uppercase tracking-wider text-[var(--accent)]">Contact</h4>
            <ul className="space-y-3 text-sm text-[var(--text-on-dark)]/70">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{siteConfig.address.line1}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0" />
                <a href={`tel:${siteConfig.phone}`} className="hover:text-[var(--accent)] transition-colors">{siteConfig.phone}</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" />
                <a href={`mailto:${siteConfig.email}`} className="hover:text-[var(--accent)] transition-colors">{siteConfig.email}</a>
              </li>
              <li><Link href="/policies/accessibility" className="hover:text-[var(--accent)] transition-colors">Accessibility</Link></li>
              <li><Link href="/policies/refund" className="hover:text-[var(--accent)] transition-colors">Refund Policy</Link></li>
              <li><Link href="/policies/warranty" className="hover:text-[var(--accent)] transition-colors">Warranty</Link></li>
              <li><a href="mailto:support@linta.com?subject=Do Not Sell My Personal Information" className="hover:text-[var(--accent)] transition-colors">Do Not Sell My Info</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Payment icons + bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[var(--text-on-dark)]/50">
              &copy; {new Date().getFullYear()} {siteConfig.legal.entityName}. All rights reserved.
            </p>
            <PaymentIcons />
          </div>
        </div>
      </div>
    </footer>
  );
}
