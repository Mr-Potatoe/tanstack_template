'use client'

import * as React from 'react'
import { useDbStatus } from '@/hooks/use-db-status'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Database,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Server,
  Code2,
  Terminal,
  Copy,
  Check,
  Zap,
} from 'lucide-react'

export function DbStatusCard() {
  const { data, isLoading, isError, isFetching, refetch } = useDbStatus()
  const [copiedTab, setCopiedTab] = React.useState<string | null>(null)

  const isHealthy = data?.status === 'healthy' && data?.database?.success

  const copyToClipboard = (text: string, tabKey: string) => {
    navigator.clipboard.writeText(text)
    setCopiedTab(tabKey)
    setTimeout(() => setCopiedTab(null), 2000)
  }

  const queryCodeSnippet = `// src/app/api/items/route.ts
import { NextResponse } from 'next/server'
import { query, execute } from '@/lib/db'

export async function GET() {
  // Parameterized query with automatic type casting
  const items = await query<{ id: number; name: string; created_at: string }>(
    'SELECT id, name, created_at FROM items ORDER BY id DESC LIMIT ?',
    [10]
  )
  return NextResponse.json({ items })
}

export async function POST(req: Request) {
  const { name } = await req.json()
  const result = await execute(
    'INSERT INTO items (name) VALUES (?)',
    [name]
  )
  return NextResponse.json({ insertId: result.insertId }, { status: 201 })
}`

  const transactionCodeSnippet = `// Transaction helper with automatic BEGIN, COMMIT & ROLLBACK
import { transaction } from '@/lib/db'
import type { ResultSetHeader } from 'mysql2/promise'

export async function createOrderWithItems(userId: number, items: Array<{ name: string; price: number }>) {
  return await transaction(async (conn) => {
    // 1. Insert parent order
    const [orderRes] = await conn.execute<ResultSetHeader>(
      'INSERT INTO orders (user_id, status) VALUES (?, ?)',
      [userId, 'pending']
    )
    const orderId = orderRes.insertId

    // 2. Insert items inside the same atomic transaction
    for (const item of items) {
      await conn.execute(
        'INSERT INTO order_items (order_id, name, price) VALUES (?, ?, ?)',
        [orderId, item.name, item.price]
      )
    }

    return { orderId, itemCount: items.length }
  })
}`

  const clientQuerySnippet = `// src/hooks/use-items.ts
'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

export function useItems() {
  return useQuery({
    queryKey: ['items'],
    queryFn: async () => {
      const res = await fetch('/api/items')
      if (!res.ok) throw new Error('Failed to fetch items')
      return res.json()
    },
  })
}`

  return (
    <div className="w-full max-w-4xl space-y-6">
      {/* Live Status Card */}
      <Card className="border-border/60 bg-card/80 backdrop-blur-sm shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-primary/10 text-primary border border-primary/20">
              <Database className="size-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                MySQL2 Database Status
                {isLoading ? (
                  <Badge variant="outline" className="animate-pulse text-xs">Checking...</Badge>
                ) : isHealthy ? (
                  <Badge variant="default" className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-xs gap-1">
                    <CheckCircle2 className="size-3" /> Connected
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="text-xs gap-1">
                    <AlertTriangle className="size-3" /> Disconnected
                  </Badge>
                )}
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-0.5">
                Real-time connection verification using <code className="font-mono bg-muted px-1 py-0.5 rounded text-[11px]">mysql2/promise</code> and TanStack Query
              </CardDescription>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-1.5 h-8 text-xs cursor-pointer"
          >
            <RefreshCw className={`size-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </CardHeader>

        <CardContent className="space-y-4 pt-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-muted/40 border border-border/50 flex flex-col">
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="size-3" /> Latency
              </span>
              <span className="text-lg font-semibold mt-1">
                {isLoading ? '...' : isHealthy ? `${data?.database?.latencyMs} ms` : 'N/A'}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-muted/40 border border-border/50 flex flex-col">
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Server className="size-3" /> Target Host / DB
              </span>
              <span className="text-sm font-semibold mt-1 truncate" title={data?.database?.database || 'None'}>
                {isLoading ? '...' : data?.database?.database ? `${data.database.host || 'localhost'} (${data.database.database})` : 'Not Configured'}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-muted/40 border border-border/50 flex flex-col">
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Terminal className="size-3" /> MySQL Version
              </span>
              <span className="text-sm font-semibold mt-1 truncate">
                {isLoading ? '...' : isHealthy ? (data?.database?.version || 'MySQL 8+') : 'Offline'}
              </span>
            </div>
          </div>

          {!isHealthy && !isLoading && (
            <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs space-y-1">
              <div className="font-medium flex items-center gap-1.5">
                <AlertTriangle className="size-4 text-amber-500 shrink-0" />
                <span>Database is not connected yet</span>
              </div>
              <p className="text-muted-foreground pl-5.5">
                {data?.database?.error || 'Make sure MySQL is running and configure your credentials in .env or .env.local (copy from .env.example).'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Snippets & Usage Guide */}
      <Card className="border-border/60 bg-card/80 backdrop-blur-sm shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Code2 className="size-4 text-primary" />
            Raw SQL Quickstart Snippets
          </CardTitle>
          <CardDescription className="text-xs">
            How to perform typed queries, atomic transactions, and consume them with TanStack Query.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="query" className="w-full">
            <TabsList className="grid grid-cols-3 w-full max-w-md mb-3">
              <TabsTrigger value="query" className="text-xs">
                Query & Execute
              </TabsTrigger>
              <TabsTrigger value="transaction" className="text-xs">
                Transactions
              </TabsTrigger>
              <TabsTrigger value="client" className="text-xs">
                TanStack Query
              </TabsTrigger>
            </TabsList>

            {/* Query Tab */}
            <TabsContent value="query" className="space-y-2">
              <div className="relative rounded-lg bg-zinc-950 p-3.5 text-zinc-100 text-xs font-mono overflow-x-auto border border-zinc-800">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 size-7 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                  onClick={() => copyToClipboard(queryCodeSnippet, 'query')}
                >
                  {copiedTab === 'query' ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                </Button>
                <pre>{queryCodeSnippet}</pre>
              </div>
            </TabsContent>

            {/* Transaction Tab */}
            <TabsContent value="transaction" className="space-y-2">
              <div className="relative rounded-lg bg-zinc-950 p-3.5 text-zinc-100 text-xs font-mono overflow-x-auto border border-zinc-800">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 size-7 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                  onClick={() => copyToClipboard(transactionCodeSnippet, 'transaction')}
                >
                  {copiedTab === 'transaction' ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                </Button>
                <pre>{transactionCodeSnippet}</pre>
              </div>
            </TabsContent>

            {/* Client Query Tab */}
            <TabsContent value="client" className="space-y-2">
              <div className="relative rounded-lg bg-zinc-950 p-3.5 text-zinc-100 text-xs font-mono overflow-x-auto border border-zinc-800">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 size-7 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                  onClick={() => copyToClipboard(clientQuerySnippet, 'client')}
                >
                  {copiedTab === 'client' ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                </Button>
                <pre>{clientQuerySnippet}</pre>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-4 pt-3 border-t border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Terminal className="size-3.5 text-primary" /> Test connection in CLI:
              <code className="bg-muted px-2 py-0.5 rounded font-mono text-foreground font-semibold">npm run db:test</code>
            </span>
            <span>Edit connection settings in <code className="bg-muted px-1 py-0.5 rounded font-mono">.env.local</code></span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
