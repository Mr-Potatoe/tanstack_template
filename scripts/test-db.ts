import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'

// Load environment variables (.env.local first, fallback to .env)
const envLocalPath = path.resolve(process.cwd(), '.env.local')
const envPath = path.resolve(process.cwd(), '.env')

if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath })
} else if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath })
} else {
  dotenv.config()
}

import { testConnection, getDbConfig, closePool } from '../src/lib/db'

async function run() {
  console.log('\n==========================================')
  console.log('   🔍 MySQL2 Database Connection Check    ')
  console.log('==========================================\n')

  const config = getDbConfig()

  if (config.uri) {
    console.log(`📌 Using Connection URL: ${config.uri.replace(/:([^:@]+)@/, ':****@')}`)
  } else {
    console.log(`📌 Host:     ${config.host}:${config.port}`)
    console.log(`📌 User:     ${config.user}`)
    console.log(`📌 Database: ${config.database || '(none specified)'}`)
    console.log(`📌 SSL:      ${config.ssl ? 'Enabled' : 'Disabled'}`)
  }

  console.log('\nConnecting to MySQL...')
  const result = await testConnection()

  if (result.success) {
    console.log('\n✅ Database connection successful!')
    console.log(`⏱️  Latency:         ${result.latencyMs}ms`)
    console.log(`📦 Active Database: ${result.database}`)
    console.log(`🏷️  MySQL Version:   ${result.version || 'Unknown'}`)
    console.log(`🕒 Server Time:     ${result.timestamp}`)
    console.log('\n==========================================\n')
  } else {
    console.error('\n❌ Database connection failed!')
    console.error(`⏱️  Attempt time: ${result.latencyMs}ms`)
    console.error(`💥 Error:        ${result.error}`)
    console.log('\n💡 Troubleshooting Tips:')
    console.log('  1. Ensure MySQL is running on the configured host and port.')
    console.log('  2. Verify your credentials in .env or .env.local (copy from .env.example).')
    console.log('  3. If using cloud MySQL (Railway, TiDB, Aiven), ensure DB_SSL=true or pass SSL in DATABASE_URL.')
    console.log('\n==========================================\n')
  }

  await closePool()
  process.exit(result.success ? 0 : 1)
}

run().catch(async (err) => {
  console.error('Unexpected script error:', err)
  await closePool()
  process.exit(1)
})
