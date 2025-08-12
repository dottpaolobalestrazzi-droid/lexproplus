
# LexPro — Next.js + RAG starter (Vercel ready)

Founder & Curator: **Paolo Balestrazzi**

## Cos'è
Un'app **Next.js (App Router + TS)** con:
- Sezioni: Home, Percorsi, Assistant, Library, Toolkit, Aggiornamenti, Team, Contatti, Legali
- **Assistant** con **gating profilo**, citazioni cliccabili, disclaimer e **feedback qualità**
- **Pipeline RAG**: webhook CMS → estrazione testo → chunking → indicizzazione in **Vector DB** con metadati (materia, profilo, tipologia, livello, licenza)
- **Ricerca ibrida**: full‑text + vettoriale, con filtri lato client
- **Accessibilità AA**, **SEO schema.org**, performance (Home < 2.5s), **Lighthouse 90+** (usa immagini ottimizzate e JS minimo)
- **Analytics** su eventi chiave (query, feedback)

## Avvio locale
```bash
npm i
npm run dev
```

## Deploy su Vercel
1. Crea progetto su Vercel e collega il repo
2. Imposta variabili ambiente se usi DB esterno (vedi sotto)
3. Deploy

## CMS headless (esempi: Sanity, Strapi, Hygraph)
- Imposta un **webhook post‑upload** che chiami `POST /api/webhook/cms` (route da creare e collegare al tuo pipeline)
- Il payload deve includere: url del file, titolo, metadati (materia[], profili[], tipologia, livello, licenza), id/slug
- La route esegue: estrazione → chunking → embedding → upsert su Vector DB + indice full‑text

## Vector DB (scelte consigliate)
- **Supabase pgvector** (gratis per iniziare)
- Oppure: Pinecone/Weaviate/Qdrant

### Schema minimo (SQL pgvector)
```sql
create table documents(
  id text primary key,
  title text not null,
  slug text not null,
  content text not null,
  materia text[],
  profili text[],
  tipologia text,
  livello text,
  licenza text,
  created_at timestamptz default now()
);
create table chunks(
  id bigserial primary key,
  doc_id text references documents(id) on delete cascade,
  chunk text not null,
  embedding vector(1536),
  idx int not null
);
create index on chunks using ivfflat (embedding vector_cosine_ops);
```

## Assistant (API)
- `POST /api/assistant/query` → input `{ profile, query }`. Esegue ricerca ibrida e restituisce `answer` + `citations`.
- `POST /api/assistant/feedback` → salva voto qualità (configura su DB per dashboard).

## Accessibilità/SEO/performance
- Landmark, skip‑link, aria‑label, contrasti
- **Schema.org**: Organization + WebSite
- Immagini ottimizzate, font di sistema, JS essenziale
- Cache headers statici su Vercel
- Evita blocchi in `layout.tsx`

## Da personalizzare
- Metadati SEO in `app/layout.tsx`
- Dati seed in `data/library.seed.json`
- Stilistica in `app/globals.css`
- Aggiungi route `app/api/webhook/cms/route.ts` per automatizzare l’indicizzazione dal tuo CMS


## Versione 1.1 — Assistant IA funzionante (Cloudflare + Supabase)

### Variabili ambiente (Vercel → Settings → Environment Variables)
- `CF_ACCOUNT_ID` — Cloudflare Account ID
- `CF_API_TOKEN` — API Token con permessi **Workers AI**
- `SUPABASE_URL` — URL del progetto Supabase
- `SUPABASE_SERVICE_ROLE` — chiave **service role** (server-side)
- `WEBHOOK_TOKEN` — (opzionale) segreto per proteggere `/api/webhook/cms`

### Schema minimo Supabase (senza pgvector, embedding in JSON)
```sql
create table if not exists documents(
  id text primary key,
  title text not null,
  slug text not null,
  content text not null,
  metadata jsonb not null,
  created_at timestamptz default now()
);
create table if not exists chunks(
  id bigserial primary key,
  doc_id text references documents(id) on delete cascade,
  idx int not null,
  chunk text not null,
  embedding jsonb not null
);
create index on documents using gin ((metadata->'profili'));
create index on documents using gin ((to_tsvector('simple', content)));
```

> Per produzione: consigliato passare a **pgvector** per performance su dataset grandi.

### Flusso CMS → RAG
- Il tuo CMS chiama `POST /api/webhook/cms` con payload:
```json
{
  "id":"doc-123",
  "title":"Titolo",
  "slug":"titolo",
  "content":"testo estratto",
  "metadata":{
    "materia":["notarile"],
    "profili":["2"],
    "tipologia":"prassi",
    "livello":"avanzato",
    "licenza":"privata"
  }
}
```
- La route fa: **chunking → embeddings (Cloudflare) → upsert su Supabase**.

### Query Assistant
- `POST /api/assistant/query` fa:
  1) embedding della domanda (Cloudflare)  
  2) prefilter full-text + profilo su Supabase  
  3) ranking cosine lato server  
  4) chiamata modello chat (Cloudflare) con contesto RAG  
  5) risposta con **citazioni** + **disclaimer**

### Deploy
- **GitHub → Vercel** (auto)
- Imposta ENV
- Crea tabelle su Supabase (SQL qui sopra)
- (Facoltativo) Proteggi il webhook con `WEBHOOK_TOKEN`

### Note modello
- Chat: `@cf/meta/llama-3.1-8b-instruct`
- Embedding: `@cf/baai/bge-base-en-v1.5` (per demo; per IT valuta modello multilingue quando disponibile su Workers AI)
