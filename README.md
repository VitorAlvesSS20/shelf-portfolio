# Shelf

Uma lista de compras para portfólio. Adicione itens com categoria, marque o que já comprou, pesquise pelo nome e remova itens da lista.

## Rodar localmente

Requer **Node.js 24** ou superior.

```bash
npm ci
npm run dev
```

Abra [http://localhost:4173](http://localhost:4173). Um único comando inicia o Vite e a API Node.js. Os exemplos são criados em `data/items.json` na primeira execução.

Para testar a versão compilada, execute `npm run build` e depois `npm start`. A porta padrão é 4173 e pode ser alterada pela variável `PORT`.

## Estrutura

| Pasta     | Responsabilidade                                              |
| --------- | ------------------------------------------------------------- |
| `src/`    | Interface React/TypeScript, componentes, chamadas à API e CSS |
| `server/` | Rotas HTTP e armazenamento local em JSON                      |
| `shared/` | Tipo dos itens e categorias compartilhadas                    |

A API atende `GET /api/items`, `POST /api/items`, `PATCH /api/items/:id` e `DELETE /api/items/:id`. O servidor valida os dados e grava o arquivo por substituição para evitar deixar uma gravação parcial. A persistência é pensada para uma instância local do servidor.

Use `npm run format:check` para verificar a formatação e `npm run build` para verificar os tipos.
