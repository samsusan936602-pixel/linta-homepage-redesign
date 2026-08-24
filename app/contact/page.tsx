"use client";

import { useState } from "react";
import { MapPin, Phone, Mail } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>Contact Us</h1>
      <p className="text-[var(--text-secondary)] mb-8">We typically respond within 24 hours on business days.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Contact info */}
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <MapPin className="h-6 w-6 shrink-0 text-[var(--accent)]" />
            <div>
              <h3 className="text-sm font-semibold mb-1">Mailing Address</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {siteConfig.legal.entityName}<br />
                {siteConfig.address.line1}, {siteConfig.address.line2}<br />
                {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}<br />
                {siteConfig.address.country}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Phone className="h-6 w-6 shrink-0 text-[var(--accent)]" />
            <div>
              <h3 className="text-sm font-semibold mb-1">Phone</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                <a href={`tel:${siteConfig.phone}`} className="hover:text-[var(--accent)]">{siteConfig.phone}</a>
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">Mon-Fri, 9 AM - 5 PM ET</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Mail className="h-6 w-6 shrink-0 text-[var(--accent)]" />
            <div>
              <h3 className="text-sm font-semibold mb-1">Email</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                <a href={`mailto:${siteConfig.email}`} className="hover:text-[var(--accent)]">{siteConfig.email}</a>
              </p>
            </div>
          </div>
        </div>

        {/* Contact form */}
        <div>
          {submitted ? (
            <div className="bg-[var(--surface-elevated)] rounded-xl p-8 text-center">
              <h3 className="text-lg font-semibold mb-2">Thank you!</h3>
              <p className="text-sm text-[var(--text-secondary)]">Your message has been received. We will respond within 24 hours.</p>
              <button onClick={() => setSubmitted(false)} className="btn-brand mt-4 px-6 py-2.5 rounded-full text-sm font-semibold">
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input className="input-brand" placeholder="Your name" required />
              <input className="input-brand" type="email" placeholder="Your email" required />
              <input className="input-brand" placeholder="Subject" required />
              <textarea className="input-brand min-h-[120px] resize-none" placeholder="Your message" required />
              <button type="submit" className="btn-brand w-full py-3.5 rounded-full text-sm font-semibold">
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
