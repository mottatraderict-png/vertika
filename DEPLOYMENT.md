# Deploy — Railway (API) + Vercel (Painel)

Tempo estimado: ~15 minutos.

---

## Pré-requisito: subir o código no GitHub

Se ainda não fez, crie um repo e suba o código:

```bash
# Na pasta imobia/
git init
git add .
git commit -m "feat: ImobIA v0"
```

Acesse https://github.com/new → crie um repo (pode ser privado) → copie a URL e:

```bash
git remote add origin https://github.com/SEU_USUARIO/SEU_REPO.git
git push -u origin main
```

---

## Parte 1 — Railway (API + banco + cache)

### 1.1 Crie o projeto

1. Acesse https://railway.app e faça login (pode usar a conta GitHub)
2. Clique em **New Project**
3. Escolha **Deploy from GitHub repo** → selecione seu repositório

### 1.2 Adicione PostgreSQL

No projeto Railway, clique em **+ New** → **Database** → **Add PostgreSQL**.

Railway vai criar o banco e já injeta `DATABASE_URL` automaticamente no serviço da API.

### 1.3 Adicione Redis

Clique em **+ New** → **Database** → **Add Redis**.

Railway injeta `REDIS_URL` automaticamente.

### 1.4 Configure o serviço da API

Clique no serviço que veio do GitHub → aba **Settings**:

| Campo | Valor |
|-------|-------|
| **Root Directory** | `apps/api` |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm run start` |
| **Deploy Command (Release)** | `npm run release` |

> O "Deploy Command" (`npm run release`) roda `prisma db push && prisma db seed` uma vez após cada deploy — cria as tabelas e popula os 30 imóveis.

### 1.5 Configure as variáveis de ambiente

Na aba **Variables** do serviço, adicione:

```
ANTHROPIC_API_KEY      = sk-ant-...          ← obrigatório
ANTHROPIC_MODEL        = claude-sonnet-4-6
DEFAULT_TENANT_ID      = demo-tenant
NODE_ENV               = production
```

> `DATABASE_URL` e `REDIS_URL` já são injetados automaticamente pelo Railway — não precisa adicionar.
>
> `ZAPI_INSTANCE_ID`, `ZAPI_TOKEN`, `ZAPI_CLIENT_TOKEN` são opcionais agora. Sem eles, a IA responde mas não envia pelo WhatsApp (útil pra testar o painel).

### 1.6 Deploy

Clique em **Deploy** (ou ele já iniciou automaticamente). Aguarde ~2 min.

Quando aparecer **✓ Active**, clique no serviço → aba **Settings** → **Domains** → **Generate Domain**.

Você vai ter uma URL tipo: `https://imobia-api-production.up.railway.app`

**Guarde essa URL** — você vai precisar dela no próximo passo.

---

## Parte 2 — Vercel (Painel Next.js)

### 2.1 Crie o projeto

1. Acesse https://vercel.com e faça login (pode usar a conta GitHub)
2. Clique em **Add New Project** → importe o mesmo repositório
3. Na tela de configuração:
   - **Framework Preset**: Next.js (detectado automático)
   - **Root Directory**: `apps/web`

### 2.2 Configure a variável de ambiente

Antes de clicar em Deploy, adicione:

```
NEXT_PUBLIC_API_URL = https://imobia-api-production.up.railway.app
```

(Use a URL que você gerou no passo 1.6)

### 2.3 Deploy

Clique em **Deploy**. Aguarde ~1 min.

Você vai ter uma URL tipo: `https://imobia-web.vercel.app`

---

## Testando com seu amigo

### Testar a IA (sem WhatsApp)

```bash
curl -X POST https://imobia-api-production.up.railway.app/webhook/test \
  -H "Content-Type: application/json" \
  -d '{"phone": "5546999990001", "message": "oi, tem ap de 2 quartos pra alugar no centro até 2000?"}'
```

Abra o painel no Vercel e veja a conversa aparecer em tempo real (F5).

### Ver as conversas

Acesse `https://imobia-web.vercel.app/conversas` — seu amigo pode abrir no celular também.

### Ver os imóveis

Acesse `https://imobia-web.vercel.app/imoveis`.

---

## Conectar Z-API (quando quiser testar o WhatsApp de verdade)

Adicione no Railway → Variables:

```
ZAPI_INSTANCE_ID  = sua-instancia
ZAPI_TOKEN        = seu-token
ZAPI_CLIENT_TOKEN = seu-client-token
```

E configure o webhook no painel do Z-API para:
```
https://imobia-api-production.up.railway.app/webhook/zapi
```

Railway faz um novo deploy automaticamente quando você salva as variáveis.
