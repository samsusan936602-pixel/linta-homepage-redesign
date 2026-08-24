# LINTA Homepage Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the LINTA homepage around the selected Care Ritual visual direction and repair payment marks everywhere they appear.

**Architecture:** Keep page data in `lib/data/products.ts` and shop/cart interaction inside existing components. Replace only the homepage composition in `app/page.tsx`; retain `ProductCard` for product navigation and quick-add. Make payment marks a maintained-library implementation in the existing shared payment component so footer and checkout inherit the correction.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS 4, Framer Motion, Zustand, Lucide, react-icons.

---

### Task 1: Establish the maintained payment-mark component

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `components/payment/PaymentIcons.tsx`
- Test: `npm run lint`

- [ ] **Step 1: Add the maintained brand icon package**

Run: `npm install react-icons`

Expected: `package.json` contains a direct `react-icons` dependency and the lockfile is updated.

- [ ] **Step 2: Replace handcrafted SVG logos with Font Awesome brand components**

Replace the six custom SVG functions with `FaCcVisa`, `FaCcMastercard`, `FaCcAmex`, `FaCcDiscover`, `FaPaypal`, and `FaApplePay` imported from `react-icons/fa`. Map each component to the exact accessible payment method name and render each inside the same 52 by 34 pixel tile with a 1 pixel neutral border.

- [ ] **Step 3: Verify the static type and lint contract**

Run: `npm run lint`

Expected: exit code 0 with no new lint errors.

### Task 2: Recompose the homepage as The Care Ritual

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `npm run build`

- [ ] **Step 1: Write the exact homepage section data in `app/page.tsx`**

Create `heroProduct` from the first available product and `featuredProducts` from four existing products. Define three factual reassurance items: `Shipping on orders $35+`, `7-day returns`, and `Secure checkout`. Define guide tiles only with existing product images; do not add fabricated editorial claims.

- [ ] **Step 2: Replace the collage hero with the dark two-column Care Ritual composition**

Implement a `section` using `bg-[var(--bg-dark)]`, a left content column that contains `The Care Ritual`, the approved concise care message, and a `Link href="/shop"`, plus a right image using `heroProduct.images[0]` and `alt={heroProduct.title}`. At `lg` width it uses two columns; below `lg` it stacks.

- [ ] **Step 3: Implement the service strip and five-category rail**

Render the three factual reassurance items in equal columns below the hero. Render every `productCategories` entry as a link to `/shop?cat=${cat.slug}` with its matched `allProducts.find` image. Keep category text sourced from current category names and descriptions.

- [ ] **Step 4: Implement featured tools, story, and newsletter with existing behaviour**

Render four selected real `ProductCard` items in a responsive grid. Add an editorial two-column care section using existing Shopify product imagery and a link to `/about`. Keep the newsletter form client-only and prevent default submission exactly as before.

- [ ] **Step 5: Add narrowly-scoped visual helpers**

Add reusable CSS classes for the homepage hairline divider, dark hero image frame, category tile crop, and quiet link underline. Use the established custom properties; do not introduce a new palette, gradient, or global behaviour change.

- [ ] **Step 6: Verify the compile contract**

Run: `npm run build`

Expected: exit code 0 and generated static routes without TypeScript errors.

### Task 3: Perform functional and policy validation

**Files:**
- Test: `scripts/audit.mjs`
- Test: `app/page.tsx`
- Test: `components/payment/PaymentIcons.tsx`

- [ ] **Step 1: Run the existing policy audit**

Run: `node scripts/audit.mjs`

Expected: no contradictory `30-day` references, no retired categories, and no demo/development/preview wording.

- [ ] **Step 2: Validate the rendered conversion path**

Open `/` at desktop and mobile widths; follow the hero shop action, one category link, one product card, and quick-add. Confirm the cart item count and toast state update.

- [ ] **Step 3: Validate both payment-mark placements**

Open `/checkout` with an item in the cart and scroll the footer on any page. Confirm all six payment methods have visible labels/marks, fit their tiles, and do not overflow at mobile width.

