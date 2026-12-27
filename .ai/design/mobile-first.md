# Mobile-First Design Rules

Chulbuli Jewels targets mobile shoppers first (`README.md`, PRD). Every new page or component must start from `320px` and progressively enhance upward.

## Mandatory Rules
1. **Smallest Viewport First (`320px` Base)**:
   - Default to single-column stacking (`grid-cols-1`) for forms, checkout, and account tabs, or compact 2-column grids (`grid-cols-2 gap-3`) for product cards (`src/app/page.tsx`, `src/app/products/page.tsx`).
   - Start with `px-4` padding, `14px` body copy, and compact headings (`h1` `2rem`) before applying `sm:` / `md:` / `lg:` overrides.
   - Use `.btn-mobile-full` (`w-full` on mobile -> `width: auto` at `md`) for primary CTAs so buttons are easy to tap one-handed.
2. **Minimum Touch Target Size `>= 48x48 px`**:
   - **Rule**: Every interactive control (buttons, links, icon buttons, quantity `-`/`+` steppers, checkboxes, pagination buttons, close icons) must have at least a **`48x48 px`** interactive area (use `.touch-target-large` or `min-h-12 min-w-12` + adequate padding).
   - Note: `globals.css` `.touch-target` is `44x44 px` — prefer `.touch-target-large` (`48x48 px`) on new controls, and **never** apply `.touch-target` to static non-clickable `<div>` cards.
   - Form controls (`.input-luxury`, `.btn-primary`, `.btn-secondary`, `.btn-luxury`) enforce `min-height: 48px`, `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, and `16px` font size (including `@supports (-webkit-touch-callout: none)` in `globals.css` to block iOS Safari auto-zoom on focus).
3. **Thumb-Zone Primary Actions & Sticky Bars**:
   - Keep primary conversion CTAs (Add to Cart on `/products/[id]`, Proceed to Checkout on `/cart`, Place Order on `/checkout`, category filter strip on `/products`) anchored to the bottom thumb zone on `< 768px` / `< 1024px` using `.sticky-bottom-mobile` or fixed bottom bars with `.safe-area-bottom` (`env(safe-area-inset-bottom)`), paired with bottom main padding (`pb-24`) so content is never obscured.
4. **Zero Hover-Only Actions**:
   - Never gate interactive controls (delete, edit, remove image, quantity actions) behind `opacity-0 group-hover:opacity-100` or `:hover`. Hover transitions (`md:hover:*`, card elevation) may only be decorative enhancements; every action must be visible and operable on touch screens.
5. **Safe Areas & Scroll Ergonomics**:
   - Apply `.safe-area-bottom` on fixed footers/bottom bars and `.safe-area-top` where fixed headers meet notched viewports; keep `scroll-padding-top: 5rem` (`globals.css`) so anchor links clear the fixed `h-16` `Navbar`.
