import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SoundService } from '../../services/sound.service';
import { AuthService } from '../../services/auth.service';
import { OnlineSyncService } from '../../services/online-sync.service';

interface TicketCell {
  val: number | null;
  marked: boolean;
}

interface PlayerClaimStatus {
  early5: boolean;
  topLine: boolean;
  midLine: boolean;
  botLine: boolean;
  fullHouse: boolean;
}

@Component({
  selector: 'app-tambola',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center p-4 md:p-6 min-h-[calc(100vh-5rem)] bg-slate-50 text-slate-800 font-sans select-none pb-16">
      
      <!-- Tambola Header -->
      <div class="w-full max-w-6xl bg-white border border-slate-200/90 rounded-2xl p-6 mb-6 shadow-lg shadow-slate-200/50">
        <div class="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div class="flex items-center space-x-3">
            <div class="p-3 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200">
              <span class="text-2xl">🎟️</span>
            </div>
            <div>
              <h2 class="text-2xl font-black bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 bg-clip-text text-transparent">
                2-Player Tambola Housie Arena (Synced)
              </h2>
              <p class="text-xs text-slate-500 font-medium">
                Dual Synced Tickets: {{ p1Name() }} (Ticket 1) vs {{ p2Name() }} (Ticket 2)
              </p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <button
              (click)="callNextNumber(true)"
              [disabled]="drawnNumbers().length >= 90"
              class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-xs transition shadow-md shadow-amber-500/20 active:scale-95 disabled:opacity-50">
              📢 Call Number
            </button>
            <button
              (click)="toggleAutoCall()"
              class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition border border-slate-200">
              {{ isAutoCalling() ? '⏸ Pause Auto' : '▶ Auto Call (3s)' }}
            </button>
            <button
              (click)="resetGame(true)"
              class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition border border-slate-200">
              ↻ New Tickets
            </button>
          </div>
        </div>

        <!-- Room Live Status Badge -->
        @if (syncService.isConnected()) {
          <div class="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span>TAMBOLA SYNCED LIVE (Room: {{ syncService.roomCode() }})</span>
            </div>
            <span class="text-[10px] bg-white px-2 py-0.5 rounded-md border border-emerald-300">Tickets Synced Across Devices</span>
          </div>
        }

        <!-- Call Status & Scores -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white font-black text-3xl flex items-center justify-center shadow-lg shadow-amber-500/30 font-mono animate-bounce">
              {{ currentNumber() || '--' }}
            </div>
            <div>
              <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Latest Call</span>
              <span class="text-sm font-bold text-slate-700">Drawn: {{ drawnNumbers().length }} / 90</span>
            </div>
          </div>

          <!-- P1 Score -->
          <div class="bg-white p-3 rounded-xl border border-amber-200 flex items-center justify-between shadow-xs">
            <div>
              <span class="text-xs text-slate-400 font-bold uppercase block">🔴 {{ p1Name() }} (P1)</span>
              <span class="text-xl font-black text-amber-600 font-mono">{{ p1Score() }} Pts</span>
            </div>
            <span class="text-2xl">🎟️</span>
          </div>

          <!-- P2 Score -->
          <div class="bg-white p-3 rounded-xl border border-indigo-200 flex items-center justify-between shadow-xs">
            <div>
              <span class="text-xs text-slate-400 font-bold uppercase block">🔵 {{ p2Name() }} (P2)</span>
              <span class="text-xl font-black text-indigo-600 font-mono">{{ p2Score() }} Pts</span>
            </div>
            <span class="text-2xl">🎟️</span>
          </div>
        </div>
      </div>

      <!-- MAIN PLAYING AREA: 1-90 BOARD + TWO TICKETS -->
      <div class="w-full max-w-6xl flex flex-col gap-6">
        
        <!-- Official 1-90 Number Board -->
        <div class="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-lg shadow-slate-200/40">
          <h3 class="text-xs font-black text-slate-600 uppercase tracking-wider mb-3 flex items-center gap-2">
            <span>📊 Official 1-90 Number Board</span>
          </h3>

          <div class="grid grid-cols-10 gap-1.5 text-center">
            @for (num of allNumbers; track num) {
              <div
                [class.bg-gradient-to-tr]="isDrawn(num)"
                [class.from-amber-500]="isDrawn(num)"
                [class.to-orange-500]="isDrawn(num)"
                [class.text-white]="isDrawn(num)"
                [class.font-black]="isDrawn(num)"
                [class.shadow-sm]="isDrawn(num)"
                [class.bg-slate-100]="!isDrawn(num)"
                [class.text-slate-400]="!isDrawn(num)"
                [class.scale-110]="currentNumber() === num"
                [class.ring-2]="currentNumber() === num"
                [class.ring-amber-400]="currentNumber() === num"
                class="aspect-square rounded-xl text-xs md:text-sm flex items-center justify-center font-mono border border-slate-200/60 transition-all duration-200">
                {{ num }}
              </div>
            }
          </div>
        </div>

        <!-- DUAL TICKETS GRID (PLAYER 1 & PLAYER 2) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <!-- TICKET 1: PLAYER 1 (HEMU) -->
          <div class="bg-white border-4 border-amber-400 rounded-3xl p-5 shadow-xl shadow-amber-500/10 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3 border-b border-amber-100 pb-2">
                <div class="flex items-center gap-2">
                  <span class="w-3 h-3 rounded-full bg-amber-500 animate-pulse"></span>
                  <span class="text-sm font-black text-amber-900 uppercase tracking-wider">Ticket #1: {{ p1Name() }}</span>
                </div>
                <span class="text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">Player 1</span>
              </div>

              <!-- 3x9 Ticket Grid -->
              <div class="grid grid-cols-9 gap-1 bg-amber-50 p-2.5 rounded-2xl border border-amber-200 mb-4">
                @for (cell of p1FlatTicket(); track $index) {
                  <button
                    (click)="markCell(cell, 'p1', true)"
                    [disabled]="!cell.val"
                    [class.bg-gradient-to-tr]="cell.marked"
                    [class.from-amber-500]="cell.marked"
                    [class.to-orange-500]="cell.marked"
                    [class.text-white]="cell.marked"
                    [class.bg-white]="cell.val && !cell.marked"
                    [class.text-slate-900]="cell.val && !cell.marked"
                    [class.bg-amber-100\/40]="!cell.val"
                    class="aspect-square rounded-xl font-black text-xs md:text-base border border-amber-200 flex items-center justify-center transition-all active:scale-95 disabled:cursor-default">
                    {{ cell.val || '' }}
                  </button>
                }
              </div>
            </div>

            <!-- P1 Claims -->
            <div class="bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">{{ p1Name() }}'s Prize Claims</span>
              <div class="grid grid-cols-3 gap-1.5 text-xs font-bold mb-2">
                <button (click)="claimPrize('p1', 'early5', true)" [disabled]="p1Claims.early5" [class.bg-amber-500]="p1Claims.early5" [class.text-white]="p1Claims.early5" class="py-1.5 bg-white border border-slate-200 rounded-lg shadow-xs disabled:opacity-75">Early 5 (+100)</button>
                <button (click)="claimPrize('p1', 'topLine', true)" [disabled]="p1Claims.topLine" [class.bg-amber-500]="p1Claims.topLine" [class.text-white]="p1Claims.topLine" class="py-1.5 bg-white border border-slate-200 rounded-lg shadow-xs disabled:opacity-75">Top (+150)</button>
                <button (click)="claimPrize('p1', 'midLine', true)" [disabled]="p1Claims.midLine" [class.bg-amber-500]="p1Claims.midLine" [class.text-white]="p1Claims.midLine" class="py-1.5 bg-white border border-slate-200 rounded-lg shadow-xs disabled:opacity-75">Mid (+150)</button>
              </div>
              <div class="grid grid-cols-2 gap-1.5 text-xs font-bold">
                <button (click)="claimPrize('p1', 'botLine', true)" [disabled]="p1Claims.botLine" [class.bg-amber-500]="p1Claims.botLine" [class.text-white]="p1Claims.botLine" class="py-1.5 bg-white border border-slate-200 rounded-lg shadow-xs disabled:opacity-75">Bot Line (+150)</button>
                <button (click)="claimPrize('p1', 'fullHouse', true)" [disabled]="p1Claims.fullHouse" [class.bg-amber-500]="p1Claims.fullHouse" [class.text-white]="p1Claims.fullHouse" class="py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg shadow-xs disabled:opacity-75">🏆 Full House (+500)</button>
              </div>
            </div>
          </div>

          <!-- TICKET 2: PLAYER 2 (FRIEND) -->
          <div class="bg-white border-4 border-indigo-400 rounded-3xl p-5 shadow-xl shadow-indigo-500/10 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3 border-b border-indigo-100 pb-2">
                <div class="flex items-center gap-2">
                  <span class="w-3 h-3 rounded-full bg-indigo-500 animate-pulse"></span>
                  <span class="text-sm font-black text-indigo-900 uppercase tracking-wider">Ticket #2: {{ p2Name() }}</span>
                </div>
                <span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">Player 2 (Friend)</span>
              </div>

              <!-- 3x9 Ticket Grid -->
              <div class="grid grid-cols-9 gap-1 bg-indigo-50 p-2.5 rounded-2xl border border-indigo-200 mb-4">
                @for (cell of p2FlatTicket(); track $index) {
                  <button
                    (click)="markCell(cell, 'p2', true)"
                    [disabled]="!cell.val"
                    [class.bg-gradient-to-tr]="cell.marked"
                    [class.from-indigo-500]="cell.marked"
                    [class.to-purple-500]="cell.marked"
                    [class.text-white]="cell.marked"
                    [class.bg-white]="cell.val && !cell.marked"
                    [class.text-slate-900]="cell.val && !cell.marked"
                    [class.bg-indigo-100\/40]="!cell.val"
                    class="aspect-square rounded-xl font-black text-xs md:text-base border border-indigo-200 flex items-center justify-center transition-all active:scale-95 disabled:cursor-default">
                    {{ cell.val || '' }}
                  </button>
                }
              </div>
            </div>

            <!-- P2 Claims -->
            <div class="bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">{{ p2Name() }}'s Prize Claims</span>
              <div class="grid grid-cols-3 gap-1.5 text-xs font-bold mb-2">
                <button (click)="claimPrize('p2', 'early5', true)" [disabled]="p2Claims.early5" [class.bg-indigo-600]="p2Claims.early5" [class.text-white]="p2Claims.early5" class="py-1.5 bg-white border border-slate-200 rounded-lg shadow-xs disabled:opacity-75">Early 5 (+100)</button>
                <button (click)="claimPrize('p2', 'topLine', true)" [disabled]="p2Claims.topLine" [class.bg-indigo-600]="p2Claims.topLine" [class.text-white]="p2Claims.topLine" class="py-1.5 bg-white border border-slate-200 rounded-lg shadow-xs disabled:opacity-75">Top (+150)</button>
                <button (click)="claimPrize('p2', 'midLine', true)" [disabled]="p2Claims.midLine" [class.bg-indigo-600]="p2Claims.midLine" [class.text-white]="p2Claims.midLine" class="py-1.5 bg-white border border-slate-200 rounded-lg shadow-xs disabled:opacity-75">Mid (+150)</button>
              </div>
              <div class="grid grid-cols-2 gap-1.5 text-xs font-bold">
                <button (click)="claimPrize('p2', 'botLine', true)" [disabled]="p2Claims.botLine" [class.bg-indigo-600]="p2Claims.botLine" [class.text-white]="p2Claims.botLine" class="py-1.5 bg-white border border-slate-200 rounded-lg shadow-xs disabled:opacity-75">Bot Line (+150)</button>
                <button (click)="claimPrize('p2', 'fullHouse', true)" [disabled]="p2Claims.fullHouse" [class.bg-indigo-600]="p2Claims.fullHouse" [class.text-white]="p2Claims.fullHouse" class="py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg shadow-xs disabled:opacity-75">🏆 Full House (+500)</button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  `
})
export class TambolaComponent implements OnInit, OnDestroy {
  allNumbers = Array.from({ length: 90 }, (_, i) => i + 1);
  drawnNumbers = signal<number[]>([]);
  currentNumber = signal<number | null>(null);
  isAutoCalling = signal<boolean>(false);

  p1Name = signal<string>('Hemu');
  p2Name = signal<string>('Friend');

  p1Score = signal<number>(0);
  p2Score = signal<number>(0);

  p1Grid = signal<TicketCell[][]>([]);
  p1FlatTicket = signal<TicketCell[]>([]);

  p2Grid = signal<TicketCell[][]>([]);
  p2FlatTicket = signal<TicketCell[]>([]);

  p1Claims: PlayerClaimStatus = { early5: false, topLine: false, midLine: false, botLine: false, fullHouse: false };
  p2Claims: PlayerClaimStatus = { early5: false, topLine: false, midLine: false, botLine: false, fullHouse: false };

  private autoInterval: any = null;

  constructor(
    public soundService: SoundService,
    public authService: AuthService,
    public syncService: OnlineSyncService
  ) {}

  ngOnInit() {
    const user = this.authService.currentUser();
    if (user.username) this.p1Name.set(user.username);
    if (user.friendName) this.p2Name.set(user.friendName);

    this.resetGame(false);

    // Listen to Peer online sync messages
    this.syncService.onMessage((msg) => {
      if (msg.type === 'TAMBOLA_INIT') {
        this.applyInitFromPeer(msg.data);
      } else if (msg.type === 'TAMBOLA_CALL') {
        this.applyCallFromPeer(msg.data.number);
      } else if (msg.type === 'TAMBOLA_MARK') {
        this.applyMarkFromPeer(msg.data.val, msg.data.player);
      } else if (msg.type === 'TAMBOLA_CLAIM') {
        this.applyClaimFromPeer(msg.data.player, msg.data.type);
      }
    });

    // If host, broadcast initial tickets to joined peer
    if (this.syncService.isHost() && this.syncService.isConnected()) {
      this.broadcastInit();
    }
  }

  ngOnDestroy() {
    this.stopAutoCall();
  }

  resetGame(broadcast: boolean = true) {
    this.stopAutoCall();
    this.drawnNumbers.set([]);
    this.currentNumber.set(null);
    this.p1Score.set(0);
    this.p2Score.set(0);

    this.p1Claims = { early5: false, topLine: false, midLine: false, botLine: false, fullHouse: false };
    this.p2Claims = { early5: false, topLine: false, midLine: false, botLine: false, fullHouse: false };

    const t1 = this.generateSingleTicket();
    this.p1Grid.set(t1);
    this.p1FlatTicket.set(t1.flat());

    const t2 = this.generateSingleTicket();
    this.p2Grid.set(t2);
    this.p2FlatTicket.set(t2.flat());

    if (broadcast && this.syncService.isConnected()) {
      this.broadcastInit();
    }
  }

  broadcastInit() {
    this.syncService.broadcast('TAMBOLA_INIT', {
      p1Flat: this.p1FlatTicket(),
      p2Flat: this.p2FlatTicket(),
      p1Grid: this.p1Grid(),
      p2Grid: this.p2Grid(),
      p1Name: this.p1Name(),
      p2Name: this.p2Name()
    });
  }

  applyInitFromPeer(data: any) {
    if (data.p1Flat) this.p1FlatTicket.set(data.p1Flat);
    if (data.p2Flat) this.p2FlatTicket.set(data.p2Flat);
    if (data.p1Grid) this.p1Grid.set(data.p1Grid);
    if (data.p2Grid) this.p2Grid.set(data.p2Grid);
    if (data.p1Name) this.p1Name.set(data.p1Name);
    if (data.p2Name) this.p2Name.set(data.p2Name);

    this.drawnNumbers.set([]);
    this.currentNumber.set(null);
  }

  generateSingleTicket(): TicketCell[][] {
    const grid: TicketCell[][] = Array.from({ length: 3 }, () =>
      Array.from({ length: 9 }, () => ({ val: null, marked: false }))
    );

    for (let r = 0; r < 3; r++) {
      const colIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5).slice(0, 5);
      colIndices.sort((a, b) => a - b);

      for (const col of colIndices) {
        const min = col * 10 + 1;
        const max = col === 8 ? 90 : (col + 1) * 10;
        let num = Math.floor(Math.random() * (max - min + 1)) + min;
        grid[r][col] = { val: num, marked: false };
      }
    }

    return grid;
  }

  callNextNumber(broadcast: boolean = true) {
    const drawn = this.drawnNumbers();
    if (drawn.length >= 90) {
      this.stopAutoCall();
      return;
    }

    const available = this.allNumbers.filter(n => !drawn.includes(n));
    const next = available[Math.floor(Math.random() * available.length)];

    this.drawnNumbers.update(arr => [...arr, next]);
    this.currentNumber.set(next);
    this.soundService.playEat();

    if (broadcast && this.syncService.isConnected()) {
      this.syncService.broadcast('TAMBOLA_CALL', { number: next });
    }
  }

  applyCallFromPeer(num: number) {
    if (!this.drawnNumbers().includes(num)) {
      this.drawnNumbers.update(arr => [...arr, num]);
      this.currentNumber.set(num);
      this.soundService.playEat();
    }
  }

  toggleAutoCall() {
    this.isAutoCalling.update(a => !a);
    if (this.isAutoCalling()) {
      this.autoInterval = setInterval(() => this.callNextNumber(true), 3000);
    } else {
      this.stopAutoCall();
    }
  }

  stopAutoCall() {
    if (this.autoInterval) {
      clearInterval(this.autoInterval);
      this.autoInterval = null;
    }
    this.isAutoCalling.set(false);
  }

  isDrawn(num: number): boolean {
    return this.drawnNumbers().includes(num);
  }

  markCell(cell: TicketCell, player: 'p1' | 'p2', broadcast: boolean = true) {
    if (!cell.val) return;
    this.soundService.playClick();
    cell.marked = !cell.marked;

    if (player === 'p1') {
      this.p1FlatTicket.set([...this.p1FlatTicket()]);
    } else {
      this.p2FlatTicket.set([...this.p2FlatTicket()]);
    }

    if (broadcast && this.syncService.isConnected()) {
      this.syncService.broadcast('TAMBOLA_MARK', { val: cell.val, player });
    }
  }

  applyMarkFromPeer(val: number, player: 'p1' | 'p2') {
    const list = player === 'p1' ? this.p1FlatTicket() : this.p2FlatTicket();
    const cell = list.find(c => c.val === val);
    if (cell) {
      cell.marked = !cell.marked;
      if (player === 'p1') this.p1FlatTicket.set([...this.p1FlatTicket()]);
      else this.p2FlatTicket.set([...this.p2FlatTicket()]);
    }
  }

  claimPrize(player: 'p1' | 'p2', type: 'early5' | 'topLine' | 'midLine' | 'botLine' | 'fullHouse', broadcast: boolean = true) {
    const grid = player === 'p1' ? this.p1Grid() : this.p2Grid();
    const flat = player === 'p1' ? this.p1FlatTicket() : this.p2FlatTicket();
    const claims = player === 'p1' ? this.p1Claims : this.p2Claims;
    const drawn = this.drawnNumbers();

    const isMarkedValid = (c: TicketCell) => c.val !== null && c.marked && drawn.includes(c.val);

    let valid = false;
    let points = 0;

    if (type === 'early5') {
      const totalMarked = flat.filter(c => isMarkedValid(c)).length;
      if (totalMarked >= 5) {
        valid = true;
        points = 100;
        claims.early5 = true;
      }
    } else if (type === 'topLine') {
      if (grid[0].every(c => c.val === null || isMarkedValid(c))) {
        valid = true;
        points = 150;
        claims.topLine = true;
      }
    } else if (type === 'midLine') {
      if (grid[1].every(c => c.val === null || isMarkedValid(c))) {
        valid = true;
        points = 150;
        claims.midLine = true;
      }
    } else if (type === 'botLine') {
      if (grid[2].every(c => c.val === null || isMarkedValid(c))) {
        valid = true;
        points = 150;
        claims.botLine = true;
      }
    } else if (type === 'fullHouse') {
      if (flat.every(c => c.val === null || isMarkedValid(c))) {
        valid = true;
        points = 500;
        claims.fullHouse = true;
      }
    }

    if (valid) {
      if (player === 'p1') {
        this.p1Score.update(s => s + points);
        this.authService.updateScore('tambola', points);
      } else {
        this.p2Score.update(s => s + points);
      }
      this.soundService.playWin();

      if (broadcast && this.syncService.isConnected()) {
        this.syncService.broadcast('TAMBOLA_CLAIM', { player, type });
      }
    } else {
      this.soundService.playGameOver();
    }
  }

  applyClaimFromPeer(player: 'p1' | 'p2', type: 'early5' | 'topLine' | 'midLine' | 'botLine' | 'fullHouse') {
    this.claimPrize(player, type, false);
  }
}
