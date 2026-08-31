'use client'

import { useQuery } from '@tanstack/react-query'

export interface DbHealthResponse {
  status: 'healthy' | 'unhealthy' | 'error'
  database: {
    success: boolean
    latencyMs: number
    error?: string
    database?: string
    host?: string
    version?: string
    timestamp?: string
  }
  uptime: number
  timestamp: string
  message?: string
}

async function fetchDbHealth(): Promise<DbHealthResponse> {
  const res = await fetch('/api/health')
  const data = await res.json()
  return data
}

/**
 * Custom TanStack Query hook for monitoring MySQL database health and latency.
 */
export function useDbStatus(options?: { refetchInterval?: number | false }) {
  return useQuery({
    queryKey: ['db-status'],
    queryFn: fetchDbHealth,
    refetchInterval: options?.refetchInterval ?? 10000,
    staleTime: 5000,
    retry: 1,
  })
}
