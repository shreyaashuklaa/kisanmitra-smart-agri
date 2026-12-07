# UI Polish Audit — KisanMitra

## What Currently Feels Flat or Inconsistent
1. **No Motion / Depth Token System:** Shadows are generic (`shadow-sm`, `shadow-md`) without warm brown-tinted resting/raised/floating levels or consistent `150ms / 250ms / 400ms` timing tokens.
2. **No `Reduce motion` Setting:** Respects neither `prefers-reduced-motion` nor a user-togglable Reduce Motion switch.
3. **Static Numbers & Skeletons:** Dashboard stats and planner numbers appear abruptly; skeletons use basic `animate-pulse` instead of a smooth shimmer.
4. **Sidebar & Top Bar:** Sidebar cannot collapse to an icon-only rail on desktop; top bar doesn't show a scroll shadow or current page title; no "scroll to top" button.
5. **Dashboard:** Weather card lacks a subtle time-of-day sky tint and animated weather icon; 5-day forecast tiles don't snap-scroll on mobile; stat cards aren't clickable; mandi rows lack trend arrows.
6. **Leaf Check & Chatbot:** Leaf Check lacks a drag-and-drop highlight and scanning-line animation while analyzing; Sahayak lacks a 3-dot typing indicator and pulsing mic ring.
