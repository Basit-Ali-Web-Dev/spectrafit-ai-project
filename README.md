# SpectraFit AI

AI-powered virtual eyewear try-on platform with a full COD (cash-on-delivery)
checkout, order management, and admin panel.

## Setup

```bash
npm install
npm run db:migrate    # creates prisma/dev.db
npm run db:seed       # seeds the default admin user
npm run dev           # http://localhost:3000
```

`.env.local` (already gitignored) must contain:

```
OPENROUTER_API_KEY=         # optional; enables the AI chatbot
AUTH_SECRET=<random base64> # required; sign JWT sessions
AUTH_TRUST_HOST=true
DATABASE_URL="file:./dev.db"
```

Generate `AUTH_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Demo walkthrough

### 1. Try on glasses
- Open `/virtual-try-on`. Grant camera permission. Pick a frame.

### 2. Buy a frame as a guest
- Add items to cart from the homepage or any product page.
- Click the cart icon → **Checkout**.
- Fill in contact / shipping / billing (toggle "same as shipping").
- Payment is **Cash on Delivery** — no card needed.
- Lands on `/orders/ORD-XXXXXX/success`. Save the order number to look it up later.
- Public order lookup: `/orders/ORD-XXXXXX?email=<your-email>`.

### 3. Buy a frame as a logged-in user
- Register at `/register` (auto-signs-in after).
- Place an order. It appears at **My orders** (avatar dropdown → My orders).

### 4. Admin: manage orders
- Sign in as **admin@spectrafit.local / admin123**.
- Avatar dropdown → **Admin panel**, or go to `/admin`.
  - Dashboard: revenue + orders by status + recent orders.
  - Orders: filter by status, search by order number or email.
  - Order detail: change status `PENDING → CONFIRMED → SHIPPED → DELIVERED` (or `CANCELLED`).
  - Users: list of all registered users with their lifetime spend.

## Routes

| Route                                  | Who                       |
|----------------------------------------|---------------------------|
| `/`, `/virtual-try-on`, etc.           | Public                    |
| `/login`, `/register`                  | Public                    |
| `/checkout`                            | Public (guest checkout)   |
| `/orders/ORD-XXXXXX/success`           | Public                    |
| `/orders/ORD-XXXXXX?email=...`         | Guests (with email match) |
| `/account/**`                          | Logged-in users           |
| `/admin/**`                            | Admins only               |

Access gating is enforced by `proxy.js` and double-checked inside each route's
session check.

## Data model

SQLite via Prisma. Five tables:

- **User** — `id`, `name`, `email`, `passwordHash`, `role` (`USER` | `ADMIN`)
- **Address** — saved addresses (not used in checkout yet; reserved for Phase 6)
- **Order** — `orderNumber` (ORD-000001), `status`, `paymentMethod=COD`,
  `guestEmail`, `guestPhone`, JSON snapshots of shipping + billing addresses,
  totals, `userId` (nullable — guests have no user)
- **OrderItem** — denormalized product snapshot (name, image, price at purchase
  time) so editing the catalog doesn't rewrite order history
- **OrderCounter** — single-row monotonic counter that drives ORD-XXXXXX numbering
  (atomic increment inside the create-order transaction)

## Commands

```bash
npm run dev          # dev server
npm run build        # production build
npm run lint         # ESLint
npm run db:migrate   # apply schema changes
npm run db:seed      # reseed admin user
npm run db:studio    # open Prisma Studio (DB browser)
```

## Architecture (try-on)

Unchanged from the original project:

- **MediaPipe FaceMesh** (468 landmarks) loaded via runtime `<script>` tags;
  model files live in `public/mediapipe/`.
- **`hooks/useFaceTransform.js`** smooths landmarks into a head quaternion.
- **`components/VirtualTryOn3D.js`** + **Three.js** render glasses on a plane
  that tracks head rotation.
- **`hooks/useBackgroundRemoval.js`** strips backgrounds from uploaded glasses
  via MediaPipe Selfie Segmentation.

See `CLAUDE.md` for deeper notes on the try-on pipeline.
