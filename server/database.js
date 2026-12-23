import pg from 'pg'
import { readFile } from 'node:fs/promises'

export async function connect(schema = 'public') {
  if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL or run npm run db first.')
  const pool = new pg.Pool({
    options: '-c search_path=' + schema,
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5000,
    statement_timeout: 8000,
    max: 5
  })
  pool.on('error', error => console.error('Idle database connection closed:', error.code))
  try {
    const sql = await readFile(new URL('./schema.sql', import.meta.url), 'utf8')
    await pool.query(sql)
    return pool
  } catch (error) {
    await pool.end()
    throw error
  }
}
