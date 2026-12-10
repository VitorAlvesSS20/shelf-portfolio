import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { Item } from '../shared/item.ts'

const examples: Item[] = [
  { id: 'example-1', name: 'Banana', category: 'produce', purchased: false },
  { id: 'example-2', name: 'Café', category: 'pantry', purchased: false },
  { id: 'example-3', name: 'Detergente', category: 'household', purchased: false },
  { id: 'example-4', name: 'Tomate', category: 'produce', purchased: true },
]

export function openStore(path: string) {
  mkdirSync(dirname(path), { recursive: true })

  function save(items: Item[]) {
    const temporaryPath = path + '.tmp'
    writeFileSync(temporaryPath, JSON.stringify(items, null, 2) + '\n')
    renameSync(temporaryPath, path)
  }

  if (!existsSync(path)) save(examples)

  return {
    list(): Item[] {
      return JSON.parse(readFileSync(path, 'utf8')) as Item[]
    },
    save,
  }
}
