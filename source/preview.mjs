import http from 'node:http'
import fs from 'node:fs'
import { handle } from './local.mjs'
import { page } from './src/page.js'
const port = Number(process.env.PORT || 4187)
http
  .createServer(async (req, res) => {
    try {
      let url = new URL(req.url, 'http://' + req.headers.host),
        p = url.pathname
      if (p.startsWith('/api/')) {
        let body = ''
        for await (let chunk of req) {
          body += chunk
          if (body.length > 200000) throw Error('Size')
        }
        let r = await handle(
          new Request(url, {
            method: req.method,
            headers: req.headers,
            body: body || undefined,
          }),
        )
        res.writeHead(r.status, Object.fromEntries(r.headers))
        res.end(await r.text())
        return
      }
      let file = 'dist/client' + p
      if (
        /^\/(?:(?:planet|marine|models)\/)?[a-z0-9_-]+\.[a-z0-9]+$/i.test(p) &&
        fs.existsSync(file) &&
        fs.statSync(file).isFile()
      ) {
        res.setHeader(
          'Content-Type',
          {
            js: 'text/javascript',
            css: 'text/css',
            jpg: 'image/jpeg',
            png: 'image/png',
            webp: 'image/webp',
            woff2: 'font/woff2',
            svg: 'image/svg+xml',
          }[p.split('.').pop()] || 'text/plain',
        )
        fs.createReadStream(file).pipe(res)
        return
      }
      let r = page(url)
      res.writeHead(r.status, Object.fromEntries(r.headers))
      res.end(await r.text())
    } catch (e) {
      console.error(e)
      res.writeHead(503)
      res.end('{"error":"Service unavailable."}')
    }
  })
  .listen(port, '127.0.0.1', () =>
    console.log('Local: http://127.0.0.1:' + port),
  )
