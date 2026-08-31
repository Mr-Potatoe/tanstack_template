import { NextResponse } from 'next/server'
import { testConnection } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const dbStatus = await testConnection()

    return NextResponse.json({
      status: dbStatus.success ? 'healthy' : 'unhealthy',
      database: dbStatus,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    }, {
      status: dbStatus.success ? 200 : 503,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown health check error'
    return NextResponse.json({
      status: 'error',
      message,
      timestamp: new Date().toISOString(),
    }, {
      status: 500,
    })
  }
}
