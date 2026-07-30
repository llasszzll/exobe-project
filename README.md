# Exobe Project

A multi-vendor e-commerce marketplace built with Next.js (App Router), Prisma, and NextAuth.

> ⚠️ This project uses a non-standard Next.js build. Read the relevant guide in `node_modules/next/dist/docs/` before writing code.

## Getting Started

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

```
app/
  (auth)/                 Auth pages (shared layout)
  (root)/                 Public storefront (shared layout)
    order/[id]/           Dynamic order detail
    product/[slug]/       Dynamic product detail
    sell/register/        Vendor registration
  admin/                  Admin dashboard (shared layout)
  api/                    HTTP API routes
  user/                   Authenticated customer area (shared layout)
  vendor/                 Vendor dashboard (shared layout)
    products/[id]/        Dynamic product edit
    products/create/      New product
  generated/prisma/       Generated Prisma client (legacy location)
  unauthorized/           403 page
components/
  shared/                 Feature components (admin, cart, header, order, product, vendor)
  ui/                     Reusable UI primitives
db/
  generated/              Generated Prisma client
  prisma.ts               Prisma client instance
email/                    Transactional email templates
lib/
  actions/                Server actions (see Endpoints below)
  constants/              Shared constants
prisma/
  schema.prisma           Data model
  migrations/             DB migrations
scripts/                  Utility scripts
tests/                    Test suite
types/                    Shared TypeScript types
```

## Endpoints

### Page Routes (`app/`)

Route groups in `(parentheses)` do not affect the URL.

| URL | File |
| --- | --- |
| `/sign-in` | `app/(auth)/sign-in/page.tsx` |
| `/sign-up` | `app/(auth)/sign-up/page.tsx` |
| `/` | `app/(root)/page.tsx` |
| `/cart` | `app/(root)/cart/page.tsx` |
| `/categories` | `app/(root)/categories/page.tsx` |
| `/checkout` | `app/(root)/checkout/page.tsx` |
| `/order/[id]` | `app/(root)/order/[id]/page.tsx` |
| `/product/[slug]` | `app/(root)/product/[slug]/page.tsx` |
| `/search` | `app/(root)/search/page.tsx` |
| `/sell` | `app/(root)/sell/page.tsx` |
| `/sell/register` | `app/(root)/sell/register/page.tsx` |
| `/unauthorized` | `app/unauthorized/page.tsx` |

**Admin** (`/admin`)

| URL | File |
| --- | --- |
| `/admin/categories` | `app/admin/categories/page.tsx` |
| `/admin/orders` | `app/admin/orders/page.tsx` |
| `/admin/overview` | `app/admin/overview/page.tsx` |
| `/admin/products` | `app/admin/products/page.tsx` |
| `/admin/users` | `app/admin/users/page.tsx` |
| `/admin/vendors` | `app/admin/vendors/page.tsx` |

**User** (`/user`)

| URL | File |
| --- | --- |
| `/user/orders` | `app/user/orders/page.tsx` |
| `/user/payment-methods` | `app/user/payment-methods/page.tsx` |
| `/user/profile` | `app/user/profile/page.tsx` |
| `/user/reviews` | `app/user/reviews/page.tsx` |

**Vendor** (`/vendor`)

| URL | File |
| --- | --- |
| `/vendor/dashboard` | `app/vendor/dashboard/page.tsx` |
| `/vendor/orders` | `app/vendor/orders/page.tsx` |
| `/vendor/products` | `app/vendor/products/page.tsx` |
| `/vendor/products/create` | `app/vendor/products/create/page.tsx` |
| `/vendor/products/[id]` | `app/vendor/products/[id]/` |
| `/vendor/profile` | `app/vendor/profile/page.tsx` |

### API Routes (`app/api/`)

| Method | Endpoint | File | Description |
| --- | --- | --- | --- |
| `GET` / `POST` | `/api/auth/[...nextauth]` | `app/api/auth/[...nextauth]/route.ts` | NextAuth handlers (sign in, callbacks, session) |
| `POST` | `/api/auth/register` | `app/api/auth/register/route.ts` | Register a new user (`name`, `email`, `password`, `role`) |

### Server Actions (`lib/actions/`)

These are `"use server"` functions invoked directly from components — not HTTP routes, but they form the app's data layer.

**admin.actions.ts**
- `getVendors()` — list pending vendors
- `approveVendor(shopId)`
- `rejectVendor(shopId)`
- `getBusinessApplications()`
- `approveBusinessApplication(applicationId)`
- `rejectBusinessApplication(applicationId, notes?)`

**business.actions.ts**
- `submitBusinessApplication(data)`

**cart.actions.ts**
- `addItemToCart(data)`
- `getMyCart()`
- `removeItemFromCart(productId)`

**home.actions.ts**
- `getHomeProducts()`

**order.actions.ts**
- `createOrder()`
- `getOrderById(orderId)`
- `createPaypalOrder(orderId)`
- `approvePaypalOrder(...)`
- `updateOrderToPaid({...})`
- `getMyOrders({...})`
- `getOrderSummary()`
- `getAllOrders({...})`
- `deleteOrder(id)`
- `updateOrderToPaidCOD(orderId)`
- `deliverOrder(orderId)`

**product.actions.ts**
- `getLatestProducts()`
- `getProductBySlug(slug)`
- `getProductById(id)`
- `getAllProducts({...})`
- `deleteProduct(id)`
- `createProduct(data)`
- `updateProduct(data)`
- `getAllCategories()`
- `getFeaturedProducts()`

**review.actions.ts**
- `createUpdateReview(...)`
- `getReviews({ productId })`
- `getReviewByProductId({...})`

**user.actions.ts**
- `signInWithCredentials(...)`
- `signOutUser()`
- `signUpUserForm(...)`
- `getUserById(userId)`
- `updateUserAddress(data)`
- `updateUserPaymentMethod(data)`
- `updateProfile(user)`
- `getAllUsers({...})`
- `deleteUser(id)`
- `updateUser(user)`

**vendor.actions.ts**
- `getVendorShop()`
- `getVendorDashboardStats()`
- `getVendorOrders()`
- `getVendorProducts()`
- `updateVendorProfile(data)`
- `updateVendorOrderStatus(orderId, status)`
- `applyVendor(data)`
