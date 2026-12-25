# Supabase Database Setup Guide

Clerk remains the authentication and user credentialing provider. All application database records live in **Supabase PostgreSQL** — Sanity has been completely removed.

## Tables in Supabase
- **Product Catalogue**: `products`, `product_reviews`, `collections`, `collection_products`
- **Order History**: `orders`, `order_items`
- **User App Data (keyed by Clerk `clerk_id`)**: `users`, `user_addresses`, `user_wishlist`, and `users.saved_cart`
- **Storefront Settings & Legal**: `brand_settings`, `policies`

## 1. Environment Variables
Ensure these variables are set in `.env.local` (and your deployment environment):

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-publishable-or-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-supabase-secret-or-service-role-key>
```

## 2. Create / Update the Database Schema
Run [`supabase/schema.sql`](./supabase/schema.sql) in the **Supabase SQL Editor**. It is idempotent (`create table if not exists`, `drop policy if exists`, and role `grant` statements).
