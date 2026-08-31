import mysql, { type Pool, type PoolConnection, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise'

/**
 * Database Configuration Interface
 */
export interface DbConfig {
  host?: string
  port?: number
  user?: string
  password?: string
  database?: string
  uri?: string
  connectionLimit?: number
  maxIdle?: number
  idleTimeout?: number
  queueLimit?: number
  ssl?: {
    rejectUnauthorized?: boolean
  }
}

// Global declaration for hot-reloading preservation in Next.js
declare global {
  var __mysqlPool: Pool | undefined
}

/**
 * Parses database configuration from environment variables.
 * Prioritizes DATABASE_URL if available, otherwise falls back to individual DB_* variables.
 */
export function getDbConfig(): DbConfig {
  const uri = process.env.DATABASE_URL
  const host = process.env.DB_HOST || 'localhost'
  const port = process.env.DB_PORT ? Number.parseInt(process.env.DB_PORT, 10) : 3306
  const user = process.env.DB_USER || 'root'
  const password = process.env.DB_PASSWORD || ''
  const database = process.env.DB_NAME || ''
  
  const connectionLimit = process.env.DB_CONNECTION_LIMIT
    ? Number.parseInt(process.env.DB_CONNECTION_LIMIT, 10)
    : 10
  const maxIdle = process.env.DB_MAX_IDLE
    ? Number.parseInt(process.env.DB_MAX_IDLE, 10)
    : 10
  const idleTimeout = process.env.DB_IDLE_TIMEOUT
    ? Number.parseInt(process.env.DB_IDLE_TIMEOUT, 10)
    : 60000
  const queueLimit = process.env.DB_QUEUE_LIMIT
    ? Number.parseInt(process.env.DB_QUEUE_LIMIT, 10)
    : 0

  const useSsl = process.env.DB_SSL === 'true' || process.env.DB_SSL === '1'
  const rejectUnauthorized = process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'

  const ssl = useSsl ? { rejectUnauthorized } : undefined

  return {
    uri,
    host,
    port,
    user,
    password,
    database,
    connectionLimit,
    maxIdle,
    idleTimeout,
    queueLimit,
    ssl,
  }
}

/**
 * Returns a singleton connection pool.
 * In development, uses globalThis to preserve the pool across HMR reloads.
 */
export function getPool(): Pool {
  if (globalThis.__mysqlPool) {
    return globalThis.__mysqlPool
  }

  const config = getDbConfig()

  let pool: Pool

  if (config.uri) {
    pool = mysql.createPool({
      uri: config.uri,
      connectionLimit: config.connectionLimit,
      maxIdle: config.maxIdle,
      idleTimeout: config.idleTimeout,
      queueLimit: config.queueLimit,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      waitForConnections: true,
    })
  } else {
    pool = mysql.createPool({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      connectionLimit: config.connectionLimit,
      maxIdle: config.maxIdle,
      idleTimeout: config.idleTimeout,
      queueLimit: config.queueLimit,
      ssl: config.ssl,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      waitForConnections: true,
    })
  }

  if (process.env.NODE_ENV !== 'production') {
    globalThis.__mysqlPool = pool
  }

  return pool
}

/**
 * Execute a raw SELECT query returning typed rows.
 *
 * @example
 * const users = await query<User>('SELECT id, name, email FROM users WHERE active = ?', [1])
 */
export async function query<T = RowDataPacket>(sql: string, params?: unknown[]): Promise<T[]> {
  const pool = getPool()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [rows] = await pool.query<T[] & RowDataPacket[][]>(sql, params as any)
  return rows as T[]
}

/**
 * Execute a raw query returning a single row or null.
 *
 * @example
 * const user = await queryOne<User>('SELECT id, name, email FROM users WHERE id = ? LIMIT 1', [userId])
 */
export async function queryOne<T = RowDataPacket>(sql: string, params?: unknown[]): Promise<T | null> {
  const rows = await query<T>(sql, params)
  return rows.length > 0 ? rows[0] : null
}

/**
 * Execute an INSERT, UPDATE, or DELETE query.
 *
 * @example
 * const result = await execute('INSERT INTO users (name, email) VALUES (?, ?)', ['Alice', 'alice@example.com'])
 * console.log('Inserted ID:', result.insertId)
 */
export async function execute(sql: string, params?: unknown[]): Promise<ResultSetHeader> {
  const pool = getPool()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [result] = await pool.execute<ResultSetHeader>(sql, params as any)
  return result
}

/**
 * Execute operations within a database transaction.
 * Automatically handles BEGIN, COMMIT, and ROLLBACK with connection release.
 *
 * @example
 * const result = await transaction(async (conn) => {
 *   const [res] = await conn.execute<ResultSetHeader>('INSERT INTO orders (user_id, total) VALUES (?, ?)', [userId, 99.9])
 *   await conn.execute('INSERT INTO order_items (order_id, item_name) VALUES (?, ?)', [res.insertId, 'Widget'])
 *   return res.insertId
 * })
 */
export async function transaction<T>(callback: (connection: PoolConnection) => Promise<T>): Promise<T> {
  const pool = getPool()
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()
    const result = await callback(connection)
    await connection.commit()
    return result
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

/**
 * Diagnostic test to verify database connectivity and measure latency.
 */
export async function testConnection(): Promise<{
  success: boolean
  latencyMs: number
  error?: string
  database?: string
  host?: string
  version?: string
  timestamp?: string
}> {
  const startTime = Date.now()
  const config = getDbConfig()
  const targetHost = config.uri ? (config.uri.match(/@([^:/]+)/)?.[1] || 'Configured URL') : config.host

  try {
    const pool = getPool()
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT 1 + 1 AS ping, NOW() AS server_time, DATABASE() AS current_db, @@version AS version'
    )

    const latencyMs = Date.now() - startTime
    const info = rows[0] || {}

    return {
      success: true,
      latencyMs,
      database: info.current_db || config.database || 'None (default)',
      host: targetHost,
      version: info.version,
      timestamp: info.server_time ? new Date(info.server_time).toISOString() : new Date().toISOString(),
    }
  } catch (err: unknown) {
    const latencyMs = Date.now() - startTime
    const errorMessage = err instanceof Error ? err.message : 'Unknown database connection error'

    return {
      success: false,
      latencyMs,
      error: errorMessage,
      database: config.database,
      host: targetHost,
    }
  }
}

/**
 * Closes the connection pool gracefully (useful in test suites or process termination).
 */
export async function closePool(): Promise<void> {
  if (globalThis.__mysqlPool) {
    await globalThis.__mysqlPool.end()
    globalThis.__mysqlPool = undefined
  }
}

const db = {
  getPool,
  query,
  queryOne,
  execute,
  transaction,
  testConnection,
  closePool,
}

export default db
