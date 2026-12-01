# Accessories Store

A beginner-friendly full-stack accessories store built with Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma, Zod, bcrypt, and iron-session. Next.js Route Handlers implement the backend; there is no separate Express server.

## 1. Prerequisites

- Node.js 20.19+ (or a current supported LTS release) and npm.
- PostgreSQL 14 or newer, running locally or through a database provider.
- Git (optional).

## 2. Install

```bash
npm install
```

## 3. Create and configure PostgreSQL

Create a database named `accessories_hub` with your PostgreSQL tools. For example, from `psql` as a database administrator:

```sql
CREATE DATABASE accessories_hub;
```

Copy `.env.example` to `.env` and update `DATABASE_URL` with your PostgreSQL username, password, host, port, and database:

```env
DATABASE_URL="postgresql://postgres:your-password@localhost:5432/accessories_hub?schema=public"
SESSION_SECRET="generate-a-random-value-at-least-32-characters-long"
SEED_ADMIN_EMAIL="admin@example.com"
SEED_ADMIN_PASSWORD="a-long-local-development-password"
UPLOAD_DIR="public/uploads"
```

Keep `.env` private and never commit real passwords. Generate a session secret with a password manager or a cryptographically secure random generator. Use unique strong credentials for a deployed application.

## 4. Generate Prisma Client and run migrations

Generate Prisma Client, then create and apply the initial development migration:

```bash
npm run db:generate
npm run db:migrate -- --name init
```

Prisma reads `DATABASE_URL` from `.env`. For a later schema change, run `npm run db:migrate -- --name describe_change`. Prisma records applied migrations in the database; commit generated migration files so other developers can reproduce the schema.

## 5. Seed the database

Set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `.env`. The seed command requires an admin password of at least 12 characters; it does not contain a default production password.

```bash
npm run db:seed
```

The seed creates eight product categories, sixteen sample products with stock and local placeholder image paths, and an administrator account. It is safe to run repeatedly.

## 6. Run the website

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The home page and product listings query PostgreSQL directly, so the database should be reachable before starting the application.

## 7. Sign in as an administrator

Use the email and password configured in `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`. After signing in, visit **Profile → Open dashboard**, or open `/admin`.

The session is stored in a signed, HTTP-only, same-site cookie. Roles are loaded from PostgreSQL; only an `ADMIN` can use product creation/edit/deletion, image upload, category creation, order status updates, or admin pages. Customer order queries are constrained to the signed-in customer.

## 8. Add products and images

Open **Admin → Add product**. Fill in the name, description, price, optional discount price, inventory, and category. Select a JPG, PNG, or WebP image up to 5 MB. The image is written to `public/uploads/`, and only its public path is stored in PostgreSQL.

The local filesystem upload is intended for development. On serverless hosting, use a persistent volume or object storage and replace the upload handler with a provider suitable for that deployment.

## 9. Shopping cart

Customer carts and their line items live in PostgreSQL. Sign in or create an account before adding products. Adding or increasing a quantity checks available stock on the server. Cart actions are available from product cards, product pages, and the bag page.

## 10. Checkout and orders

Prices are displayed in Indian rupees (INR). Checkout accepts a name, phone, email, street address, city, and optional postal code. Payment is Cash on Delivery only. Orders below ₹2,999 have a ₹199 shipping charge; orders of ₹2,999 or more ship free.

The checkout route rechecks the cart and stock inside a Prisma transaction, creates the order and item snapshots, decrements inventory conditionally, then clears the cart. If any step fails, the transaction rolls back. Customers can review their own orders and status under **My orders**. Administrators can view all orders and update their status.

## 11. Test the complete application manually

1. Register a customer account and sign in.
2. Browse `/shop`, search for a product, and filter by category.
3. Add a product to the bag; test quantity changes and removal.
4. Submit a COD checkout and confirm the order appears under `/orders`.
5. Sign in with the seeded administrator account and open `/admin`.
6. Create a category and product, upload an image, edit the product, and confirm delete prompts.
7. Change an order status in `/admin/orders`; verify the customer sees the new status.
8. Try opening `/admin` as a customer and another customer's order URL to verify access restrictions.

## Project map

- `src/app/`: customer pages, admin pages, and API Route Handlers.
- `src/components/`: reusable UI and interactive forms.
- `src/lib/auth.ts`: signed sessions and role checks.
- `src/lib/validation.ts`: shared Zod schemas for request data.
- `src/lib/prisma.ts`: reusable Prisma Client.
- `prisma/schema.prisma`: PostgreSQL data model and relationships.
- `prisma/seed.ts`: repeatable sample catalog and admin seed.
- `public/uploads/`: local development product uploads.

Sample catalog product photos are served from Unsplash's `images.unsplash.com` CDN. The Next.js image allowlist is limited to that host.

## Notes

- Prices and order totals use PostgreSQL `Decimal`, not floating-point columns.
- API responses use `{ "success": true, "data": ... }` or `{ "success": false, "error": "..." }`.
- Do not deploy the example environment values. Configure secrets and persistent upload storage for production.
