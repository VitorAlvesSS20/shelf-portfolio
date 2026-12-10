import type { Category, Item } from '../shared/item'

async function request<Result>(path = '', options?: RequestInit): Promise<Result> {
  const response = await fetch('/api/items' + path, options)
  if (!response.ok) throw new Error('The request could not be completed.')
  return response.json() as Promise<Result>
}

export const listItems = () => request<Item[]>()

export const addItem = (name: string, category: Category) =>
  request<Item>('', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, category }),
  })

export const setPurchased = (id: string, purchased: boolean) =>
  request<Item>('/' + id, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ purchased }),
  })

export const removeItem = (id: string) => request('/' + id, { method: 'DELETE' })
