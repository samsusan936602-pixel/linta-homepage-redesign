"use client";

import type { IconType } from "react-icons";
import {
  FaApplePay,
  FaCcAmex,
  FaCcDiscover,
  FaCcMastercard,
  FaCcVisa,
  FaPaypal,
} from "react-icons/fa";

const paymentMethods: Array<{ name: string; Icon: IconType }> = [
  { name: "Visa", Icon: FaCcVisa },
  { name: "Mastercard", Icon: FaCcMastercard },
  { name: "American Express", Icon: FaCcAmex },
  { name: "Discover", Icon: FaCcDiscover },
  { name: "PayPal", Icon: FaPaypal },
  { name: "Apple Pay", Icon: FaApplePay },
];

export default function PaymentIcons({ cardsOnly = false }: { cardsOnly?: boolean }) {
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-1.5"
      aria-label={cardsOnly ? "Card payments: Visa, Mastercard, American Express, Discover" : "Payment brands: Visa, Mastercard, American Express, Discover, PayPal, Apple Pay"}
    >
      {paymentMethods.filter(({ name }) => !cardsOnly || !["PayPal", "Apple Pay"].includes(name)).map(({ name, Icon }) => (
        <span
          key={name}
          aria-label={name}
          className="flex h-8 w-12 items-center justify-center rounded-[4px] border border-slate-200 bg-white px-1 shadow-[0_1px_1px_rgba(0,0,0,0.04)]"
          title={name}
        >
          <Icon aria-hidden="true" className="h-5 w-auto max-w-9 text-[#102E3D]" />
          <span className="sr-only">{name}</span>
        </span>
      ))}
    </div>
  );
}
