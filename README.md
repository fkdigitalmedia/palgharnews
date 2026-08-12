# Palghar Khabar — Production AI News Aggregation & Editorial Publishing Platform

> **Palghar Khabar** is an enterprise-grade, Google News-ready AI news aggregation, editorial review, and automated distribution CMS built for multi-regional digital newsrooms.

---

## 📌 Technology Stack

- **Framework**: Next.js 15 (App Router with React Server Components)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS & Modern Glassmorphism
- **Database & Auth**: Supabase PostgreSQL with Row Level Security (RLS) & Supabase SSR Auth
- **AI Infrastructure**: Multi-provider fallback matrix (OpenAI, Google Gemini, OpenRouter, DeepSeek)
- **Analytics & SEO**: GA4 Consent-aware tracking, Dynamic XML Sitemaps, RSS 2.0 Feeds, Schema.org NewsArticle JSON-LD
- **Monetization**: Google AdSense verification & placement controls with global kill switch
- **Multilingual Engine**: Native support for English, Hindi, Marathi, Gujarati, Bengali, Tamil, Telugu, Punjabi, and Urdu (RTL)

---

## 🚀 Quick Start & Local Setup

### 1. Prerequisites
- Node.js `v18.x` or higher
- `npm` or `pnpm`

### 2. Clone and Install Dependencies
```bash
cd "PAlghar Khabar"
npm install
```

### 3. Environment Configuration
Copy the template file to `.env.local`:
```bash
cp .env.example .env.local
```

Populate `.env.local` with your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

NEXT_PUBLIC_SITE_URL=https://palgharkhabar.com
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxx
GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXX
```

### 4. Database Migrations
Run the SQL migration scripts in your Supabase project SQL Editor in chronological order:
1. `supabase/migrations/01_phase1_foundation.sql`
2. `supabase/migrations/02_phase2_feed_engine.sql`
3. `supabase/migrations/03_phase3_ai_engine.sql`
4. `supabase/migrations/04_phase4_editorial_publishing.sql`
5. `supabase/migrations/05_phase6_seo_indexing.sql`
6. `supabase/migrations/06_phase7_adsense_monetization.sql`
7. `supabase/migrations/07_phase8_analytics_monitoring.sql`
8. `supabase/migrations/08_phase9_automation_multilingual.sql`

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the public news site.
Navigate to [http://localhost:3000/admin](http://localhost:3000/admin) to access the Editorial CMS.

---

## ⚙️ Core Newsroom Workflows

```
Source Feed (RSS/Atom)
  │
  ├──> Ingestion & Health Audit
  │
  ├──> Strict Duplicate Detection (Fingerprint & Slug matching)
  │
  ├──> AI Fact Extraction & Editorial Draft Generation (Gemini / OpenAI)
  │
  ├──> Human Editorial Review (Fact uncertainty flags, WYSIWYG editor)
  │
  ├──> Quality Gate Validation (Title, length, attribution, category, SEO)
  │
  ├──> Publication / Scheduling
  │
  ├──> Multilingual AI Translation (Hindi / Marathi)
  │
  └──> Social Media Distribution (X, Telegram Channel, Facebook)
```

---

## 🔒 Security & Safe Admin Defaults

1. **Global Automation Kill Switch**: Default state is `OFF`.
2. **Automated Publishing**: Default state is `OFF`. Requires explicit admin toggle and Content Quality Gate pass.
3. **AdSense Ads**: Default state is `OFF` until publisher ID is configured.
4. **Secret Protection**: API keys and tokens are restricted to server-side code execution.
5. **SSRF & Rate Limiting**: Input timeouts, IP filtering, and request size limits enforced on server-side feed fetches.

---

## 🛠️ Production Build & Verification

To test production compilation locally:
```bash
npm run build
```

---

## 📄 License & Attribution

Copyright © 2026 Palghar Khabar Publishing. All rights reserved.
