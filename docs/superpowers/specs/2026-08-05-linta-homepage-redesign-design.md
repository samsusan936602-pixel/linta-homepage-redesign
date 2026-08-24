# LINTA Homepage Redesign Design

## Approved visual direction

The selected direction is **The Care Ritual**: a deep-teal editorial hero, one amber conversion action, restrained product presentation, tactile real-product imagery, and a quiet off-white catalogue rhythm.

## Goals and constraints

- Present LINTA as a considered laundry and garment-care destination without inventing ratings, certifications, testimonials, or founder history.
- Use only the existing Shopify CDN images attached to their matching products.
- Preserve the five existing categories, the $35 free-shipping threshold, 7-day return policy, and secure-checkout message.
- Maintain working links to shop and category filters, ProductCard quick-add behavior, and responsive layouts.
- Replace hand-drawn payment marks with maintained brand icons in one shared component used by footer and checkout.

## Page structure

1. **Care Ritual hero**: a dark, two-column opening. Copy and a single `Shop all tools` action occupy the left; a selected real hero product image appears on the right. On small screens this becomes a stacked composition.
2. **Service strip**: three concise, factual promises — shipping on orders of $35+, 7-day returns, and secure checkout.
3. **Five-category rail**: all categories remain visible in a horizontal-to-grid collection. Each tile uses the first real image for a product in that category and links to its existing shop filter.
4. **Featured tools**: four real, matching product cards in a compact catalogue row, retaining existing quick-add behavior.
5. **Care story**: an editorial split section using real product imagery and a non-fictional message about choosing useful tools; it links to the existing about page.
6. **Newsletter**: retain the existing client-only form shell with refined spacing and hierarchy.

## Visual system

- Keep existing colours and fonts: off-white `#F4F1EC`, deep teal `#0D3B3B`, amber `#FFB627`, Familjen Grotesk display, and Manrope body.
- Eliminate the floating, pill-shaped homepage navigation treatment in favour of the existing global header while letting the hero begin immediately beneath it.
- Use hairline rules, square-to-subtle rounding, ample whitespace, and no glassmorphism or decorative gradients.
- Product photography must use `object-cover` only in measured fixed-aspect containers, with responsive containment where cropping would hide the product.

## Payment mark repair

- Add the maintained `react-icons` package and import its Font Awesome brand marks.
- Render Visa, Mastercard, American Express, Discover, PayPal, and Apple Pay through one accessible `PaymentIcons` component with equal-size white tiles, semantic labels, and responsive wrapping.
- Footer and checkout continue to consume this one component, so the repair is applied consistently.

## Validation

- Run ESLint, the existing quality audit, and a production build.
- Open the rebuilt homepage at desktop and mobile widths, verify hero/shop/category links, quick-add feedback, category count, and payment mark visibility.
- Confirm the codebase contains no homepage `30-day` wording and no newly invented reviews or ratings.
