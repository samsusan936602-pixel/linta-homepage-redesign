# Header Commerce Actions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make search, account access, and the cart-to-checkout journey discoverable and usable from LINTA's desktop and mobile header.

**Architecture:** Extend the existing client-side `Header` with lightweight disclosure menus for search and account actions. Route submitted searches to `/shop?q=…`, then filter the existing in-memory product catalog in the shop page; no authentication or payment gateway is implied or added.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Tailwind CSS, Lucide icons, Zustand cart state.

---

### Task 1: Make product search queryable

**Files:**
- Modify: `app/shop/page.tsx`

- [ ] **Step 1: Add a failing browser expectation**

Open `/shop?q=swift` and expect the heading to identify the search and the product grid to contain `SWIFT Plus Fabric Shaver & Lint Brush` while excluding unrelated products.

- [ ] **Step 2: Filter the existing catalog by `q`**

Read `q` through `useSearchParams`, normalize it, and apply it to product title, description, category slug, and product type before sorting:

```ts
const searchTerm = searchParams.get("q")?.trim().toLowerCase() ?? "";
if (searchTerm) {
  result = result.filter((product) =>
    [product.title, product.description, product.categorySlug, product.tags.join(" ")]
      .some((value) => value.toLowerCase().includes(searchTerm))
  );
}
```

- [ ] **Step 3: Give search result pages an accurate heading and editable query field**

Render `Search results for “{searchTerm}”` when a query is active and add a GET form that sends `q` to `/shop`.

- [ ] **Step 4: Verify browser behavior**

Use the local browser to open `/shop?q=swift`, then `/shop?q=does-not-exist`; verify visible results and the empty state respectively.

### Task 2: Add desktop header commerce actions

**Files:**
- Modify: `components/layout/Header.tsx`

- [ ] **Step 1: Add a failing browser expectation**

Open `/`, then expect accessible `Search`, `Account`, and `Open cart` controls in the header. Search should route to `/shop?q=swift`; account should reveal Login and Register links.

- [ ] **Step 2: Implement compact search disclosure**

Use `Search`, `X`, `useRouter`, and local `searchOpen/searchQuery` state. Search submits with `router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`)` and closes after navigation.

- [ ] **Step 3: Implement account disclosure**

Use `UserRound` and `accountOpen` state to reveal accessible `Sign in` and `Create account` links to existing auth routes. Add `aria-expanded` and close the panel after link selection.

- [ ] **Step 4: Keep the existing cart contract explicit**

Retain the Zustand-driven shopping bag button and give it an explicit `title="Cart and checkout"`; checkout remains reachable only after reviewing the cart, avoiding an empty-cart checkout dead end.

- [ ] **Step 5: Verify desktop interactions**

Use the local browser to open search, submit `swift`, open account, follow each auth route, open cart, and confirm there are no console errors.

### Task 3: Mirror actions in the mobile menu

**Files:**
- Modify: `components/layout/Header.tsx`

- [ ] **Step 1: Add a failing mobile browser expectation**

At a 390px viewport, open the menu and expect a search form plus Sign in and Create account actions.

- [ ] **Step 2: Implement mobile actions**

Add the same controlled search form and auth links after the mobile navigation links; submitting search closes the drawer and routes to the shop query.

- [ ] **Step 3: Verify mobile interactions**

Use the local browser at 390px wide to open the menu, submit a query, and follow the auth links. Confirm the bag button remains visible and no horizontal overflow is introduced.

### Task 4: Build and audit

**Files:**
- Modify: `scripts/audit.mjs` only if the existing checks need a targeted regression assertion

- [ ] **Step 1: Build production output**

Run `npm run build` and expect all 95 pages to generate successfully.

- [ ] **Step 2: Run quality audit**

Run `node scripts/audit.mjs` and expect zero issues, including the 7-day return policy, no prohibited checkout wording, and 130 local product assets.

- [ ] **Step 3: Record verification evidence**

Capture desktop and mobile screenshots of the completed header actions and inspect them for control visibility, image rendering, and layout collisions.
