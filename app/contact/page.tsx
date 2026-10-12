"use client";
import { useState } from "react";
import { siteConfig } from "@/config/site";
export default function ContactPage() {
  const [opened, setOpened] = useState(false);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    window.location.href = `mailto:${siteConfig.email}?subject=${encodeURIComponent(String(data.get("subject")))}&body=${encodeURIComponent(`${data.get("message")}\n\nFrom: ${data.get("name")} <${data.get("email")}>`)}`;
    setOpened(true);
  }
  return <div className="mx-auto max-w-4xl px-4 py-16"><h1 className="text-4xl font-bold mb-8">Contact us</h1><div className="grid md:grid-cols-2 gap-10"><div><h2 className="font-semibold mb-3">{siteConfig.legal.entityName}</h2><p>{siteConfig.address.line1} {siteConfig.address.line2}<br />{siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}<br />United States</p><a className="block underline mt-6" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></div><form onSubmit={submit} className="space-y-4"><p className="text-sm">Use the form to open a draft in your email app, then send it there.</p><label className="block text-sm">Your name<input name="name" required maxLength={100} className="input-brand mt-1" /></label><label className="block text-sm">Your email<input name="email" type="email" required className="input-brand mt-1" /></label><label className="block text-sm">Subject<input name="subject" required maxLength={150} className="input-brand mt-1" /></label><label className="block text-sm">Message<textarea name="message" required maxLength={3000} className="input-brand mt-1 min-h-32" /></label><button className="btn-brand px-6 py-3 rounded-full">Open email draft</button>{opened && <p role="status" className="text-sm">Finish sending in your email app. If it did not open, email support@anhzorvena.com directly.</p>}</form></div></div>;
}
