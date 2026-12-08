# E & E Kiddies Store

A responsive kids' marketplace built with Next.js 15, TypeScript, Prisma, Neon PostgreSQL, Auth.js credentials authentication and Paystack.

## Features

- Responsive storefront with search, categories, product cards, wishlist and shopping bag.
- Customer registration and secure password hashing.
- Sign-in sessions and customer order history.
- Admin-only product creation and product visibility/stock management.
- Order tracking with admin fulfilment status updates.
- Paystack NGN checkout, server-side transaction verification and signed webhook handling.
- Server-side stock checks and transactional inventory reservation.

## Local setup

1. Install Node.js 20+ and dependencies:

   ```bash
   npm install
   ```

2. Create a Neon PostgreSQL project and copy the pooled connection string into `DATABASE_URL` and the direct (non-pooler) connection string into `DIRECT_URL`. Keep both private.

3. Copy `.env.example` to `.env` and set:
   - `DATABASE_URL` (Neon pooled connection)
   - `DIRECT_URL` (Neon direct connection for Prisma migrations)
   - `NEXTAUTH_SECRET` (generate a long random secret)
   - `NEXTAUTH_URL=http://localhost:3000`
   - `PAYSTACK_SECRET_KEY` (start with a Paystack test secret key)
   
4. Create the database tables and load the starter catalogue:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

## Admin setup

Register the intended administrator as a normal customer first. Then, from the authenticated Neon SQL Editor, promote only the verified owner account with this SQL:

- Product dashboard: `/admin`
- Order fulfilment: `/admin/orders`
- Customer order history: `/account/orders`

```sql
UPDATE "User" SET "role" = 'ADMIN' WHERE "email" = 'owner@example.com';
```
Replace the email with the exact account address you control. Public registration never grants administrator privileges automatically. Never expose admin credentials or database secrets in browser code.

## Paystack setup

- Add the Paystack **secret** key to `PAYSTACK_SECRET_KEY` in the hosting provider's environment variables. Do not prefix it with `NEXT_PUBLIC_`.
- Configure the Paystack webhook URL as `https://YOUR_DOMAIN/api/payments/webhook`.
- Use Paystack test keys and test transactions first. Switch to live keys only after your Paystack business account is approved and end-to-end testing is complete.
- The server verifies the transaction reference, successful status, NGN currency and exact expected amount before marking an order paid. The webhook signature is checked with HMAC SHA-512.

## Deployment

Deploy the repository to Vercel or another Node.js host. Configure the environment variables above, then run `npm run db:migrate` against the Neon database. Run `npm run db:seed` once if you want the starter catalogue.

## Important launch checklist

- Add all production environment variables in the hosting dashboard.
- Run migrations and seed products in the production database.
- Promote the verified owner account to `ADMIN` manually in Neon; never use an unverified public email to assign admin privileges.
- Configure the Paystack webhook and test success, failure, duplicate callback and stock edge cases.
- Replace sample products/images, confirm shipping charges and delivery coverage, and publish contact/returns/privacy terms.
- Use Paystack live credentials only after test-mode verification and account approval.

This project is a marketplace implementation that still requires your live Neon and Paystack credentials, domain configuration, operational policies and end-to-end production testing before accepting real customer payments.
