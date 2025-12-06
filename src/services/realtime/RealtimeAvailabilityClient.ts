import { AvailabilitySlot } from '../../domain/entities/ParentProfile';

export type AvailabilityListener = (slots: AvailabilitySlot[]) => void;

/**
 * Wraps the browser/WebSocket API so we can swap to native modules (e.g.
 * Hermes sockets) without touching domain logic. Keeps outbound data limited
 * to slot metadata for GDPR compliance.
 */
export class RealtimeAvailabilityClient {
  private socket?: WebSocket;
  private listeners: Set<AvailabilityListener> = new Set();

  constructor(private readonly url: string) {}

  connect() {
    if (this.socket) {
      return;
    }

    this.socket = new WebSocket(this.url);
    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as AvailabilitySlot[];
        this.listeners.forEach((listener) => listener(data));
      } catch {
        // Ignore malformed payloads; server should enforce schema.
      }
    };

    this.socket.onerror = () => this.disconnect();
  }

  disconnect() {
    this.socket?.close();
    this.socket = undefined;
  }

  subscribe(listener: AvailabilityListener) {
    this.listeners.add(listener);
    this.connect();

    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.disconnect();
      }
    };
  }
}
