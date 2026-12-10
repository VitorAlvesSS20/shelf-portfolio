import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createApi } from './api.ts'
import { openStore } from './store.ts'

const defaultData = fileURLToPath(new URL('../data/items.json', import.meta.url))
const api = createApi(openStore(process.env.SHELF_DATA_FILE ?? defaultData))
const dist = new URL('../dist/', import.meta.url)
const server = createServer()
const developing = process.argv.includes('--dev')
const vite = developing
  ? await import('vite').then(({ createServer }) =>
      createServer({ server: { middlewareMode: { server } } }),
    )
  : null

server.on('request', async (request, response) => {
  const path = new URL(request.url ?? '/', 'http://localhost').pathname
  if (path.startsWith('/api/')) return api(request, response, path)
  if (vite) return vite.middlewares(request, response)

  const file = path === '/' ? 'index.html' : path.slice(1)
  if (file !== 'index.html' && !/^assets\/[\w.-]+\.(js|css)$/.test(file)) {
    response.writeHead(404).end()
    return
  }

  try {
    const content = await readFile(new URL(file, dist))
    const type = file.endsWith('.css')
      ? 'text/css'
      : file.endsWith('.js')
        ? 'text/javascript'
        : 'text/html'
    response.writeHead(200, { 'Content-Type': type + '; charset=utf-8' }).end(content)
  } catch (error) {
    const missing = (error as NodeJS.ErrnoException).code === 'ENOENT'
    response.writeHead(missing ? 404 : 500).end('Run npm run build before npm start.')
  }
})

const port = Number(process.env.PORT ?? 4173)
server.listen(port, '127.0.0.1', () =>
  console.log(`Shelf is running at http://localhost:${port}`),
)
