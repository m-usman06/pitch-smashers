import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { check, local, origin, port, cleanup, minute } from './backend/store.js'
import { handle, tick } from './backend/http.js'

const types={html:'text/html',css:'text/css',js:'text/javascript',png:'image/png',svg:'image/svg+xml',webmanifest:'application/manifest+json'}
async function asset(path,res) {
  const file=path==='/' || path.startsWith('/join/') ? 'index.html' : path.slice(1)
  const type=types[file.split('.').pop()]
  check(/^[\w-]+\.[a-z]+$/.test(file) && type,'Page unavailable.',404)
  const bytes=await readFile(new URL('./public/'+file,import.meta.url)).catch(()=>null)
  check(bytes,'File unavailable.',404)
  res.setHeader('Content-Type',type+'; charset=utf-8')
  res.setHeader('Cache-Control',file.endsWith('.png')?'public,max-age=86400':'no-cache')
  res.end(bytes)
}
const server=createServer((req,res)=>handle(req,res,asset))
const host = origin ? (process.env.HOST || '127.0.0.1') : '127.0.0.1'
const address = origin || 'http://localhost:' + port

async function isLocalPreviewRunning() {
  try {
    const response = await fetch('http://127.0.0.1:' + port + '/', {
      redirect: 'error',
      signal: AbortSignal.timeout(2000)
    })
    if (!response.ok || !response.headers.get('content-type')?.startsWith('text/html')) return false
    const page = await readFile(new URL('./public/index.html', import.meta.url), 'utf8')
    return await response.text() === page
  } catch {
    return false
  }
}

async function startupError(error) {
  if (error.code !== 'EADDRINUSE') {
    console.error(error)
    process.exitCode = 1
    return
  }
  if (local && await isLocalPreviewRunning()) {
    console.log('Pitch Smashers is already running. Open ' + address)
    return
  }
  console.error('Port ' + port + ' is busy on ' + host + '. Free the port or set PORT in .env and run npm start again.')
  process.exitCode = 1
}

server.once('error', startupError)
server.listen(port,host,()=>{
  server.off('error', startupError)
  cleanup().catch(console.error)
  setInterval(()=>cleanup().catch(console.error),30*minute).unref()
  setInterval(()=>tick().catch(console.error),30000).unref()
  tick().catch(console.error)
  console.log('Pitch Smashers running at '+address)
  if(local) console.log('Local testing only. Verification codes are previewed in the browser.')
})
