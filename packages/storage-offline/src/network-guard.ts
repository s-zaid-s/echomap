import { DomainError } from '@echomap/core';

export class OfflineNetworkGuard {
  private active = false;
  private originalFetch: typeof globalThis.fetch | undefined;

  public install(): void {
    if (this.active) return;
    this.originalFetch = globalThis.fetch;
    globalThis.fetch = (() => {
      throw new DomainError(
        'OFFLINE_NETWORK_BLOCKED',
        'Outbound network calls are blocked whilst running in EchoMap Offline Test Mode.'
      );
    }) as typeof globalThis.fetch;
    this.active = true;
  }

  public uninstall(): void {
    if (!this.active) return;
    if (this.originalFetch) globalThis.fetch = this.originalFetch;
    this.active = false;
  }

  public isActive(): boolean {
    return this.active;
  }
}
