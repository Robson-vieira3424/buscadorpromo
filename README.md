# Buscador-Frontend

Painel web do [buscador-api](https://github.com/Robson-vieira3424/buscador-api) (promo-watch): acompanha os itens monitorados, o histórico de preço, os alertas enviados ao Telegram e os cupons.

Visual: **modelo A** (painel escuro com menu lateral), com a foto de cada produto vinda da loja.

## Stack

React 19 + TypeScript + Vite, Tailwind CSS v4, React Router, TanStack Query, Vitest.

## Rodando local

```bash
cp .env.example .env
npm install
npm run dev        # http://localhost:5173
```

Em dev, o Vite repassa `/api/*` para o buscador-api em `http://localhost:3010` (mude com `API_PROXY_TARGET` no `.env`).
Para usar a API da VPS sem abrir porta, faça um túnel: `ssh -L 3010:127.0.0.1:3010 usuario@vps`.

```bash
npm test           # testes (Vitest)
npm run typecheck
npm run lint
npm run build      # gera dist/
```

## Telas

| Rota | O quê | Endpoints |
|---|---|---|
| `/` | Itens monitorados: foto, preço final (com cupom), mini-gráfico, situação | `GET /watches/summary`, `GET /watches/:id/history` |
| `/itens/:id` | Detalhe: gráfico de 30 dias, cupom aplicado, regras de alerta, últimas coletas, alertas do item, pausar, excluir, testar sem notificar | `GET/PATCH/DELETE /watches/:id`, `POST /monitor/run/:id?notify=false` |
| `/novo` | Cadastro por link de produto ou busca no ML, com **Testar leitura** antes de salvar | `POST /watches`, `POST /monitor/run/:id` |
| `/alertas` | Todos os alertas enviados | `GET /watches/:id/alerts` de cada item |
| `/cupons` | Produtos com cupom valendo, lista de cupons (ativar/ignorar/excluir), cadastro por regra em texto, busca de cupons agora | `/coupons`, `/coupons/active-products`, `POST /coupons/discover` |

**Testar leitura** no cadastro: o backend testa por id, então o teste cria o item pausado, roda a coleta sem notificar e mostra o que leu (título, foto, preço). "Salvar e monitorar" ativa esse mesmo item; sair da tela sem salvar apaga o rascunho.

**Fotos:** vêm de `last.imageUrl` (JSON-LD / `og:image` da página ou thumbnail do Mercado Livre). Itens cadastrados antes do campo existir ganham foto na próxima coleta. As imagens carregam direto da loja com `referrerPolicy="no-referrer"`; se a loja bloquear, aparece o ícone da categoria.

## Deploy na VPS

O jeito mais simples é servir o build com nginx na mesma origem da API (ver `deploy/nginx.conf`): o navegador chama `/api/...` e o nginx repassa para o buscador-api, que continua escutando só em `127.0.0.1`.

Com Docker, junto do `docker-compose.yml` do buscador-api:

```yaml
  web:
    build: ../Buscador-Frontend
    depends_on: [api]
    ports:
      - "127.0.0.1:8080:80"   # coloque atrás do seu proxy com HTTPS + autenticação
```

> A API não tem autenticação, e o painel expõe tudo o que ela faz. Não publique o painel sem uma camada de login (ex.: basic auth no proxy).

## Melhorias que dependem do backend

- `GET /alerts` geral: hoje a tela de alertas faz uma chamada por item.
- Mini-gráficos do painel fazem uma chamada de histórico por item; um `history` resumido no `/watches/summary` evitaria isso.
- Horário da próxima rodada (não exposto pela API).
