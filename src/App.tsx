import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Search, ShoppingBag, Trash2 } from 'lucide-react'
import type { Item } from '../shared/item'
import { addItem, listItems, removeItem, setPurchased } from './api'
import { categoryLabels, ItemForm } from './ItemForm'

const filters = [
  { value: 'all', label: 'Todos' },
  { value: 'pending', label: 'A comprar' },
  { value: 'purchased', label: 'Comprados' },
] as const

type Filter = (typeof filters)[number]['value']

export function App() {
  const [items, setItems] = useState<Item[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const saving = useRef(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setItems(await listItems())
    } catch {
      setError('Não foi possível carregar a lista.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function save(action: () => Promise<void>) {
    if (saving.current) return false
    saving.current = true
    setBusy(true)
    setError('')
    try {
      await action()
      return true
    } catch {
      setError('Não foi possível salvar a alteração. Tente novamente.')
      return false
    } finally {
      saving.current = false
      setBusy(false)
    }
  }

  const purchased = items.filter((item) => item.purchased).length
  const query = search.trim().toLocaleLowerCase('pt-BR')
  const matches = items.filter((item) => {
    const matchesStatus = filter === 'all' || item.purchased === (filter === 'purchased')
    return matchesStatus && item.name.toLocaleLowerCase('pt-BR').includes(query)
  })

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand-icon">
            <ShoppingBag size={19} aria-hidden="true" />
          </span>
          <span className="brand">Shelf</span>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="page-title">
          <div>
            <h1 id="page-title">Minha lista de compras</h1>
            <p>Adicione itens e marque o que já foi comprado.</p>
          </div>
          <div className="progress">
            <span>
              <strong>{purchased}</strong> de {items.length} comprados
            </span>
            <progress
              value={purchased}
              max={Math.max(items.length, 1)}
              aria-label="Progresso das compras"
            />
          </div>
        </section>

        <section className="panel" aria-labelledby="items-title">
          <h2 id="items-title">Itens da lista</h2>
          <ItemForm
            busy={busy || loading}
            onAdd={(name, category) =>
              save(async () => {
                const item = await addItem(name, category)
                setItems((current) => [item, ...current])
                setFilter('all')
                setSearch('')
              })
            }
          />

          <div className="toolbar">
            <div className="filters" role="group" aria-label="Filtrar por situação">
              {filters.map(({ value, label }) => (
                <button
                  key={value}
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="search">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                aria-label="Buscar item"
                placeholder="Buscar item"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>

          {error && (
            <p className="error" role="alert">
              {error}{' '}
              <button onClick={() => void load()} disabled={busy}>
                Atualizar lista
              </button>
            </p>
          )}
          {loading && (
            <p className="empty" role="status">
              Carregando lista…
            </p>
          )}
          {!loading && !error && matches.length === 0 && (
            <p className="empty">
              {items.length === 0
                ? 'Adicione o primeiro item da lista.'
                : 'Nenhum item encontrado.'}
            </p>
          )}

          <ul className="items">
            {matches.map((item) => (
              <li className="item" key={item.id}>
                <label className="item-label">
                  <input
                    type="checkbox"
                    checked={item.purchased}
                    disabled={busy || loading}
                    onChange={() =>
                      void save(async () => {
                        const updated = await setPurchased(item.id, !item.purchased)
                        setItems((current) =>
                          current.map((entry) => (entry.id === updated.id ? updated : entry)),
                        )
                      })
                    }
                  />
                  <span className="checkbox" aria-hidden="true">
                    <Check size={15} />
                  </span>
                  <span className="item-name">{item.name}</span>
                </label>
                <span className={'category ' + item.category}>
                  {categoryLabels[item.category]}
                </span>
                <button
                  className="delete"
                  aria-label={'Remover ' + item.name}
                  disabled={busy || loading}
                  onClick={() =>
                    void save(async () => {
                      await removeItem(item.id)
                      setItems((current) => current.filter((entry) => entry.id !== item.id))
                    })
                  }
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  )
}
