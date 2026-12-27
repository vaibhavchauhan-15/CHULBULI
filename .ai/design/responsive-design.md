# Responsive Design Rules

Web-only Next.js application using Tailwind CSS default breakpoints and `src/app/globals.css` media queries (no native mobile app exists).

## Breakpoints & Layout Behavior (Current + Target Rules)

| Tier | Tailwind Prefix / Widths | Layout, Grid & Navigation Behavior |
| --- | --- | --- |
| **Small Phone (Base)** | Default (`< 640px`, test **`320px`**, **`360px`**) | 1-col checkout/forms/footer (`grid-cols-1`); 2-col product cards (`grid-cols-2 gap-3`); `Navbar` hamburger drawer (`lg:hidden`); `AdminNavbar` horizontal scroll strip (`overflow-x-auto scrollbar-hide`); sticky bottom bars on `/products`, `/cart`, `/products/[id]`, `/checkout`; `16px` input font size; `px-4`, `14px` body (`h1` `2rem`). |
| **Large Phone / Landscape** | `sm:` (`>= 640px`) | 2-col footer (`sm:grid-cols-2`) & admin stat cards (`sm:grid-cols-2`); `ProductFormModal` switches from full-screen sheet (`h-full w-full`) to centered dialog (`sm:rounded-2xl sm:max-w-6xl sm:max-h-[92vh]`). Guard landscape phone viewports (`max-height ~360–420px`) against sticky bottom bar + fixed `h-16` header squeezing form content. |
| **Tablet (Portrait & Landscape)** | `md:` (`>= 768px`, test **`768px`**) | `globals.css` upgrades body to `16px` (`h1` `4.5rem`, `h2` `3rem`, `h3` `1.875rem`), buttons switch `rounded-xl` -> `rounded-full`, `.btn-mobile-full` becomes `width: auto`, `.sticky-bottom-mobile` becomes `static`, footer switches to `md:grid-cols-4`, and `ProductCard` switches `aspect-[3/4]` -> `aspect-[4/5]`. Note: `/products` sidebar (`hidden lg:block`) stays hidden at `768px` (must provide mobile/tablet price & sort drawer). |
| **Laptop** | `lg:` (`>= 1024px`, test **`1024px`**) | Desktop `Navbar` & `AdminNavbar` links replace mobile drawers; `/products` activates 2-col layout (`w-72` sticky sidebar + 3-col product grid); homepage featured grid switches `grid-cols-2` -> `lg:grid-cols-4`; `/cart` & `/checkout` switch to `lg:grid-cols-3` (2/3 main + 1/3 sticky summary). |
| **Wide Desktop** | `xl:` (`>= 1280px`), `2xl:` (`>= 1536px`, test **`1440px`**) | Content caps via `max-w-7xl` (storefront/cart/checkout), `max-w-[1400px]` (`AdminPageContainer maxWidth="wide"`), `max-w-[1600px]` (`/products`), or `max-w-[1800px]` (`AdminOrdersClient`, `AdminProductsClient`, `AdminUsersPage`). Avoid arbitrary right margins like `xl:mr-[30%]` (`admin/reviews/page.tsx`). |

## Mandatory Verification Matrix
- Inspect every new or modified screen in **both portrait and landscape** at **`320px`, `360px`, `768px`, `1024px`, and `1440px`**.
- **Pass Criteria**:
  1. Zero horizontal document overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
  2. Top content clears the fixed `h-16` `Navbar` (`pt-20 md:pt-24`) and bottom content clears sticky checkout/category bars (`pb-24` when active).
  3. No clipped headings, overlapping badges, or truncated primary buttons at `320px`.
