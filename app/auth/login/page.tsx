"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Lock } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold text-center mb-2" style={{ fontFamily: "var(--font-display)" }}>
        Sign In
      </h1>
      <p className="text-center text-[var(--text-secondary)] mb-8 text-sm">
        Welcome back. Sign in to your account.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-1 block">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              autoComplete="email"
              className="input-brand pl-10"
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              className="input-brand pl-10"
            />
          </div>
        </div>
        <div className="flex items-center text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="rounded" />
            <span className="text-[var(--text-secondary)]">Remember me</span>
          </label>
        </div>
        <button type="submit" className="btn-brand w-full py-3.5 rounded-full text-sm font-semibold">
          Sign In
        </button>
      </form>

      <div className="text-center mt-6 text-sm text-[var(--text-secondary)]">
        {"Don't have an account? "}
        <Link href="/auth/register" className="link-underline font-medium" style={{ color: "var(--accent)" }}>
          Create one
        </Link>
      </div>

    </div>
  );
}
