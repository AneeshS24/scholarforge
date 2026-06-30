# ScholarForge — Setup Guide

## Prerequisites

- Node.js 18+
- A Supabase account (free tier works)
- An Anthropic API key
- An OpenAI API key (for embeddings only — text-embedding-3-small is very cheap)

---

## 1. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase-schema.sql`
3. Go to **Storage → Buckets** and create a bucket called `documents` (set to private)
4. Copy your project URL and API keys from **Settings → API**

---

## 2. Environment Variables

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

---

## 3. Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Architecture

```
Upload File
  → Next.js API /api/upload
  → pdf-parse / mammoth (text extraction)
  → chunk text into ~800 char segments
  → OpenAI text-embedding-3-small (embed each chunk)
  → Supabase pgvector (store chunks + embeddings)

Chat / Generate
  → User asks question
  → Embed query with OpenAI
  → pgvector cosine similarity search → top 5-10 chunks
  → Claude claude-sonnet-4-6 (answer grounded in retrieved context)
  → Stream response back to client
```

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 16, Tailwind CSS, shadcn/ui (Base UI) |
| Backend | Next.js API routes |
| Database | Supabase (PostgreSQL + pgvector) |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| AI Generation | Anthropic Claude claude-sonnet-4-6 |
| Embeddings | OpenAI text-embedding-3-small |
| PDF parsing | pdf-parse |
| DOCX parsing | mammoth |
