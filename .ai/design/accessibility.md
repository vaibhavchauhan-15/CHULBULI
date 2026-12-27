# Accessibility Standards (WCAG 2.2 AA)

Audited against actual theme colors in `tailwind.config.ts`, `src/app/globals.css`, and components in `src/`.

## Color Contrast (`>= 4.5:1` Normal Text, `>= 3.0:1` Large Text & UI Components)

| Pair | Hex Ratio | WCAG AA Verdict & Rule |
| --- | --- | --- |
| `warmbrown` (`#5A3E2B`) on `pearl` (`#F7F6F3`) | **9.00:1** | **Pass (AAA)** — default body & heading pair. |
| `warmbrown` (`#5A3E2B`) on `champagne` (`#F2E6D8`) | **7.91:1** | **Pass (AAA)** — safe for body text, inputs, nav links. |
| `warmbrown` (`#5A3E2B`) on `sand` (`#E8D5C2`) | **6.82:1** | **Pass (AA)** — safe for body text & cards. |
| `warmbrown` (`#5A3E2B`) on `softgold` (`#E6C9A8`) | **6.15:1** | **Pass (AA)** — `.btn-primary:hover` uses this compliant pair. |
| `taupe` (`#8B6F5A`) on `#FFFFFF` | **4.65:1** | **Pass (AA)** — safe on pure white cards only. |
| `warmbrown` (`#5A3E2B`) on `rosegold` (`#C89A7A`) | **3.87:1** | **Large Text / UI Only (`>= 3:1`)** — fails normal `4.5:1` body text. |
| `taupe` (`#8B6F5A`) on `pearl` (`#F7F6F3`) / `champagne` (`#F2E6D8`) | **4.30:1 / 3.78:1** | **FAIL normal text** — restrict `taupe` on tinted backgrounds to `>= 18.66px` bold / `24px` regular, or use `warmbrown/80`. |
| `#FFFFFF` on `gold-dark` (`#B8916B`) / `gold-darker` (`#A67B5B`) | **2.88:1 / 3.75:1** | **FAIL normal text** — `gold-darker` passes large text (`>= 3:1`) only. |
| `#FFFFFF` / `pearl` (`#F7F6F3`) on `rosegold` (`#C89A7A`) | **2.51:1 / 2.32:1** | **FAIL AA** — impacts `.btn-primary`, discount badges, admin active pills, and `rosegold` gradients with white text. |
| `rosegold` (`#C89A7A`) text on `#FFFFFF` / `pearl` / `champagne` | **2.51:1 / 2.32:1 / 2.04:1** | **FAIL AA** — never use `text-rosegold` for small copy/prices/buttons (`.btn-secondary`, `/products` title, `/cart` prices). |

- **Design Rule**: Use `#5A3E2B` (`warmbrown`) for button/price text on `rosegold`/`softgold`/`pearl` surfaces, or darken accent text/fills (`#8E5A3C` or darker yields `>= 4.5:1` with `#FFFFFF`) when introducing new interactive controls.

## Labels, Semantics, Keyboard Navigation & Motion
- **Form Labels**: Every `<input>`, `<select>`, and `<textarea>` must link an explicit `<label htmlFor>` (or `aria-label` for compact search inputs); never rely on `placeholder` alone.
- **Icon-Only Buttons**: Every icon button (`FiTrash2`, `FiBell`, `FiSettings`, `FiLogOut`, `FiPlus`, `FiMinus`, `FiX`) requires a clear, non-generic `aria-label`.
- **Keyboard Focus**: Never remove focus outlines without replacement (`focus:outline-none` alone in `SearchBar.tsx`, `AdminOrdersClient.tsx`, `AdminProductsClient.tsx`, `AdminUsersPage` is forbidden). Apply `.focus-luxury` (`focus-visible:ring-2 focus-visible:ring-rosegold/80 focus-visible:ring-offset-2` or high-contrast `warmbrown` ring).
- **ARIA & Screen Readers**: Decorate emoji/decorative icons with `aria-hidden="true"`, keep real descriptive `alt` text on images, use `role="alert"` / `aria-live="polite"` on dynamic validation/error banners, and expose `aria-expanded` / `aria-haspopup` on menus (`Navbar.tsx`).
- **Reduced Motion & Zoom**: `globals.css` enforces `@media (prefers-reduced-motion: reduce)` (`0.01ms` animations/transitions), and `src/app/layout.tsx` sets `maximumScale: 5, userScalable: true` (compliant; never disable pinch-to-zoom).
