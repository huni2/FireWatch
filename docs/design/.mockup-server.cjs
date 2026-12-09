// FireWatch 리디자인 목업을 로컬에서만 보기 위한 임시 정적 서버 — 127.0.0.1에만 바인딩.
const http = require('http')
const fs = require('fs')
const path = require('path')

const ROOT = __dirname
const PORT = 4321
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml' }

const server = http.createServer((req, res) => {
  let reqPath = decodeURIComponent(req.url.split('?')[0])
  if (reqPath === '/') reqPath = '/firewatch-redesign-mockup.html'
  const filePath = path.join(ROOT, reqPath)
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' })
    res.end(data)
  })
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`FireWatch mockup server running at http://localhost:${PORT}/`)
})
