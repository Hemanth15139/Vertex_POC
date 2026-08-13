import { Injectable, signal } from '@angular/core';

export interface SyncMessage {
  type: string;
  sender: string;
  data: any;
}

declare global {
  interface Window {
    Peer: any;
  }
}

@Injectable({
  providedIn: 'root',
})
export class OnlineSyncService {
  private peer: any = null;
  private connection: any = null;

  isConnected = signal<boolean>(false);
  isHost = signal<boolean>(false);
  roomCode = signal<string>('');
  connectionStatus = signal<string>('Disconnected');

  private listeners: Array<(msg: SyncMessage) => void> = [];

  constructor() {
    this.loadPeerJsScript();
  }

  private loadPeerJsScript(): Promise<void> {
    return new Promise((resolve) => {
      if (window.Peer) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
      script.onload = () => resolve();
      script.onerror = () => resolve();
      document.head.appendChild(script);
    });
  }

  async createRoom(customCode: string, hostName: string): Promise<string> {
    await this.loadPeerJsScript();
    const cleanCode = customCode.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    const fullPeerId = `vertex_room_${cleanCode}`;
    this.roomCode.set(cleanCode);

    if (this.peer) this.peer.destroy();

    try {
      this.peer = new window.Peer(fullPeerId);
    } catch (e) {
      this.peer = new window.Peer();
    }

    return new Promise((resolve) => {
      this.peer.on('open', (id: string) => {
        this.isHost.set(true);
        this.connectionStatus.set(`Room Created! Waiting for friend to join (Code: ${cleanCode})`);
        resolve(cleanCode);
      });

      this.peer.on('connection', (conn: any) => {
        this.connection = conn;
        this.setupConnection(conn, hostName);
      });

      this.peer.on('error', (err: any) => {
        this.connectionStatus.set(`Connection notice: ${err.type || err}`);
      });
    });
  }

  async joinRoom(customCode: string, guestName: string): Promise<boolean> {
    await this.loadPeerJsScript();
    const cleanCode = customCode.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    const targetPeerId = `vertex_room_${cleanCode}`;
    this.roomCode.set(cleanCode);

    if (this.peer) this.peer.destroy();

    this.peer = new window.Peer();

    return new Promise((resolve) => {
      this.peer.on('open', () => {
        const conn = this.peer.connect(targetPeerId);
        this.connection = conn;

        conn.on('open', () => {
          this.isHost.set(false);
          this.setupConnection(conn, guestName);
          resolve(true);
        });

        conn.on('error', () => {
          this.connectionStatus.set('Failed to connect to room. Make sure host created room!');
          resolve(false);
        });
      });
    });
  }

  private setupConnection(conn: any, myName: string) {
    this.isConnected.set(true);
    this.connectionStatus.set(`Connected in Live Room: ${this.roomCode()}`);

    conn.on('data', (data: SyncMessage) => {
      this.listeners.forEach(fn => fn(data));
    });

    conn.on('close', () => {
      this.isConnected.set(false);
      this.connectionStatus.set('Friend disconnected.');
    });

    // Send initial greeting
    this.broadcast('PLAYER_JOINED', { name: myName });
  }

  broadcast(type: string, data: any) {
    if (this.connection && this.isConnected()) {
      const msg: SyncMessage = {
        type,
        sender: this.roomCode(),
        data,
      };
      this.connection.send(msg);
    }
  }

  onMessage(callback: (msg: SyncMessage) => void) {
    this.listeners.push(callback);
  }

  disconnect() {
    if (this.peer) this.peer.destroy();
    this.isConnected.set(false);
    this.connectionStatus.set('Disconnected');
    this.listeners = [];
  }
}
