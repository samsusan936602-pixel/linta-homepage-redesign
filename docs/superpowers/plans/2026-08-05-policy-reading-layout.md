# Policy Reading Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Center and refine every LINTA policy page for comfortable desktop and mobile reading.

**Architecture:** Add a `policy-page` class to the nine existing policy page roots and layer page-specific typography in `app/globals.css`, preserving the existing `prose-legal` rules for non-policy content.

**Tech Stack:** Next.js, React, Tailwind CSS 4, global CSS.

---

### Task 1: Scope the shared policy layout

**Files:**
- Modify: `app/policies/{shipping,returns,refund,privacy,terms,warranty,cookie,prop65,accessibility}/page.tsx`

- [ ] Add `policy-page` next to `prose-legal` on each page's root element.
- [ ] Verify that legal body content is untouched.

### Task 2: Define the reading-page system

**Files:**
- Modify: `app/globals.css`

- [ ] Add centered responsive width, policy header hierarchy, readable link treatment, and list rhythm under `.policy-page`.
- [ ] Preserve `.prose-legal` behavior used by the About page.

### Task 3: Verify visual and policy regressions

**Files:**
- Test: `/policies/privacy`, `/policies/returns`, `/policies/accessibility`

- [ ] Build the production site with `npm run build`.
- [ ] Run `node scripts/audit.mjs`; expect zero issues and no 30-day references.
- [ ] Inspect desktop and mobile policy screenshots for centered content, readable measure, and no clipping.
