# SaaS Transformation Architecture

**Goal:** Move from Client-Side Tool to Multi-Tenant SaaS.

---

## 1. Architecture Shift

- **Frontend:** Migrate React App to Next.js.
- **Database:** Replace LocalStorage with Supabase (PostgreSQL).
- **Auth:** Implement Clerk or Supabase Auth.

---

## 2. Database Schema

```sql
table workspaces {
  id uuid primary key,
  user_id uuid references auth.users,
  prompts jsonb,
  telegram_config jsonb
}

table items {
  id uuid primary key,
  workspace_id uuid references workspaces,
  raw_data jsonb,
  enriched_content text
}
```

---

## 3. Commercial Logic

### Credit System
- Create `user_credits` table.
- **1 Scan = 5 Credits. 1 Enrich = 2 Credits.**
- Check balance before API calls.

### Stripe Integration
- Webhook listener to top up credits on payment.

### Master Telegram Bot
- Replace user-defined tokens with one central `@CuratorBot_AI`.
- User authenticates via `/connect` command in Telegram.

---

## 4. Backend Scraping

- Move Google Search calls from Client (Browser) to **Server Actions** (Next.js API Routes) to hide the Master API Key.
