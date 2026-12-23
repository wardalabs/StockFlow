import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { connect } from '../server/database.js'
import { createApp } from '../server/app.js'

// Only a generated schema name goes into the SQL. Tests never clear existing products.
export async function fixture(t) {
  const schema = 'test_' + randomUUID().replaceAll('-', '')
  const admin = await connect()
  let server, db
  t.after(async () => {
    server?.close()
    await db?.end()
    try { await admin.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE') }
    finally { await admin.end() }
  })
  await admin.query('CREATE SCHEMA ' + schema)
  db = await connect(schema)
  server = createApp(db).listen(0, '127.0.0.1')
  await once(server, 'listening')
  return { sql: db, url: 'http://127.0.0.1:' + server.address().port }
}
