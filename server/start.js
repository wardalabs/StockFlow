import { connect } from './database.js'
import { createApp } from './app.js'

try {
  const db = await connect()
  const server = createApp(db).listen(3000, '127.0.0.1', () => {
    console.log('PostgreSQL connected. Open http://127.0.0.1:3000')
  })
  function stop() {
    server.close(() => db.end())
  }
  process.once('SIGTERM', stop)
  process.once('SIGINT', stop)
} catch (error) {
  console.error('Cannot start StockFlow. Check .env and PostgreSQL.', error.code ?? 'Set DATABASE_URL first.')
  process.exitCode = 1
}
