"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("anhzorvena-cookie-consent");
    if (!consent) setShow(true);
  }, []);

  const handleAccept = () => {
    localStorage.setItem("anhzorvena-cookie-consent", "accepted");
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed bottom-4 left-4 right-4 z-[80] mx-auto max-w-2xl"
        >
          <div className="glass-panel rounded-2xl p-5 shadow-xl border border-[var(--border)]">
            <p className="text-sm text-[var(--text)] mb-3">
              We use browser storage to save your cart and local profile on this device. No tracking or analytics cookies are used at this time. See our{" "}
              <Link href="/policies/cookie" className="link-underline font-medium" style={{ color: "var(--accent)" }}>
                Cookie Policy
              </Link>.
            </p>
            <button
              onClick={handleAccept}
              className="btn-brand px-6 py-2.5 rounded-full text-sm font-semibold"
            >
              Got it
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
