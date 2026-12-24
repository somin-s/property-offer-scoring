/* eslint-disable @typescript-eslint/no-require-imports -- Windows Node CommonJS entry point */
const http = require('node:http')
const { spawn } = require('node:child_process')
const { randomUUID } = require('node:crypto')
const { setTimeout: wait } = require('node:timers/promises')
const socketPath = '\\\\.\\pipe\\whitetail-' + randomUUID()
const child = spawn(process.execPath, ['iis.js'], {
  cwd: process.argv[2], stdio: 'inherit',
  env: { ...process.env, PORT: socketPath, NEXT_TELEMETRY_DISABLED: '1' }
})
function probe(path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = http.request({ socketPath, path, method, headers: { host: 'localhost', 'content-type': 'application/json' } }, res => {
      res.resume()
      res.on('end', () => resolve(res.statusCode))
    })
    req.on('error', reject)
    req.setTimeout(20000, () => req.destroy(new Error('timeout')))
    req.end(method === 'POST' ? '{}' : undefined)
  })
}
async function smoke() {
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) throw new Error('server exited')
    try {
      if (await probe('/') !== 200 || await probe('/search') !== 200 ||
          await probe('/api/search', 'POST') !== 400 || await probe('/api/deals') !== 400)
        throw new Error('Unexpected page or API status')
      console.log('Named-pipe page and API probes passed')
      return
    } catch (err) {
      if (!['ENOENT', 'ECONNREFUSED'].includes(err.code)) throw err
      await wait(500)
    }
  }
  throw new Error('pipe unavailable')
}
smoke().catch(err => { console.error(err); process.exitCode = 1 }).finally(() => child.kill())
