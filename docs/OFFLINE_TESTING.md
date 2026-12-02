# Offline Testing Guide

Every EchoMap feature runs with zero internet access:
1. `OfflineNetworkGuard` blocks outbound `fetch` calls.
2. `SyntheticOfflineRecorder` produces real playable PCM WAV clips without a microphone.
3. `SimulatedLocationProvider` + `WalkingRoutePlayer` simulate walking along Salford Quays waypoints.
4. `apps/api/src/router.ts` runs in-process inside Vitest, wired directly to `EchoMapHttpClient` with zero sockets.
