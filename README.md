# EchoMap — Location Voicenotes, Audio Quests & Abroad Drops

**EchoMap** is a full-stack TypeScript and React monorepo where people record short voicenotes and pin them to real-world coordinates across four categories (**Just Chit-Chat**, **PSA**, **Stories**, and **Promotions**). Anyone walking into that area receives those voicenotes and can listen immediately. It also includes **Audio Quests & Adventures** (scattered multi-stop voice trails with riddles and Hotter/Colder radar) and **Abroad Drops** (anonymous voicenotes sent to random strangers in other countries).

This starter codebase contains **1,650+ lines of clean, SOLID TypeScript/TSX** across 11 workspaces (both frontend and backend), playable offline WAV synthesis, a walking route simulator, an in-process REST API router + matching HTTP client, and a **100-ticket plain-English `roadmap.md`**.

## Monorepo Workspaces

- `@echomap/core` — Domain entities, branded IDs, strict validation, and events.
- `@echomap/ports` — Segregated repository, geo, audio, location, category policy, and client interfaces.
- `@echomap/geo-engine` — Haversine distance, compass bearings, pure geohashing, and hysteresis geofence tracker.
- `@echomap/audio-engine` — Audio validation, waveform peaks, playable offline PCM WAV synthesis, and hands-free walking queue.
- `@echomap/quest-engine` — Sequential/open quest evaluator, riddle checker, and Hotter/Colder proximity radar.
- `@echomap/storage-offline` — In-memory stores, audio vault, virtual GPS walker, route player, demo world seeder, and network guard.
- `@echomap/domain-services` — Category policies, voicenote discovery, quests, abroad matching, and moderation quarantine.
- `@echomap/client` — Dual-mode SDK (`createOfflineEchoMapClient` and full `EchoMapHttpClient`).
- `@echomap/ui-components` — Stateless React components for discovery, dropping notes, quests, abroad drops, and offline sandbox controls.
- `apps/api` — Node.js TypeScript REST API (`createApiRouter` testable in-process offline + HTTP server entrypoint).
- `apps/web` — Offline-first React + Vite web application with tabbed workflows and sandbox controls.
