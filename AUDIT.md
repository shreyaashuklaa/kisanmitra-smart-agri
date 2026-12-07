# KisanMitra — Audit Report

## 1. Global / UX / Accessibility
- **No i18n**: All UI strings are hardcoded in English. No Hindi, Marathi, Tamil, or Telugu support. Missing `Noto Sans Devanagari`, `Noto Sans Tamil`, `Noto Sans Telugu` fonts.
- **No Dark Theme**: Only light mode (`#FAF7F2` cream) exists. No theme toggle or system-preference support.
- **Low-literacy / Mobile UX**: Base font is default 16px, buttons are <52px, no text-size control (Normal / Large / Extra Large), no global voice input (STT) or read-aloud (TTS).
- **No Onboarding or Profile Page**: Users cannot edit their name, village/district, main crops, or preferred language after registration.
- **No PWA / Offline Support**: No service worker, manifest, or offline banner.

## 2. Page-by-Page Audit
- **Dashboard (`/`)**:
  - Weather card shows `"Set OPENWEATHER_API_KEY in .env..."` when key is missing, with no 5-day forecast or sample/demo fallback.
  - Missing "Today for you" actionable card, big icon shortcuts, today's mandi prices for the farmer's crops, upcoming scheme deadlines, and seasonal tip.
  - Uses jargon like "Diagnoses", "Pending", "Climate Risk".
- **Crop Disease (`/disease`)**:
  - Works end-to-end when `.keras` weights exist, and honestly reports when weights are missing.
  - Missing client-side image compression, upload progress indicator, low-confidence honest fallback, 3-step plain-language result layout, WhatsApp share, and read-aloud.
- **Livestock (`/livestock`)**:
  - Works end-to-end with symptom-based RandomForest.
  - Missing voice/read-aloud, 3-step plain-language result layout, and WhatsApp share.
- **Crop Planner (`/recommend`)**:
  - Works end-to-end, but lacks cost breakdown (seed, fertilizer, labor, irrigation), simple bar chart, and plain-language assumptions.
- **Marketplace (`/marketplace`)**:
  - Create listing, search, category filter, and buyer/farmer order flow work, but missing:
    - Edit & delete listing UI buttons for farmers
    - District filter
    - Dedicated Mandi Prices strip/view with price trend & "Good time to sell?" hint
- **Govt Schemes (`/schemes`)**:
  - Search & category filter work, but missing:
    - Filter by crop, state, farmer type
    - Interactive "Am I eligible?" checker (4-5 simple questions)
- **Ask Sahayak (`/chatbot`)**:
  - Currently a keyword-matching bot (`/api/chatbot/ask`) with EN/HI only.
  - Needs `/api/chat` with streaming LLM support (e.g. `ANTHROPIC_API_KEY` in `.env`), farmer context (profile, latest leaf check, latest crop plan, weather), photo attachment in chat, 5-language support, chat history persistence, floating chat button on every page, and 5-language rule-based fallback + rate limiting.
