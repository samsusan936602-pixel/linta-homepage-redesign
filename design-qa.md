# LINTA Homepage Redesign — Design QA

**Source visual truth:** `C:\Users\app\.codex\generated_images\019fd09c-133d-7ba0-8b0d-2ec5f590d023\exec-686fc507-b49f-4971-877f-526b8ac98c4f.png` (selected Care Ritual concept)

**Rendered evidence:**

- Desktop homepage: `C:\Users\app\.codex\visualizations\2026\08\05\019fd09c-133d-7ba0-8b0d-2ec5f590d023\linta-qa\homepage-desktop.png`, 1440 × 1024 CSS px, density 1.
- Mobile homepage: `C:\Users\app\.codex\visualizations\2026\08\05\019fd09c-133d-7ba0-8b0d-2ec5f590d023\linta-qa\homepage-mobile.png`, 390 × 844 CSS px, density 1.
- Footer payment marks: `C:\Users\app\.codex\visualizations\2026\08\05\019fd09c-133d-7ba0-8b0d-2ec5f590d023\linta-qa\footer-payment-icons.png`, 1440 × 1024 CSS px, density 1.
- Checkout payment marks: `C:\Users\app\.codex\visualizations\2026\08\05\019fd09c-133d-7ba0-8b0d-2ec5f590d023\linta-qa\checkout-payment-icons.png`, 1440 × 1024 CSS px, density 1.

**State:** Default homepage, cookie banner dismissed for desktop evidence; mobile evidence includes the existing necessary-cookie prompt. Checkout evidence contains one product added through the homepage quick-add control.

## Comparison history

- **P1 — header composition:** The first implementation retained the older floating white pill navigation, which disrupted the selected dark Care Ritual opening. The shared header was changed to a full-width dark, hairline-divided navigation only on the homepage. The later desktop capture shows the corrected opening.

## Fidelity review

- **Fonts and typography:** Existing Familjen Grotesk and Manrope remain the source-of-truth brand fonts. The homepage uses a large, high-contrast display headline, compact uppercase utility labels, and a restrained body scale. The selected concept’s serif display is intentionally not introduced because the established project design system specifies Familjen Grotesk.
- **Spacing and layout rhythm:** The hero is a two-column dark composition on desktop and deliberate text-then-image stack on mobile. Service strip, category rail, product row, editorial split, newsletter, and footer alternate density without nested card stacks.
- **Colours and tokens:** Existing deep teal, mist-white, amber, and hairline-border tokens match the selected direction. No new gradients or glass panels were introduced.
- **Image quality and asset fidelity:** The hero uses `public/images/linta-care-ritual-hero.png`, a generated campaign image explicitly authorized by the user. Every shoppable/category image remains an existing, matching Shopify CDN product image. The concept’s fictitious product renders were not used.
- **Copy and content:** Visible promises are limited to shipping on $35+, 7-day returns, and secure checkout. No reviews, ratings, testimonials, certificates, founder claims, or unsupported product claims were added.
- **Payment marks:** The reused component now renders six maintained Font Awesome brand icons — Visa, Mastercard, American Express, Discover, PayPal, and Apple Pay — in equal accessible tiles in both footer and checkout.

## Intentional deviations

- The category rail has five items, reflecting the actual live catalogue rather than the six hypothetical categories shown in the concept.
- Header and navigation labels reflect the project’s actual routes.
- The hero uses user-authorized campaign photography rather than an invented hero product, while actual sale items remain represented only by their real images.

## Interaction evidence

- Hero CTA links to `/shop`.
- Category tiles link to the matching `/shop?cat=` filter.
- Quick-add created a cart item, updated the cart to `Your Cart (1)`, and displayed the existing added-to-cart toast.
- Checkout loaded with the cart item and showed all six accepted-payment marks.
- Browser console reported 0 errors and 0 warnings in homepage, footer, and checkout checks.

**final result: passed**
