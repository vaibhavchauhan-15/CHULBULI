# Screen & Component Audit

Existing screens/components violating `.ai/design/` rules, verified in `src/`.

## Critical / High
1. **Undersized & unlabeled interactive controls on Cart (`src/app/cart/page.tsx`)**
   - Quantity `-`/`+` buttons (`p-1.5 md:p-2.5` without `aria-label`), remove button (`p-1 md:p-2`), and item/select-all checkboxes (`w-4 h-4` = `16x16 px`) are well below `48x48 px` on mobile.
2. **WCAG 2.2 AA color contrast failures (`globals.css`, `ProductCard.tsx`, `AdminStatsCard.tsx`, `products/page.tsx`, `cart/page.tsx`)**
   - White/`pearl` text on `rosegold` (`#C89A7A`) yields `2.32:1`–`2.51:1` (fails `.btn-primary`, discount badges, admin active pills). `rosegold` prices/titles/secondary buttons on light backgrounds (`2.04:1`–`2.51:1`) and `taupe` text on `pearl`/`champagne` (`4.30:1` / `3.78:1`) also fail `4.5:1`.

## Medium
3. **Non-functional & undersized header controls (`src/components/AdminNavbar.tsx`)**
   - Global search `<input>`, notification bell (`FiBell`), and settings (`FiSettings`) buttons have no event handlers or `aria-label`; bell, settings, and logout buttons (`p-2`, `size={20}` ~ `36x36 px`) fail the `48x48 px` target rule.
4. **Suppressed keyboard focus indicators across inputs**
   - `SearchBar.tsx`, `AdminOrdersClient.tsx`, `AdminProductsClient.tsx`, and `AdminUsersPage` set `focus:outline-none` with only subtle border-tint shifts; `input-luxury` in `globals.css` also clears `outline: none` with a low-contrast `rgba(200,154,122,0.1)` shadow.
5. **Missing route-level `error.tsx` on storefront routes & unmounted contact form**
   - Storefront routes (`/products`, `/products/[id]`, `/cart`, `/checkout`, `/account`, `/order-success`) rely only on root `ErrorBoundary.tsx`.
   - `src/app/contact/page.tsx` renders a working-looking form whose `handleSubmit` only runs a 1.5s `setTimeout` without sending data.

## Low
6. **Semantic misuse of `.touch-target` on static `<div>` cards (`src/app/about/page.tsx`, `src/app/contact/page.tsx`)** — non-clickable info boxes apply `touch-target` and `active:scale-95`.
7. **Hover-only decorative `"Explore ->"` cue (`src/app/page.tsx`)** — hidden on mobile and touch tablets (`hidden lg:flex opacity-0 group-hover:opacity-100`); functional because the entire category card is a `<Link>`.
8. **Missing `aria-label` on quantity `-`/`+` buttons in `src/app/products/[id]/page.tsx`** and mobile `sticky` bottom bar overlaps footer space unless `pb-24` is maintained.

## Resolved (`2026-12-29` — `feat/category-card-images`)
- Replaced homepage category icons with cohesive studio photography and updated the category grid (`src/app/page.tsx`) to keep all 5 cards identically sized and centered across `<640px` (`2+2+1`), `640px–767px` (`3+2`), and `>=768px` (`5`-column row).
- Replaced the 3 homepage feature card emoji icons (`Free Shipping`, `Quality Assured`, `Easy Returns` in `src/app/page.tsx`) with cohesive `3:2` Nano Banana studio photography (`public/features/`), aligned tablet/desktop divider baselines (`justify-start`), removed `active:scale-95` from static cards, and improved card subtitle contrast to `text-warmbrown/85`.

## Resolved (`2026-12-27` — `feat/unhide-pages-and-tabs`)
- Exposed `minPrice`, `maxPrice`, and `sort` controls below `1024px` in `src/app/products/page.tsx`.
- Made image delete button always visible with `aria-label` in `src/components/ProductFormModal.tsx`.
- Fixed undefined `from-cream`/`text-darkbrown` (`src/app/admin/users/page.tsx`), `xl:mr-[30%]` (`src/app/admin/reviews/page.tsx`), `border-rose-gold` (`src/app/products/[id]/page.tsx`), and `.card`/`bg-gray-200` `Suspense` fallbacks (`products`, `order-success`, `payment-failed`).
