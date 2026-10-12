"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { currentLocalProfile, deleteLocalProfile, signOutLocal, type LocalProfile } from "@/lib/local-account";
export default function AccountPage() {
  const [profile, setProfile] = useState<LocalProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { try { setProfile(currentLocalProfile()); } catch { setError("Cannot read your local profile. Check this site's browser storage settings."); } setReady(true); }, []);
  if (!ready) return <p className="p-12 text-center">Loading your local profile…</p>;
  return <div className="mx-auto max-w-xl px-4 py-16"><h1 className="text-3xl font-bold mb-4">Your local account</h1>
    <p className="text-sm text-[var(--text-secondary)] mb-6">This profile exists only in this browser. It is not an online account and does not contain confirmed orders or payment information.</p>
    {error && <p role="alert">{error}</p>}
    {profile ? <><p className="font-semibold">Welcome, {profile.name}</p><p className="mb-6">{profile.email}</p><div className="flex gap-4 flex-wrap"><button className="btn-brand px-6 py-3 rounded-full" onClick={() => { signOutLocal(); setProfile(null); }}>Sign out</button><button className="underline text-sm" onClick={() => { if (window.confirm("Delete this device's local profile? This cannot be undone.")) { deleteLocalProfile(); setProfile(null); } }}>Delete local profile</button></div></> : <Link href="/auth/login" className="btn-brand inline-block px-6 py-3 rounded-full">Sign in</Link>}
    <Link href="/shop" className="block underline mt-8">Continue shopping</Link>
  </div>;
}
