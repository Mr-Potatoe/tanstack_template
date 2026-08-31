# TanStack + Next.js + MySQL2 Template

A modern, production-ready fullstack starter combining **Next.js 15 App Router**, **TanStack React Query v5**, and a high-performance **raw `mysql2/promise`** database setup with zero ORM overhead.

---

## Features

- ⚡ **Next.js 15 (App Router)** with TypeScript & Tailwind CSS
- 🔄 **TanStack React Query v5** for declarative server-state management, caching, and background refetching
- 🗄️ **Raw `mysql2/promise` Connection Pool** (`src/lib/db.ts`)
  - Global singleton caching (`globalThis.__mysqlPool`) to prevent connection leaks during Next.js Hot Module Replacement (HMR)
  - Type-safe helpers: `query<T>()`, `queryOne<T>()`, `execute()`, `transaction<T>()`, and `testConnection()`
  - Flexible environment variable support (`DATABASE_URL` or individual `DB_*` parameters)
  - Cloud SSL support out-of-the-box (Railway, TiDB Cloud, Aiven, AWS RDS, PlanetScale)
- 🔍 **Real-time DB Health Check** (`/api/health` + `useDbStatus` hook)
- 🛠️ **CLI Test Utility** (`npm run db:test`) for instant credential validation
- 🎨 **Shadcn UI + Radix UI Primitives** with dark/light mode support

---

## Quick Start

### 1. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your MySQL connection details:

```env
# Option 1: Connection URL (Recommended for cloud databases)
DATABASE_URL="mysql://root:password@localhost:3306/tanstack_template_db"

# Option 2: Individual variables
DB_HOST="localhost"
DB_PORT="3306"
DB_USER="root"
DB_PASSWORD="password"
DB_NAME="tanstack_template_db"

# SSL (enable for cloud databases like TiDB, Railway, Aiven)
# DB_SSL=true
```

### 2. Test Database Connection

Verify your database connectivity from the command line:

```bash
npm run db:test
```

### 3. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Usage Guide

### 1. Executing Raw SELECT Queries

```typescript
// src/app/api/users/route.ts
import { NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

interface User {
  id: number
  name: string
  email: string
  created_at: string
}

export async function GET() {
  // Query multiple rows
  const users = await query<User>(
    'SELECT id, name, email, created_at FROM users WHERE status = ? LIMIT ?',
    ['active', 20]
  )

  // Query single row
  const user = await queryOne<User>(
    'SELECT id, name, email FROM users WHERE id = ?',
    [1]
  )

  return NextResponse.json({ users, user })
}
```

### 2. Executing INSERT, UPDATE, DELETE

```typescript
import { NextResponse } from 'next/server'
import { execute } from '@/lib/db'

export async function POST(req: Request) {
  const { name, email } = await req.json()

  const result = await execute(
    'INSERT INTO users (name, email) VALUES (?, ?)',
    [name, email]
  )

  return NextResponse.json({
    message: 'User created',
    insertId: result.insertId,
    affectedRows: result.affectedRows,
  }, { status: 201 })
}
```

### 3. Atomic Transactions

```typescript
import { transaction } from '@/lib/db'
import type { ResultSetHeader } from 'mysql2/promise'

export async function createOrder(userId: number, items: Array<{ name: string; price: number }>) {
  return await transaction(async (conn) => {
    // 1. Insert order
    const [orderRes] = await conn.execute<ResultSetHeader>(
      'INSERT INTO orders (user_id, status) VALUES (?, ?)',
      [userId, 'pending']
    )
    const orderId = orderRes.insertId

    // 2. Insert line items (if any fail, all changes are automatically rolled back)
    for (const item of items) {
      await conn.execute(
        'INSERT INTO order_items (order_id, name, price) VALUES (?, ?, ?)',
        [orderId, item.name, item.price]
      )
    }

    return { orderId, totalItems: items.length }
  })
}
```

### 4. Fetching in React Components with TanStack Query

```typescript
'use client'

import { useQuery } from '@tanstack/react-query'

export function UserList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await fetch('/api/users')
      if (!res.ok) throw new Error('Network error')
      return res.json()
    },
  })

  if (isLoading) return <p>Loading users...</p>
  if (error) return <p>Error loading users</p>

  return (
    <ul>
      {data.users.map((user: any) => (
        <li key={user.id}>{user.name} ({user.email})</li>
      ))}
    </ul>
  )
}
```

---

## Cloud Deployment (Railway, TiDB, Aiven, AWS RDS)

When deploying to platforms like Vercel, Railway, or AWS:

1. Add your `DATABASE_URL` to your production environment variables.
2. If connecting to a cloud provider with SSL (such as TiDB Cloud, Aiven, or Railway), configure SSL:
   - In URL format: `mysql://user:pass@host:port/db?ssl={"rejectUnauthorized":true}`
   - Or set `DB_SSL=true` and `DB_SSL_REJECT_UNAUTHORIZED=false` (if using self-signed cloud certificates).

---

## Project Structure

```
├── scripts/
│   └── test-db.ts                # CLI database connection test runner
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── health/route.ts   # Live DB health check API route
│   │   ├── layout.tsx            # Root layout with TanStack Query Provider
│   │   └── page.tsx              # Starter dashboard with live DB status & snippets
│   ├── components/
│   │   └── database/
│   │       └── db-status-card.tsx # Live DB status monitor & code viewer
│   ├── hooks/
│   │   └── use-db-status.ts      # TanStack Query hook for DB health
│   ├── lib/
│   │   ├── db.ts                 # MySQL2 connection pool singleton & helpers
│   │   ├── query-client.ts       # TanStack Query client configuration
│   │   └── utils.ts              # Styling utilities
│   └── provider/
│       └── tanstack-provider.tsx # Client-side QueryClientProvider
├── .env.example                  # Example environment variables
└── package.json
```
