import { randomBytes } from 'node:crypto'
import { existsSync, writeFileSync } from 'node:fs'

// Keep the password for this local volume between runs. Never overwrite a user configuration.
if (!existsSync('.env')) {
  const password = randomBytes(24).toString('hex')
  const url = 'postgresql://stockflow:' + password + '@127.0.0.1:55432/stockflow'
  writeFileSync('.env', 'STOCKFLOW_PASSWORD=' + password + '\nDATABASE_URL=' + url + '\n', {
    flag: 'wx', mode: 0o600
  })
}
