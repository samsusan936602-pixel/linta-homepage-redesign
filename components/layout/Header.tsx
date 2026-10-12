"use client";

import Link from "next/link";
import { useState, useEffect, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Menu, Search, UserRound, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCartStore } from "@/lib/store";
import { navLinks } from "@/config/site";
import { cn } from "@/lib/utils";

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === "/";
  const storedTotalItems = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const totalItems = hydrated ? storedTotalItems : 0;
  const toggleCart = useCartStore((s) => s.toggleCart);

  useEffect(() => {
    setHydrated(true);
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchQuery.trim();
    router.push(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
    setSearchOpen(false);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-[var(--bg-dark)] text-[var(--text-on-dark)] text-center text-xs sm:text-sm py-2.5 px-4 font-medium">
        Free U.S. shipping on orders $35+ — Care for what you wear.
      </div>

      {/* Primary navigation */}
      <div
        className={cn(
          "sticky top-0 z-50 w-full border-b transition-colors duration-300",
          isHomePage ? "border-white/15 bg-[var(--bg-dark)] text-[var(--text-on-dark)]" : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)]",
          scrolled && "shadow-sm"
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 py-4">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <span
                className="text-base sm:text-xl font-bold tracking-[0.04em]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                ANH ZORVENA
              </span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-3 py-2 text-sm font-medium transition-colors hover:text-[var(--accent)]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Actions */}
            <div className="relative flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen((open) => !open);
                  setAccountOpen(false);
                }}
                className={cn("p-2 transition-colors hover:text-[var(--accent)]", isHomePage ? "hover:bg-white/10" : "hover:bg-[var(--surface)]")}
                aria-label="Search products"
                aria-expanded={searchOpen}
                title="Search products"
              >
                <Search className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setAccountOpen((open) => !open);
                  setSearchOpen(false);
                }}
                className={cn("p-2 transition-colors hover:text-[var(--accent)]", isHomePage ? "hover:bg-white/10" : "hover:bg-[var(--surface)]")}
                aria-label="Account"
                aria-expanded={accountOpen}
                title="Account"
              >
                <UserRound className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={toggleCart}
                className={cn("relative p-2 transition-colors hover:text-[var(--accent)]", isHomePage ? "hover:bg-white/10" : "hover:bg-[var(--surface)]")}
                aria-label={`Open cart (${totalItems} items)`}
                title="Cart and checkout"
              >
                <ShoppingBag className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[var(--accent)] text-[var(--bg-dark)] text-xs font-bold flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className={cn("lg:hidden p-2 transition-colors hover:text-[var(--accent)]", isHomePage ? "hover:bg-white/10" : "hover:bg-[var(--surface)]")}
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <AnimatePresence>
                {searchOpen && (
                  <motion.form
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    onSubmit={submitSearch}
                    className="absolute right-0 top-full mt-3 flex w-[min(22rem,calc(100vw-2rem))] gap-2 border border-[var(--border)] bg-[var(--bg)] p-3 text-[var(--text)] shadow-xl"
                  >
                    <label htmlFor="header-search" className="sr-only">Search products</label>
                    <input
                      id="header-search"
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search products"
                      className="input-brand min-w-0 flex-1"
                      autoFocus
                    />
                    <button type="submit" className="btn-brand px-4 text-sm font-semibold">Search</button>
                  </motion.form>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {accountOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="absolute right-0 top-full mt-3 w-52 border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--text)] shadow-xl"
                  >
                    <Link href="/account" onClick={() => setAccountOpen(false)} className="block px-3 py-2 text-sm font-medium hover:bg-[var(--surface)]">
                      My local account
                    </Link>
                    <Link href="/auth/register" onClick={() => setAccountOpen(false)} className="block px-3 py-2 text-sm font-medium hover:bg-[var(--surface)]">
                      Create account
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] lg:hidden"
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="absolute right-0 top-0 bottom-0 w-80 max-w-full bg-[var(--bg)] p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <span className="text-xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
                  ANH ZORVENA
                </span>
                <button onClick={() => setMobileOpen(false)} className="p-2 rounded-full hover:bg-[var(--surface)]" aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex flex-col gap-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-3 text-base font-medium text-[var(--text)] hover:bg-[var(--surface)] rounded-xl transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-7 border-t border-[var(--border)] pt-6">
                <form onSubmit={submitSearch} className="flex gap-2">
                  <label htmlFor="mobile-search" className="sr-only">Search products</label>
                  <input
                    id="mobile-search"
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search products"
                    className="input-brand min-w-0 flex-1"
                  />
                  <button type="submit" className="btn-brand px-4 text-sm font-semibold">Search</button>
                </form>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="border border-[var(--border)] px-3 py-3 text-center text-sm font-semibold hover:border-[var(--accent)]">
                    Sign in
                  </Link>
                  <Link href="/auth/register" onClick={() => setMobileOpen(false)} className="btn-brand px-3 py-3 text-center text-sm font-semibold">
                    Create account
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
