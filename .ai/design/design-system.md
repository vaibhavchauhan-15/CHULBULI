# Design System

Real design tokens, typography, CSS utilities, and reusable UI primitives extracted from `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, and `src/components/` (Current).

## Color Palette (`tailwind.config.ts` & `src/app/globals.css`)
- **Primary Brand Tokens**:
  - `champagne`: `#F2E6D8` (warm canvas background)
  - `sand`: `#E8D5C2` (gradient end / borders / subtle surfaces)
  - `rosegold`: `#C89A7A` (brand accent / primary button fill)
  - `softgold`: `#E6C9A8` (light gold accent / hover fill / card borders)
  - `pearl`: `#F7F6F3` (card surfaces / light text)
  - `warmbrown`: `#5A3E2B` (primary headings & body text)
  - `taupe`: `#8B6F5A` (secondary/muted text)
- **Legacy Aliases (`tailwind.config.ts`)**: `warm-beige` (`#F2E6D8`), `warm-cream`/`warm-beige-light` (`#F7F6F3`), `secondary-bg` (`#E8D5C2`), `gold-accent`/`btn-primary`/`footer-accent` (`#C89A7A`), `gold-dark`/`btn-primary-hover` (`#B8916B`), `gold-darker` (`#A67B5B`), `footer-bg` (`#5A3E2B`), `footer-bg-dark` (`#3A2D25`), `border-primary` (`#E6C9A8`), `border-light` (`#E8D5C2`).
- **Semantic Admin Badges (`globals.css`)**: `.status-badge` + `.status-success` (emerald), `.status-warning` (amber), `.status-error` (red), `.status-info` (blue).

## Typography (`src/app/layout.tsx`, `src/app/globals.css`)
- **Display / Headings (`font-playfair`, `--font-playfair`)**: `Playfair Display` (`400, 500, 600, 700`), `letter-spacing: 0.02em` (`0.05em` on desktop `h1`). Mobile -> `md:` (`768px`) scale: `h1` `2rem` -> `4.5rem`, `h2` `1.5rem` -> `3rem`, `h3` `1.25rem` -> `1.875rem`, `h4` `1.125rem`, `h5`/`h6` `1rem`.
- **Body (`font-poppins` / `font-sans`, `--font-poppins`)**: `Poppins` (`200, 300, 400, 500, 600`) with emoji fallback; `14px` (`1.6` line-height, weight `300`) base -> `16px` (`1.7` line-height) at `md:`.

## Spacing, Radii, Shadows & Icons
- **Layout Utilities (`globals.css`)**: `.section-spacing` (`py-12 md:py-20 lg:py-32`), `.mobile-padding` (`px-4 md:px-8 lg:px-12`), `.mobile-spacing-tight` (`space-y-4 md:space-y-6 lg:space-y-8`), `.mobile-spacing` (`space-y-6 md:space-y-8 lg:space-y-12`), `.mobile-gap` (`gap-4 md:gap-6 lg:gap-8`).
- **Radii**: Inputs `.input-luxury` `rounded-xl` (`0.75rem`); cards `.card-luxury` `1.5rem` (`24px`), `.admin-card` `rounded-3xl`, `ProductCard` `rounded-2xl md:rounded-[20px]`; mobile buttons `rounded-xl` -> desktop `rounded-full`.
- **Shadows (`tailwind.config.ts`, `globals.css`)**: `shadow-luxury` (`0 10px 30px rgba(200,154,122,0.15)`), `shadow-luxury-lg` (`0 20px 40px rgba(200,154,122,0.2)`), `shadow-sm` (`0 4px 12px rgba(200,154,122,0.08)`).
- **Icons**: `react-icons` (`fi`, `fa`, `fc`, `gi`, `tb`; optimized via `optimizePackageImports: ['react-icons']` in `next.config.js`).

## Reusable Components & CSS Primitives
- **Storefront & Shared**: `src/components/{Navbar,Footer,ProductCard,SearchBar,GoogleSignInButton,ErrorBoundary,AuthInitializer}.tsx`.
- **Admin**: `src/components/AdminNavbar.tsx`, `src/components/ProductFormModal.tsx`, `src/components/admin/{AdminCard,AdminStatsCard,AdminFilterChips,AdminLoadingSkeleton,AdminPageContainer,AdminPageErrorFallback,AdminOrdersClient,AdminProductsClient}.tsx`.
- **CSS Classes (`globals.css`)**: `.btn-primary`, `.btn-secondary`, `.btn-luxury`, `.btn-mobile-full`, `.input-luxury`, `.label-luxury`, `.card-luxury`, `.admin-card`, `.admin-stat-card`, `.focus-luxury`, `.touch-target` (`44px`), `.touch-target-large` (`48px`), `.sticky-bottom-mobile`, `.safe-area-bottom`, `.safe-area-top`.

## Observed Design Inconsistencies
- **Undefined Tailwind / CSS Classes**: `src/app/admin/users/page.tsx` uses non-existent `from-cream` and `text-darkbrown` classes; `Suspense` fallbacks in `products/page.tsx`, `order-success/page.tsx`, and `payment-failed/page.tsx` use undefined `.card` and generic `bg-gray-200`; `products/[id]/page.tsx` uses undefined `border-rose-gold`.
- **Token vs Raw Hex Mix**: `cart`, `checkout`, `login`, `signup`, `order-success`, `payment-failed`, and `ProductFormModal` mix theme tokens (`text-warmbrown`, `bg-rosegold`) with hardcoded `#5A3E2B`, `#C89A7A`, `#E6C9A8`, and `border-gray-200`.
- **Touch Target Mismatch**: `globals.css` defines `.touch-target` (`44px`) alongside `.touch-target-large` (`48px`), while `.btn-primary` / `.input-luxury` enforce `min-height: 48px`.
- **Unused Component**: `src/components/SearchBarEnhanced.tsx` duplicates `SearchBar.tsx` and queries an unimplemented `?search=` endpoint.
