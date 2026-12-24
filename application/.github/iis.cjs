/* eslint-disable @typescript-eslint/no-require-imports -- Windows Node CommonJS entry point */
// IISNode supplies a Windows named pipe. Next's generated server parses PORT as a number.
process.env.NODE_ENV = 'production'
process.chdir(__dirname)
const http = require('node:http')
const { config } = require('./.next/required-server-files.json')
process.env.__NEXT_PRIVATE_STANDALONE_CONFIG = JSON.stringify(config)
const app = require('next')({ dev: false, dir: __dirname, conf: config })
const pipe = process.env.PORT
if (!pipe?.startsWith('\\\\.\\pipe\\')) throw new Error('IISNode pipe required')
app.prepare().then(() => {
  const handle = app.getRequestHandler()
  http.createServer((req, res) => {
    handle(req, res).catch(() => {
      if (!res.headersSent) res.writeHead(500)
      res.end()
    })
  }).listen(pipe)
}).catch(error => { console.error(error); process.exit(1) })
