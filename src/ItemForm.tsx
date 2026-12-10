import { type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { categories, type Category } from '../shared/item'

export const categoryLabels: Record<Category, string> = {
  produce: 'Hortifruti',
  pantry: 'Despensa',
  household: 'Casa',
  other: 'Outros',
}

type ItemFormProps = {
  busy: boolean
  onAdd: (name: string, category: Category) => Promise<boolean>
}

export function ItemForm({ busy, onAdd }: ItemFormProps) {
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const name = String(fields.get('name') ?? '').trim()
    const category = categories.find((value) => value === fields.get('category'))
    if (!name || !category) return
    if (await onAdd(name, category)) {
      form.reset()
      form.querySelector('input')?.focus()
    }
  }

  return (
    <form className="add-form" onSubmit={submit}>
      <label>
        Item
        <input name="name" placeholder="Ex.: pão integral" maxLength={80} required />
      </label>
      <label>
        Categoria
        <select name="category" defaultValue="produce">
          {categories.map((category) => (
            <option key={category} value={category}>
              {categoryLabels[category]}
            </option>
          ))}
        </select>
      </label>
      <button className="primary" disabled={busy}>
        <Plus size={18} aria-hidden="true" />
        Adicionar
      </button>
    </form>
  )
}
