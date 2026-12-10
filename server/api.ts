import { randomUUID } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { categories, type Item } from '../shared/item.ts'
import type { openStore } from './store.ts'

class InvalidInput extends Error {}

async function readBody(request: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > 4096) {
      request.resume()
      throw new InvalidInput()
    }
    chunks.push(chunk)
  }

  try {
    const value: unknown = JSON.parse(Buffer.concat(chunks).toString())
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new InvalidInput()
    return value as Record<string, unknown>
  } catch {
    throw new InvalidInput()
  }
}

function send(response: ServerResponse, status: number, data: unknown) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  response.end(JSON.stringify(data))
}

export function createApi(store: ReturnType<typeof openStore>) {
  return async (request: IncomingMessage, response: ServerResponse, path: string) => {
    try {
      if (path === '/api/items' && request.method === 'GET') {
        return send(response, 200, store.list())
      }

      if (path === '/api/items' && request.method === 'POST') {
        const body = await readBody(request)
        const name = typeof body.name === 'string' ? body.name.trim() : ''
        const category = categories.find((candidate) => candidate === body.category)
        if (!name || name.length > 80 || !category) throw new InvalidInput()

        const item: Item = { id: randomUUID(), name, category, purchased: false }
        store.save([item, ...store.list()])
        return send(response, 201, item)
      }

      const itemId = path.match(/^\/api\/items\/([\w-]+)$/)?.[1]
      if (itemId && request.method === 'PATCH') {
        const { purchased } = await readBody(request)
        if (typeof purchased !== 'boolean') throw new InvalidInput()
        const items = store.list()
        const item = items.find((candidate) => candidate.id === itemId)
        if (!item) return send(response, 404, { error: 'missing' })
        item.purchased = purchased
        store.save(items)
        return send(response, 200, item)
      }

      if (itemId && request.method === 'DELETE') {
        const items = store.list()
        const remaining = items.filter((item) => item.id !== itemId)
        if (remaining.length === items.length) return send(response, 404, { error: 'missing' })
        store.save(remaining)
        return send(response, 200, { id: itemId })
      }

      return send(response, 404, { error: 'missing' })
    } catch (error) {
      if (error instanceof InvalidInput) return send(response, 400, { error: 'invalid' })
      console.error(error)
      return send(response, 500, { error: 'unexpected' })
    }
  }
}
