# ImobIA — MVP v0

Chatbot imobiliário via WhatsApp. Conecta Z-API + Claude AI para atender clientes e encontrar imóveis automaticamente.

## Pré-requisitos

- Node.js 18+
- pnpm (`npm install -g pnpm`)
- Docker Desktop (para Postgres + Redis)

## Setup em 5 passos

### 1. Sobe banco e cache

```bash
docker compose up -d
```

### 2. Instala dependências

```bash
pnpm install
```

### 3. Configura variáveis de ambiente

```bash
cp .env.example apps/api/.env
# Edite apps/api/.env e preencha ANTHROPIC_API_KEY
# Z-API pode ficar vazio por enquanto — o bot responde nos logs mesmo sem enviar
```

### 4. Cria o banco e popula os 30 imóveis

```bash
cd apps/api
pnpm prisma:push
pnpm prisma:seed
cd ../..
```

### 5. Sobe tudo

```bash
pnpm dev
```

- **API:** http://localhost:3001
- **Painel:** http://localhost:3000

---

## Testando sem Z-API

Simule uma conversa com o endpoint de teste:

```bash
# Primeira mensagem
curl -X POST http://localhost:3001/webhook/test \
  -H "Content-Type: application/json" \
  -d '{"phone": "5546999990001", "message": "oi, tem ap de 2 quartos pra alugar no centro até 2000?"}'

# Veja a conversa no painel: http://localhost:3000/conversas
```

A resposta da IA aparece no log da API e é salva no banco. No painel você vê a timeline completa.

---

## Endpoints da API

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/webhook/zapi` | Recebe mensagens do Z-API |
| `POST` | `/webhook/test` | Simula mensagem (dev) |
| `GET` | `/api/properties` | Lista imóveis (com filtros) |
| `GET` | `/api/properties/:id` | Detalhe do imóvel |
| `GET` | `/api/conversations` | Lista conversas |
| `GET` | `/api/conversations/:id` | Detalhe + mensagens |
| `POST` | `/api/conversations/:id/takeover` | Marca como HANDOFF |

Filtros disponíveis em `/api/properties`: `type`, `operation`, `city`, `neighborhood`, `minBedrooms`, `maxPrice`, `minPrice`, `minParkingSpots`, `active`, `limit`, `offset`.

---

## Estrutura do projeto

```
imobia/
├── docker-compose.yml          # Postgres 16 + Redis 7
├── .env.example
├── apps/
│   ├── api/                    # NestJS — webhook + REST
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── seed.ts         # 30 imóveis fake + 1 tenant
│   │   └── src/
│   │       ├── modules/
│   │       │   ├── webhook/    # Recebe Z-API → fila BullMQ → processa
│   │       │   ├── conversation/
│   │       │   ├── properties/
│   │       │   ├── ai/         # Loop tool_use do Anthropic SDK
│   │       │   ├── zapi/
│   │       │   └── tenants/
│   │       └── prisma/
│   └── web/                    # Next.js 14 — painel admin
│       └── app/
│           ├── imoveis/        # Lista de imóveis com filtros
│           └── conversas/      # Lista + detalhe das conversas
```

---

## Conectando Z-API

1. Configure em `apps/api/.env`:
   ```
   ZAPI_INSTANCE_ID=sua-instancia
   ZAPI_TOKEN=seu-token
   ZAPI_CLIENT_TOKEN=seu-client-token
   ```
2. No painel Z-API, configure o webhook para `https://seu-dominio/webhook/zapi`
3. Opcional: defina `WEBHOOK_TOKEN` para validar requisições

---

## Critério de pronto (v0)

1. Manda mensagem no WhatsApp → bot responde em <10s com opções da base
2. Pede detalhe de um imóvel → bot detalha
3. Diz que quer agendar → bot transfere e marca `HANDOFF`
4. No painel vê a conversa com timeline completa
