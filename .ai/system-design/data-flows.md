# Key Runtime Data Flows

## 1. Google OAuth Sign-In & Account Linking (`src/app/api/auth/google/route.ts`)

```mermaid
sequenceDiagram
  actor User
  participant Browser as Browser + Firebase JS SDK
  participant API as POST /api/auth/google
  participant Admin as Firebase Admin SDK
  participant DB as Supabase PostgreSQL

  User->>Browser: Click GoogleSignInButton
  Browser->>Browser: signInWithPopup -> Firebase idToken
  Browser->>API: POST { idToken } (rate limit 5/15m)
  API->>Admin: verifyIdToken(idToken)
  Admin-->>API: uid, email, name, picture
  API->>DB: Lookup User by googleId OR email
  alt Account deleted
    API-->>Browser: 403 Forbidden
  else Existing email or Google user (reactivates if deactivated)
    API->>DB: Link googleId/provider='google' or update profile
  else New user
    API->>DB: Insert User (role='customer', password=null)
  end
  API-->>Browser: 200 { user } + Set-Cookie auth_token (HttpOnly, 7d)
```

## 2. Cash on Delivery (COD) Checkout (`src/app/checkout/page.tsx`, `src/app/api/orders/route.ts`)

```mermaid
sequenceDiagram
  actor Customer
  participant Checkout as CheckoutPage
  participant CartVal as POST /api/cart/validate
  participant OrdersAPI as POST /api/orders
  participant DB as Supabase PostgreSQL
  participant Resend as Resend Email

  Customer->>Checkout: Select COD & submit shipping form
  Checkout->>CartVal: { productIds }
  CartVal-->>Checkout: { valid: true }
  Checkout->>OrdersAPI: POST order payload (items, address, shipping, gst)
  OrdersAPI->>DB: db.transaction + pool.query FOR UPDATE & decrement stock (see reliability.md)
  OrdersAPI->>DB: Compute item subtotal (ignores UI shipping/GST), MAX(orderNumber)+1, insert Order + OrderItems
  OrdersAPI-->>Resend: Async sendOrderConfirmationEmail (non-blocking catch)
  OrdersAPI-->>Checkout: 200 Order JSON
  Checkout->>Checkout: Save address -> remove selected items -> push /order-success?orderId=...
```

## 3. PhonePe Online Payment (`create` -> `webhook` & `status` Polling Convergence)

```mermaid
sequenceDiagram
  actor Customer
  participant UI as Checkout & /order-success
  participant Create as POST /api/payment/phonepe/create
  participant PhonePe as PhonePe v2 API
  participant Webhook as POST /api/payment/phonepe/webhook
  participant Status as GET /api/payment/phonepe/status
  participant DB as Supabase PostgreSQL
  participant Email as Resend Email

  UI->>Create: POST order payload (min ₹1 check)
  Create->>DB: Verify stock (no deduct), insert Order (status='pending_payment', paymentStatus='pending')
  Create->>PhonePe: OAuth token + POST /checkout/v2/pay (expireAfter=1200s)
  PhonePe-->>Create: redirectUrl + orderId
  Create->>DB: Save transactionId -> return paymentUrl
  UI->>PhonePe: Redirect browser to paymentUrl
  Customer->>PhonePe: Complete / cancel payment
  par Inbound Webhook (note: blocked in prod if middleware.ts lacks exemption)
    PhonePe->>Webhook: POST event (Authorization: SHA256(user:pass))
    Webhook->>DB: Insert WebhookLog -> atomic WHERE paymentStatus='pending' -> 'completed' + deduct stock
    Webhook-->>Email: Async sendOrderConfirmationEmail
  and Redirect & Client Polling
    PhonePe-->>UI: Redirect /order-success?orderId=...
    UI->>Status: Poll GET every 3s (max 10 attempts = 30s)
    Status->>PhonePe: GET /checkout/v2/order/{merchantOrderId}/status if still pending
    Status->>DB: Atomic WHERE paymentStatus='pending' -> 'completed' + deduct stock (or 'failed'/'cancelled')
    Status-->>Email: Async sendOrderConfirmationEmail (only if this call flipped pending->completed)
  end
  UI->>UI: On completed -> remove purchased items from cartStore -> deselectAllItems
```

## 4. Admin Media Upload & Product Creation (`AdminProductsClient.tsx`, `/api/admin/{upload,products}`)

```mermaid
sequenceDiagram
  actor Admin
  participant UI as AdminProductsClient + ProductFormModal
  participant Upload as POST /api/admin/upload
  participant Cloud as Cloudinary CDN
  participant ProdAPI as POST /api/admin/products
  participant DB as Supabase PostgreSQL

  Admin->>UI: Pick <= 10 images (<= 5MB each) + fill product form
  UI->>Upload: FormData (authMiddleware checks admin cookie + 60/1m rate limit)
  Upload->>Cloud: Convert & upload WebP (max 1800x1800, quality auto:good)
  Cloud-->>Upload: Secure CDN URLs
  Upload-->>UI: 200 { urls }
  UI->>ProdAPI: POST product fields + urls
  ProdAPI->>DB: Sanitize -> compute finalPrice -> insert Product -> return AdminProductDetailDto
  UI->>UI: SWR mutate() refreshes active paginated list
```
