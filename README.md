<div align="center">

# CreatorLens

**AI-powered YouTube Creator OS — audit your channel, generate tailored video ideas, write retention-first scripts, and build beat-by-beat edit plans.**

[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-13AA52?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Groq](https://img.shields.io/badge/Groq-Llama_4_%26_3.3-F55036?style=for-the-badge)](https://groq.com/)
[![Gemini](https://img.shields.io/badge/Google-Gemini_2.5_Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

[Features](#-features) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [Environment Variables](#-environment-variables) • [API Routes](#-api-routes)

</div>

---

## Overview

**CreatorLens** takes a YouTube channel from raw analytics to a ready-to-shoot, ready-to-edit video workflow. Connect your channel directly with Google OAuth or drop YouTube Studio screenshots, get an unfiltered channel breakdown, spin up niche-aware Shorts and long-form concepts, test 5 distinct cold-open hooks, edit generated scripts in a rich-text studio, and turn any script into a timestamped editing timeline complete with B-roll, SFX, caption, and meme searches.

---

## ✨ Features

### 1. Channel Audit (Live OAuth or Screenshot Vision)
- **Connect YouTube (Google OAuth):** Pulls live channel stats, recent upload titles, channel description, per-video view counts, and total watch time via the **YouTube Data API v3** & **YouTube Analytics API v2**.
- **Drop Studio Screenshots:** Upload YouTube Studio or channel screenshots and extract subscribers, views, watch time, and video counts using **Llama 4 Scout** vision (`meta-llama/llama-4-scout-17b-16e-instruct`).
- **Actionable Breakdown & Charts:** Delivers a direct reality-check verdict, 4 Shorts ideas, 4 Long-form ideas, interactive **Recharts** visualizations, past audit history, and one-click **PDF export**.

### 2. Ideas Engine (`/ideas`)
- **Creator-Tuned Ideation:** Customize target country, audience segments, language (**Hinglish**, **Hindi**, or **English**), preferred video length (Shorts, Medium, Long-form), and content vibes (`mind-blowing`, `comedy`, `science`, `mystery`, `psychology`, `history`, `money`).
- **Channel-Aware Output:** Uses your latest channel metadata and recent upload titles so suggestions match your voice instead of generic filler.
- **Refresh & Bookmark:** Swap in fresh angles on demand and bookmark ideas to your personal library.

### 3. Hook Lab & Script Studio
- **5-Angle Hook Generator:** Generates 5 distinct cold-open hooks per idea (`Shock`, `Curiosity Gap`, `Relatable`, `Stat`, and `Absurd/Funny`) powered by **Gemini 2.5 Flash**.
- **Full Script Generation:** Writes conversational scripts tuned to target duration (word count scaled at ~150 WPM), approach (`straight-up`, `build-curiosity`, `educate`, `humor-first`), CTA, and language, structured into `HOOK`, `SCRIPT`, and `DIRECTION` blocks.
- **TipTap Rich-Text Editor & Exports:** Edit scripts inline with formatting, highlights, text colors, undo/redo, and export as **PDF** or copy spoken-only text.

### 4. Edit Section (Beat-by-Beat Post-Production Planner)
- **Script Ingestion:** Send a generated script straight from Script Studio, paste text, or upload `.txt` / `.pdf` scripts (parsed server-side with `pdf-parse`).
- **Style-Driven Timelines:** Pick an edit style (`Funny`, `Documentary`, `Explainer`, `Dramatic`, `Fast meme edit`), format (`Shorts` / `Long-form`), and language.
- **Actionable Beats & Asset Links:** Breaks the script into timestamped beats with visual suggestions, SFX cues, meme beats, on-screen captions, interactive progress checklists, PDF export, and direct search links for **YouTube Audio Library**, **Pexels**, **Pixabay**, **GIPHY**, and green-screen assets.

### 5. Profile & Saved Workspace (`/profile`)
- **Account Management:** JWT-authenticated accounts (`bcryptjs` password hashing) with profile name and password updates.
- **Saved Library & Audit Archive:** Browse, filter, copy, or delete saved ideas, scripts, and historical channel audits.
- **Dark & Light Themes:** Persisted theme toggle with custom motion atmosphere and responsive layout.

---

## 🛠 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 14 (App Router), React 18 |
| **Styling & UI** | Tailwind CSS, Framer Motion, Lucide React, Recharts |
| **Rich Text & Docs** | TipTap (`@tiptap/react`), `jspdf`, `pdf-parse` |
| **AI Providers** | Groq (`llama-4-scout-17b-16e-instruct`, `llama-3.3-70b-versatile`, `openai/gpt-oss-120b`), Google Gemini (`gemini-2.5-flash`), xAI Grok (optional for edit plans) |
| **Database & Auth** | MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `@react-oauth/google` |

---

## 📁 Project Structure

```text
├── app/
│   ├── page.js                  # Login page
│   ├── register/page.js         # Registration page
│   ├── dashboard/page.js        # Main audit & edit workspace
│   ├── ideas/page.js            # Tailored Ideas Engine
│   ├── profile/page.js          # Saved items & channel audit history
│   └── api/
│       ├── analyze/             # Vision-based screenshot channel audit
│       ├── analyze-oauth/       # YouTube Data & Analytics API channel audit
│       ├── generate-ideas/      # Vibe & niche-aware video idea generator
│       ├── refresh-ideas/       # Fresh idea batch generator
│       ├── generate-hooks/      # 5-angle cold-open hook generator
│       ├── generate-script/     # Full script + direction generator
│       ├── edit-plan/           # Beat-by-beat edit timeline & asset queries
│       ├── history/             # Past channel audits
│       ├── saved/               # CRUD for bookmarked ideas & scripts
│       └── auth/                # register, login, me, update
├── components/
│   ├── Dashboard.jsx            # Audit hub, charts, history & tab switcher
│   ├── IdeasPage.jsx            # Idea configuration & card workspace
│   ├── ScriptModal.jsx          # Hook selector, script studio & PDF export
│   ├── ScriptEditor.jsx         # TipTap rich-text script editor
│   ├── EditSection.jsx          # Beat planner, checklists & asset links
│   ├── ProfilePage.jsx          # Account settings & saved library
│   ├── AuthPage.jsx             # Auth UI
│   ├── providers/AuthProvider.jsx
│   └── ui/                      # Custom motion, cursor, theme & card primitives
└── lib/
    ├── db.js                    # Cached Mongoose connection
    ├── models.js                # User, Analysis, SavedItem schemas
    └── auth.js                  # JWT helpers & request auth guard
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- **MongoDB** (local instance or MongoDB Atlas connection string)
- API keys for **Groq** and **Google Gemini** (plus optional **xAI** and **Google OAuth Client ID** for live YouTube channel import)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/trishbatra/creator-lens.git
   cd creator-lens
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   Fill in your keys in `.env.local` (see [Environment Variables](#-environment-variables) below).

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

---

## 🔐 Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `MONGO_URI` | Yes | MongoDB connection string (defaults to `mongodb://localhost:27017/yt-analyzer`) |
| `JWT_SECRET` | Yes | Secret key used to sign and verify auth JWTs |
| `GROQ_API_KEY` | Yes | Groq API key for screenshot vision analysis, OAuth audits, idea generation, and edit-plan fallback |
| `GEMINI_API_KEY` | Yes | Google Gemini API key for hook and script generation (`gemini-2.5-flash`) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Client ID (required for **Connect YouTube** live channel import) |
| `XAI_API_KEY` | Optional | xAI API key for `/api/edit-plan` (automatically falls back to Groq if omitted) |
| `XAI_MODEL` | Optional | xAI model identifier (defaults to `grok-4.7`) |

---

## 📡 API Routes

All feature endpoints require a `Bearer <token>` header issued by `/api/auth/login` or `/api/auth/register`.

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Create a new user account |
| `/api/auth/login` | `POST` | Authenticate and receive a JWT |
| `/api/auth/me` | `GET` | Fetch current authenticated user |
| `/api/auth/update` | `PATCH` | Update user name or password |
| `/api/analyze` | `POST` | Analyze uploaded YouTube Studio screenshots |
| `/api/analyze-oauth` | `POST` | Fetch & analyze live YouTube channel + analytics data |
| `/api/history` | `GET` | Retrieve user's past channel analyses |
| `/api/generate-ideas` | `POST` | Generate customized Shorts & long-form video ideas |
| `/api/refresh-ideas` | `POST` | Generate a fresh set of non-duplicate ideas |
| `/api/generate-hooks` | `POST` | Generate 5 distinct cold-open hooks for a topic |
| `/api/generate-script` | `POST` | Generate a formatted script (`HOOK`, `SCRIPT`, `DIRECTION`) |
| `/api/edit-plan` | `POST` | Generate a timestamped edit plan from text or `.txt`/`.pdf` upload |
| `/api/saved` | `GET`, `POST`, `DELETE` | List, save, or remove bookmarked ideas & scripts |

---

<div align="center">

Built by [@trishbatra](https://github.com/trishbatra)

</div>
