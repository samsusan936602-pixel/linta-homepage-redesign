"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Lock, User } from "lucide-react";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setError("");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold text-center mb-2" style={{ fontFamily: "var(--font-display)" }}>
        Create Account
      </h1>
      <p className="text-center text-[var(--text-secondary)] mb-8 text-sm">
        Join the LINTA care club for exclusive offers.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-1 block">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Doe"
              autoComplete="name"
              className="input-brand pl-10"
            />
          </div>
        </div>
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
              placeholder="Create a password"
              autoComplete="new-password"
              className="input-brand pl-10"
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">Confirm Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter password"
              autoComplete="new-password"
              className="input-brand pl-10"
            />
          </div>
        </div>
        <label className="flex items-start gap-2 cursor-pointer text-sm">
          <input type="checkbox" required className="mt-1 rounded" />
          <span className="text-[var(--text-secondary)]">
            I agree to the{" "}
            <Link href="/policies/terms" className="link-underline font-medium" style={{ color: "var(--accent)" }}>Terms of Service</Link>{" "}
            and{" "}
            <Link href="/policies/privacy" className="link-underline font-medium" style={{ color: "var(--accent)" }}>Privacy Policy</Link>
          </span>
        </label>
        {error && (
          <p className="text-sm text-[var(--danger)]">{error}</p>
        )}
        <button type="submit" className="btn-brand w-full py-3.5 rounded-full text-sm font-semibold">
          Create Account
        </button>
      </form>

      <div className="text-center mt-6 text-sm text-[var(--text-secondary)]">
        Already have an account?{" "}
        <Link href="/auth/login" className="link-underline font-medium" style={{ color: "var(--accent)" }}>
          Sign in
        </Link>
      </div>

    </div>
  );
}
