# EchoMap Architecture

EchoMap follows **Hexagonal Architecture (Ports & Adapters)** across a unified frontend and backend TypeScript monorepo. Pure domain logic (`core`, `ports`, `geo-engine`, `audio-engine`, `quest-engine`, `domain-services`) runs identically inside `apps/api` in production and directly inside `apps/web` during zero-network offline testing.
