# Data Model & Migrations

Authoritative schema lives in `src/lib/db/schema.ts` (PostgreSQL via Drizzle ORM).

## Entities, Columns & Relations

| Table | PK & Key Columns | Relations & Uniques | Purpose |
| --- | --- | --- | --- |
| `User` | `id`, `name`, `email`, `password` (nullable), `role` (`'customer'`), `provider` (`'email'`), `googleId`, `photoUrl`, `mobile`, `dateOfBirth`, `accountStatus` (`'active'`), `deactivatedAt` | Unique `email`, `googleId`; 1:N `Order`, `Review`, `Address` | Customers & admins (supports email/password + Google OAuth + soft delete/anonymization) |
| `Address` | `id`, `userId`, `label`, `fullName`, `mobile`, `addressLine1`, `addressLine2`, `city`, `state`, `pincode`, `isDefault` | N:1 `User` | Saved customer shipping addresses |
| `Product` | `id`, `name`, `sku`, `description`, `shortDescription`, `category`, `subCategory`, `brand`, `productStatus` (`'draft'`), `basePrice`, `price`, `discount`, `discountType`, `finalPrice`, `gstPercentage` (`3`), `costPrice`, `stock`, `lowStockAlert` (`5`), `stockStatus` (`'in_stock'`), `images` (`text[]`), `thumbnailImage`, `videoUrl`, `material`, `stoneType`, `color`, `earringType`, `closureType`, `weight`, `dimensionLength`, `dimensionWidth`, `finish`, `productWeight`, `shippingClass`, `packageIncludes`, `codAvailable`, `seoTitle`, `metaDescription`, `urlSlug`, `searchTags` (`text[]`), `featured`, `isNewArrival`, `careInstructions`, `returnPolicy`, `warranty`, `certification`, `reviewsEnabled` | Unique `sku`, `urlSlug`; 1:N `OrderItem`, `Review`, `ProductVariant`, `ProductImage` | Full jewelry catalog, pricing, inventory, SEO, and earring specs |
| `ProductVariant` | `id`, `productId`, `variantName`, `sku`, `color`, `size`, `price`, `stock`, `images` (`text[]`) | Unique `sku`; N:1 `Product` | Optional size/color variants (defined in schema; unused in storefront APIs) |
| `ProductImage` | `id`, `productId`, `url`, `altText`, `imageType` (`'gallery'`), `sortOrder` | N:1 `Product` | Typed product media gallery (defined in schema; storefront reads `Product.images`) |
| `Order` | `id`, `orderNumber` (`int`), `userId` (nullable), `totalPrice` (`12,2`), `status` (`'placed'`), `customerName`, `customerEmail`, `customerPhone`, `addressLine1`, `addressLine2`, `city`, `state`, `pincode`, `paymentMethod` (`'cod'`), `paymentProvider` (`'cod'`), `paymentStatus` (`'pending'`), `merchantOrderId`, `transactionId` | N:1 `User`; 1:N `OrderItem` | Guest & user orders (COD + PhonePe v2 tracking) |
| `OrderItem` | `id`, `orderId`, `productId`, `quantity`, `price` (`10,2`) | N:1 `Order`, N:1 `Product` | Line items snapshotting unit discounted price at purchase |
| `Review` | `id`, `productId`, `userId`, `rating`, `comment`, `approved` (`false`), `verifiedPurchase` (`false`) | Unique `(productId, userId)`; N:1 `Product`, `User` | Moderated customer reviews |
| `WebhookLog` | `id`, `event`, `payload` (JSON text), `merchantOrderId`, `status` (`'pending'`), `attempts` (`0`), `lastError`, `processedAt` | None declared | PhonePe inbound webhook audit trail & error tracking |

**Referential Integrity Note**: `src/lib/db/schema.ts` declares Drizzle `relations()` for ORM joins, but columns do **not** define SQL `FOREIGN KEY` constraints (`REFERENCES ...`). Integrity and cascading cleanup (e.g., `forceDelete` in `admin-products.service.ts` or `/api/user/delete`) are enforced in application code.

## Indexes: Schema vs Live Database
- **Present in Live DB (`pg_indexes`)**: Single-column and unique indexes across all 9 tables (`User_email_idx`, `User_googleId_idx`, `User_provider_idx`, `User_accountStatus_idx`, `Address_*`, `Product_{category,featured,price,sku,productStatus,stockStatus}_idx`, `Order_{userId,status,createdAt,paymentStatus,orderNumber}_idx`, `OrderItem_*`, `Review_{productId,userId,approved}_idx` + unique pair, `ProductVariant_*`, `ProductImage_*`, `WebhookLog_*`).
- **Missing in Live DB (`0003_thankful_cammi.sql` & `0004_slow_chronomancer.sql` vs `pg_indexes`)**:
  - `Order_status_createdAt_idx`, `Order_paymentProvider_idx`, `Order_merchantOrderId_idx`, `Order_transactionId_idx`
  - `Product_category_featured_idx`, `Product_stock_idx`, `Product_createdAt_idx`, `Product_productStatus_createdAt_idx`
  - `Review_createdAt_idx`, `Review_approved_createdAt_idx`

## Migrations & Verified Drift
- **Drizzle Journal (`src/lib/db/migrations/meta/_journal.json`)**: Tracks `0000_typical_charles_xavier` through `0004_slow_chronomancer`. `0005_remove_razorpay_columns.sql` exists on disk (drops `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature` from `"Order"`) but is **not** in `_journal.json`.
- **Legacy SQL Scripts (`scripts/`)**: `add-google-auth-columns.sql`, `add-order-number.sql`, `add-phonepe-columns.sql`, `create-webhook-log-table.sql`, `add-indexes.sql` predate/overlap Drizzle migrations.
- **Verified Live Supabase State**: `drizzle.__drizzle_migrations` records only `baseline_0004_slow_chronomancer`; `"Order"` still retains the 3 `razorpay*` columns (`0005` unapplied); all 9 `public` tables have `rowsecurity = false`.
