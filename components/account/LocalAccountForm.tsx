"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginLocal, registerLocal } from "@/lib/local-account";
export default function LocalAccountForm({ register = false }: { register?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")); const password = String(form.get("password"));
    try {
      if (register) {
        if (password.length < 12) throw new Error("Use at least 12 characters for your local password.");
        if (password !== form.get("confirm")) throw new Error("Passwords do not match.");
        await registerLocal(String(form.get("name")), email, password);
      } else await loginLocal(email, password, form.get("remember") === "on");
      router.push("/account");
    } catch (e) { setError(e instanceof Error ? e.message : "Browser storage is unavailable. Please enable site storage."); }
    finally { setBusy(false); }
  }
  return <div className="mx-auto max-w-md px-4 py-16">
    <h1 className="text-3xl font-bold text-center mb-3">{register ? "Create local account" : "Sign in"}</h1>
    <p className="text-sm text-[var(--text-secondary)] mb-6">Your profile stays in this browser on this device. It does not sync, verify your email, or provide online order history. Clearing site data removes it. Use a unique password; there is no email password recovery.</p>
    <form onSubmit={submit} className="space-y-4">
      {register && <label className="block text-sm">Full name<input name="name" autoComplete="name" required maxLength={100} className="input-brand mt-1" /></label>}
      <label className="block text-sm">Email<input name="email" type="email" autoComplete="email" required maxLength={254} className="input-brand mt-1" /></label>
      <label className="block text-sm">Password<input name="password" type="password" autoComplete={register ? "new-password" : "current-password"} required minLength={register ? 12 : undefined} maxLength={256} className="input-brand mt-1" /></label>
      {register ? <><label className="block text-sm">Confirm password<input name="confirm" type="password" autoComplete="new-password" required maxLength={256} className="input-brand mt-1" /></label><label className="flex gap-2 text-sm"><input type="checkbox" required className="shrink-0" /><span>I agree to the <Link href="/policies/terms" className="underline">terms</Link> and <Link href="/policies/privacy" className="underline">privacy policy</Link>.</span></label></> : <label className="flex gap-2 text-sm"><input type="checkbox" name="remember" />Remember me on this device</label>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="btn-brand w-full py-3.5 rounded-full text-sm font-semibold disabled:opacity-50">{busy ? "Please wait…" : register ? "Create local account" : "Sign in"}</button>
    </form>
    <p className="text-sm text-center mt-6"><Link className="underline" href={register ? "/auth/login" : "/auth/register"}>{register ? "Already registered on this device? Sign in" : "Create an account on this device"}</Link></p>
  </div>;
}

