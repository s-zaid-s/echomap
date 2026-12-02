# SOLID Principles in EchoMap

- **SRP:** Dedicated packages and services separate geo math, audio processing, quest progression, category validation, moderation, and UI presentation.
- **OCP:** `DEFAULT_CATEGORY_POLICIES`, `IEchoMapClient`, `ILocationProvider`, and `IAudioVault` let new rules or cloud adapters plug in without editing core workflows.
- **LSP:** `EchoMapHttpClient` and `createOfflineEchoMapClient()` honour the exact same `IEchoMapClient` contract and pass shared contract tests.
- **ISP:** Narrow ports (`IVoiceNoteRepository`, `IModerationRepository`, `IGeoEngine`, `IClock`) keep every service loosely coupled.
- **DIP:** All high-level services, the REST router, and React views depend strictly on `@echomap/ports` and `@echomap/core`.
