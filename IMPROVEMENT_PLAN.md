# Improvement Plan

1. **Theme & i18n Foundation**:
   - Add CSS variables in `index.css` for Light (cream/leaf/turmeric) and Dark (warm charcoal-brown `#1C1714`, surface `#26201C`, soft cream text `#F5EFE6`, leaf/turmeric accents).
   - Install `i18next` and `react-i18next`. Create `frontend/src/i18n/{en,hi,mr,ta,te}.json` with natural, farmer-friendly translations.
   - Load `Noto Sans Devanagari`, `Noto Sans Tamil`, `Noto Sans Telugu` in `index.html`.
   - Add `ThemeContext` (light/dark/system) and `TextSizeContext` (normal/large/xl) + top bar controls.
2. **Backend Upgrades**:
   - Add `crops` field to `User` model + `PUT /api/auth/profile` endpoint.
   - Add `lang` support to `/api/disease`, `/api/livestock`, `/api/recommend`, `/api/schemes` so advice/results come back in `en|hi|mr|ta|te`.
   - Upgrade `/api/dashboard/summary` with 5-day forecast (or clearly labeled demo data when `OPENWEATHER_API_KEY` is missing), mandi prices, scheme deadlines, and seasonal tip.
   - Add `GET /api/mandi/prices` with seeded Indian mandi prices, trend, and "Good time to sell?" hint.
   - Add `/api/chat` (streaming SSE with `ANTHROPIC_API_KEY` + context injection + 5-language rule-based fallback + rate limiting) and `ChatMessage` history table.
3. **Frontend Upgrades**:
   - Redesign `AppShell` (top bar with language, theme, text size, profile link; mobile 5-item bottom nav; floating Sahayak button).
   - Redesign `Dashboard` ("Today for you" card, big icon shortcuts, 5-day weather, mandi prices, scheme deadlines, seasonal tip).
   - Add `Profile` page & first-time `OnboardingModal`.
   - Upgrade `CropDisease`, `Livestock`, `Recommendations`, `Marketplace` (edit/delete/district filter), `Schemes` (eligibility checker), and `Chatbot` (`/sahayak` + floating widget).
   - Add PWA `manifest.json`, service worker (`sw.js`), and offline banner.
4. **Testing**:
   - Expand `pytest` suite for profile, mandi, chat, and schemes.
   - Test all 5 languages x 2 themes at desktop and 360px mobile in the browser.
