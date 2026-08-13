import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SoundService } from '../../services/sound.service';
import { AuthService } from '../../services/auth.service';
import { OnlineSyncService } from '../../services/online-sync.service';

export type LudoColor = 'red' | 'yellow';

export interface LudoToken {
  id: number;
  color: LudoColor;
  step: number;
  isHome: boolean;
}

@Component({
  selector: 'app-ludo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center p-4 md:p-6 min-h-[calc(100vh-5rem)] bg-slate-50 text-slate-800 font-sans select-none pb-16">
      
      <!-- Ludo Header -->
      <div class="w-full max-w-4xl bg-white border border-slate-200/90 rounded-2xl p-6 mb-6 shadow-lg shadow-slate-200/50">
        <div class="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div class="flex items-center space-x-3">
            <div class="p-3 rounded-2xl bg-red-50 text-red-600 border border-red-200">
              <span class="text-2xl">🎲</span>
            </div>
            <div>
              <h2 class="text-2xl font-black bg-gradient-to-r from-red-600 via-amber-600 to-yellow-600 bg-clip-text text-transparent">
                Original Ludo Board Match (Live Online)
              </h2>
              <p class="text-xs text-slate-500 font-medium">
                {{ authService.currentUser().username }} (Red 🔴) vs {{ authService.currentUser().friendName || 'Friend' }} (Yellow 🟡)
              </p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <button
              (click)="resetGame(true)"
              class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition border border-slate-200">
              ↻ Restart Match
            </button>
          </div>
        </div>

        <!-- Room Live Status Badge -->
        @if (syncService.isConnected()) {
          <div class="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span>LIVE ONLINE SYNC ACTIVE (Room: {{ syncService.roomCode() }})</span>
            </div>
            <span class="text-[10px] bg-white px-2 py-0.5 rounded-md border border-emerald-300">Cross-Location Connected</span>
          </div>
        }

        <!-- Turn & Dice Controller Bar -->
        <div class="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-200 flex-wrap gap-4">
          <div class="flex items-center gap-4">
            <!-- 3D Rolling Dice -->
            <button
              (click)="rollDice(true)"
              [disabled]="isRolling() || (diceValue() !== null && hasPlayableMove())"
              [class.animate-spin]="isRolling()"
              [class.bg-red-500]="currentTurn() === 'red'"
              [class.bg-yellow-500]="currentTurn() === 'yellow'"
              class="w-16 h-16 rounded-2xl text-white font-black text-3xl flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-60 font-mono border-2 border-white">
              {{ diceValue() !== null ? diceValue() : '🎲' }}
            </button>

            <div>
              <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Turn Indicator</span>
              <span
                [class.text-red-600]="currentTurn() === 'red'"
                [class.text-amber-600]="currentTurn() === 'yellow'"
                class="text-lg font-black uppercase tracking-wide">
                {{ currentTurn() === 'red' ? authService.currentUser().username + ' (Red 🔴)' : (authService.currentUser().friendName || 'Friend') + ' (Yellow 🟡)' }}
              </span>
              <p class="text-xs text-slate-500 mt-0.5">
                {{ diceValue() === null ? 'Roll the dice!' : (hasPlayableMove() ? 'Select a token to move!' : 'No valid moves available!') }}
              </p>
            </div>
          </div>

          <!-- Total Score -->
          <div class="text-right">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Ludo Wins</span>
            <span class="text-2xl font-black text-red-600 font-mono">{{ wins() }} Matches</span>
          </div>
        </div>
      </div>

      <!-- AUTHENTIC 15x15 LUDO BOARD -->
      <div class="relative w-full max-w-xl bg-white border-8 border-slate-800 rounded-3xl p-2 md:p-3 shadow-2xl shadow-slate-400/50">
        
        <div class="grid grid-cols-15 grid-rows-15 aspect-square border-2 border-slate-800 bg-white relative rounded-2xl overflow-hidden">
          
          <!-- TOP-LEFT: RED BASE HOME -->
          <div class="col-span-6 row-span-6 bg-red-600 p-4 border-2 border-slate-800 flex items-center justify-center relative">
            <div class="w-full h-full bg-white rounded-2xl p-3 grid grid-cols-2 gap-3 border-4 border-red-700 shadow-inner">
              @for (token of redTokens(); track token.id) {
                @if (token.step === 0) {
                  <button
                    (click)="selectToken(token, true)"
                    [disabled]="currentTurn() !== 'red' || diceValue() !== 6"
                    [class.ring-4]="currentTurn() === 'red' && diceValue() === 6"
                    [class.ring-amber-400]="currentTurn() === 'red' && diceValue() === 6"
                    class="w-full h-full rounded-full bg-red-600 border-2 border-white shadow-md flex items-center justify-center text-white font-black text-xs hover:scale-110 active:scale-95 transition-all disabled:opacity-70">
                    🔴
                  </button>
                } @else {
                  <div class="w-full h-full rounded-full bg-red-100 border border-dashed border-red-300"></div>
                }
              }
            </div>
            <span class="absolute bottom-1 text-[9px] font-black text-white uppercase tracking-widest">{{ authService.currentUser().username }}</span>
          </div>

          <!-- TOP-CENTER -->
          <div class="col-span-3 row-span-6 bg-slate-100 border-x-2 border-slate-800 grid grid-cols-3 grid-rows-6 text-center text-[9px] font-bold">
            @for (idx of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]; track idx) {
              <div
                [class.bg-emerald-500]="idx % 3 === 2 && idx > 3"
                [class.text-white]="idx % 3 === 2 && idx > 3"
                class="border border-slate-300 flex items-center justify-center font-mono">
                {{ idx === 5 ? '★' : '' }}
              </div>
            }
          </div>

          <!-- TOP-RIGHT: GREEN BASE -->
          <div class="col-span-6 row-span-6 bg-emerald-600 p-4 border-2 border-slate-800 flex items-center justify-center relative">
            <div class="w-full h-full bg-white rounded-2xl p-3 grid grid-cols-2 gap-3 border-4 border-emerald-700 shadow-inner">
              <div class="w-full h-full rounded-full bg-emerald-600 border-2 border-white shadow-md flex items-center justify-center text-white font-black text-xs">🟢</div>
              <div class="w-full h-full rounded-full bg-emerald-600 border-2 border-white shadow-md flex items-center justify-center text-white font-black text-xs">🟢</div>
              <div class="w-full h-full rounded-full bg-emerald-600 border-2 border-white shadow-md flex items-center justify-center text-white font-black text-xs">🟢</div>
              <div class="w-full h-full rounded-full bg-emerald-600 border-2 border-white shadow-md flex items-center justify-center text-white font-black text-xs">🟢</div>
            </div>
            <span class="absolute bottom-1 text-[9px] font-black text-white uppercase tracking-widest">GREEN</span>
          </div>

          <!-- MIDDLE-LEFT -->
          <div class="col-span-6 row-span-3 bg-slate-100 border-y-2 border-slate-800 grid grid-cols-6 grid-rows-3 text-center text-[9px] font-bold">
            @for (idx of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]; track idx) {
              <div
                [class.bg-red-500]="idx > 6 && idx < 12"
                [class.text-white]="idx > 6 && idx < 12"
                class="border border-slate-300 flex items-center justify-center font-mono">
                {{ idx === 8 ? '★' : '' }}
              </div>
            }
          </div>

          <!-- CENTER HOME TROPHY -->
          <div class="col-span-3 row-span-3 bg-gradient-to-tr from-red-500 via-amber-400 to-yellow-500 border-2 border-slate-800 flex flex-col items-center justify-center p-2 shadow-inner">
            <span class="text-3xl animate-bounce">🏆</span>
            <span class="text-[9px] font-black text-slate-900 uppercase tracking-widest">HOME</span>
          </div>

          <!-- MIDDLE-RIGHT -->
          <div class="col-span-6 row-span-3 bg-slate-100 border-y-2 border-slate-800 grid grid-cols-6 grid-rows-3 text-center text-[9px] font-bold">
            @for (idx of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]; track idx) {
              <div
                [class.bg-yellow-400]="idx > 6 && idx < 12"
                [class.text-slate-900]="idx > 6 && idx < 12"
                class="border border-slate-300 flex items-center justify-center font-mono">
                {{ idx === 11 ? '★' : '' }}
              </div>
            }
          </div>

          <!-- BOTTOM-LEFT: BLUE BASE -->
          <div class="col-span-6 row-span-6 bg-blue-600 p-4 border-2 border-slate-800 flex items-center justify-center relative">
            <div class="w-full h-full bg-white rounded-2xl p-3 grid grid-cols-2 gap-3 border-4 border-blue-700 opacity-60">
              <div class="w-full h-full rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white font-black text-xs">🔵</div>
              <div class="w-full h-full rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white font-black text-xs">🔵</div>
              <div class="w-full h-full rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white font-black text-xs">🔵</div>
              <div class="w-full h-full rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white font-black text-xs">🔵</div>
            </div>
            <span class="absolute bottom-1 text-[9px] font-black text-white uppercase tracking-widest">BLUE</span>
          </div>

          <!-- BOTTOM-CENTER -->
          <div class="col-span-3 row-span-6 bg-slate-100 border-x-2 border-slate-800 grid grid-cols-3 grid-rows-6 text-center text-[9px] font-bold">
            @for (idx of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]; track idx) {
              <div
                [class.bg-blue-500]="idx % 3 === 2 && idx < 16"
                [class.text-white]="idx % 3 === 2 && idx < 16"
                class="border border-slate-300 flex items-center justify-center font-mono">
                {{ idx === 14 ? '★' : '' }}
              </div>
            }
          </div>

          <!-- BOTTOM-RIGHT: YELLOW BASE HOME -->
          <div class="col-span-6 row-span-6 bg-yellow-400 p-4 border-2 border-slate-800 flex items-center justify-center relative">
            <div class="w-full h-full bg-white rounded-2xl p-3 grid grid-cols-2 gap-3 border-4 border-yellow-600 shadow-inner">
              @for (token of yellowTokens(); track token.id) {
                @if (token.step === 0) {
                  <button
                    (click)="selectToken(token, true)"
                    [disabled]="currentTurn() !== 'yellow' || diceValue() !== 6"
                    [class.ring-4]="currentTurn() === 'yellow' && diceValue() === 6"
                    [class.ring-amber-600]="currentTurn() === 'yellow' && diceValue() === 6"
                    class="w-full h-full rounded-full bg-yellow-400 border-2 border-white shadow-md flex items-center justify-center text-slate-900 font-black text-xs hover:scale-110 active:scale-95 transition-all disabled:opacity-70">
                    🟡
                  </button>
                } @else {
                  <div class="w-full h-full rounded-full bg-yellow-100 border border-dashed border-yellow-300"></div>
                }
              }
            </div>
            <span class="absolute bottom-1 text-[9px] font-black text-slate-900 uppercase tracking-widest">{{ authService.currentUser().friendName || 'Friend' }}</span>
          </div>

        </div>

        <!-- Active Board Tokens Status Drawer -->
        <div class="mt-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <h4 class="text-xs font-black text-slate-700 uppercase tracking-wider mb-2">Active Tokens on Track</h4>
          
          <div class="grid grid-cols-2 gap-4 text-xs font-bold">
            <!-- Red Tokens -->
            <div class="bg-red-50 p-2.5 rounded-xl border border-red-200">
              <span class="text-red-700 block mb-1">🔴 {{ authService.currentUser().username }}:</span>
              <div class="flex flex-wrap gap-1.5">
                @for (token of redTokens(); track token.id) {
                  <button
                    (click)="selectToken(token, true)"
                    [disabled]="currentTurn() !== 'red' || !canMoveToken(token)"
                    [class.opacity-40]="token.step === 0 || token.isHome"
                    [class.ring-2]="currentTurn() === 'red' && canMoveToken(token)"
                    [class.ring-red-500]="currentTurn() === 'red' && canMoveToken(token)"
                    class="px-2 py-1 bg-red-600 text-white rounded-lg text-[11px] font-mono shadow-xs disabled:cursor-default">
                    T{{ token.id }}: {{ token.isHome ? 'HOME 🏆' : (token.step === 0 ? 'Base' : 'Step ' + token.step) }}
                  </button>
                }
              </div>
            </div>

            <!-- Yellow Tokens -->
            <div class="bg-yellow-50 p-2.5 rounded-xl border border-yellow-200">
              <span class="text-yellow-800 block mb-1">🟡 {{ authService.currentUser().friendName || 'Friend' }}:</span>
              <div class="flex flex-wrap gap-1.5">
                @for (token of yellowTokens(); track token.id) {
                  <button
                    (click)="selectToken(token, true)"
                    [disabled]="currentTurn() !== 'yellow' || !canMoveToken(token)"
                    [class.opacity-40]="token.step === 0 || token.isHome"
                    [class.ring-2]="currentTurn() === 'yellow' && canMoveToken(token)"
                    [class.ring-yellow-600]="currentTurn() === 'yellow' && canMoveToken(token)"
                    class="px-2 py-1 bg-yellow-400 text-slate-900 rounded-lg text-[11px] font-mono shadow-xs disabled:cursor-default">
                    T{{ token.id }}: {{ token.isHome ? 'HOME 🏆' : (token.step === 0 ? 'Base' : 'Step ' + token.step) }}
                  </button>
                }
              </div>
            </div>
          </div>
        </div>

        <!-- Victory Banner -->
        @if (hasWon()) {
          <div class="absolute inset-0 bg-white/95 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center p-6 text-center animate-fade-in shadow-2xl z-30">
            <div class="text-6xl mb-2">🏆👑</div>
            <h3 class="text-3xl font-black text-amber-600 mb-2">
              {{ winnerName() }} WINS THE LUDO MATCH!
            </h3>
            <p class="text-slate-600 text-sm mb-6 font-medium">All 4 tokens reached the Center Home Trophy!</p>

            <button
              (click)="resetGame(true)"
              class="px-8 py-3.5 rounded-xl bg-gradient-to-r from-red-500 to-yellow-500 text-white font-black tracking-wide shadow-lg shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all">
              PLAY ANOTHER MATCH ➔
            </button>
          </div>
        }
      </div>

    </div>
  `
})
export class LudoComponent implements OnInit {
  currentTurn = signal<LudoColor>('red');
  diceValue = signal<number | null>(null);
  isRolling = signal<boolean>(false);
  hasWon = signal<boolean>(false);
  winnerName = signal<string>('');
  wins = signal<number>(0);

  redTokens = signal<LudoToken[]>([
    { id: 1, color: 'red', step: 0, isHome: false },
    { id: 2, color: 'red', step: 0, isHome: false },
    { id: 3, color: 'red', step: 0, isHome: false },
    { id: 4, color: 'red', step: 0, isHome: false },
  ]);

  yellowTokens = signal<LudoToken[]>([
    { id: 1, color: 'yellow', step: 0, isHome: false },
    { id: 2, color: 'yellow', step: 0, isHome: false },
    { id: 3, color: 'yellow', step: 0, isHome: false },
    { id: 4, color: 'yellow', step: 0, isHome: false },
  ]);

  constructor(
    public soundService: SoundService,
    public authService: AuthService,
    public syncService: OnlineSyncService
  ) {}

  ngOnInit() {
    this.resetGame(false);

    // Listen for live peer events from other device
    this.syncService.onMessage((msg) => {
      if (msg.type === 'LUDO_ROLL') {
        this.diceValue.set(msg.data.dice);
        this.isRolling.set(false);
      } else if (msg.type === 'LUDO_MOVE') {
        this.applyMoveFromPeer(msg.data.color, msg.data.tokenId);
      } else if (msg.type === 'LUDO_RESET') {
        this.resetGame(false);
      }
    });
  }

  resetGame(broadcast: boolean = true) {
    this.currentTurn.set('red');
    this.diceValue.set(null);
    this.isRolling.set(false);
    this.hasWon.set(false);
    this.winnerName.set('');

    this.redTokens.set([
      { id: 1, color: 'red', step: 0, isHome: false },
      { id: 2, color: 'red', step: 0, isHome: false },
      { id: 3, color: 'red', step: 0, isHome: false },
      { id: 4, color: 'red', step: 0, isHome: false },
    ]);

    this.yellowTokens.set([
      { id: 1, color: 'yellow', step: 0, isHome: false },
      { id: 2, color: 'yellow', step: 0, isHome: false },
      { id: 3, color: 'yellow', step: 0, isHome: false },
      { id: 4, color: 'yellow', step: 0, isHome: false },
    ]);

    if (broadcast) {
      this.syncService.broadcast('LUDO_RESET', {});
    }
  }

  rollDice(broadcast: boolean = true) {
    if (this.isRolling() || (this.diceValue() !== null && this.hasPlayableMove())) return;

    this.isRolling.set(true);
    this.soundService.playEat();

    setTimeout(() => {
      const rolled = Math.floor(Math.random() * 6) + 1;
      this.diceValue.set(rolled);
      this.isRolling.set(false);

      if (broadcast) {
        this.syncService.broadcast('LUDO_ROLL', { dice: rolled });
      }

      if (!this.hasPlayableMove()) {
        setTimeout(() => this.switchTurn(), 1000);
      }
    }, 500);
  }

  hasPlayableMove(): boolean {
    const turn = this.currentTurn();
    const tokens = turn === 'red' ? this.redTokens() : this.yellowTokens();
    return tokens.some(t => this.canMoveToken(t));
  }

  canMoveToken(token: LudoToken): boolean {
    if (token.color !== this.currentTurn()) return false;
    const dice = this.diceValue();
    if (dice === null || token.isHome) return false;
    if (token.step === 0 && dice !== 6) return false;
    if (token.step + dice > 57) return false;
    return true;
  }

  selectToken(token: LudoToken, broadcast: boolean = true) {
    if (!this.canMoveToken(token)) return;

    this.soundService.playMove();
    const dice = this.diceValue()!;

    if (token.step === 0 && dice === 6) {
      token.step = 1;
    } else {
      token.step += dice;
    }

    if (token.step >= 57) {
      token.step = 57;
      token.isHome = true;
    }

    this.checkCapture(token);

    if (token.color === 'red') {
      this.redTokens.set([...this.redTokens()]);
    } else {
      this.yellowTokens.set([...this.yellowTokens()]);
    }

    if (broadcast) {
      this.syncService.broadcast('LUDO_MOVE', { color: token.color, tokenId: token.id });
    }

    const currentTokens = token.color === 'red' ? this.redTokens() : this.yellowTokens();
    if (currentTokens.every(t => t.isHome)) {
      const winner = token.color === 'red' ? this.authService.currentUser().username : (this.authService.currentUser().friendName || 'Friend');
      this.winnerName.set(winner);
      this.hasWon.set(true);
      this.wins.update(w => w + 1);
      this.authService.updateScore('ludoWins', 1);
      this.soundService.playWin();
      return;
    }

    if (dice === 6) {
      this.diceValue.set(null);
    } else {
      this.switchTurn();
    }
  }

  applyMoveFromPeer(color: LudoColor, tokenId: number) {
    const list = color === 'red' ? this.redTokens() : this.yellowTokens();
    const target = list.find(t => t.id === tokenId);
    if (target) {
      this.selectToken(target, false);
    }
  }

  checkCapture(mover: LudoToken) {
    if (mover.step <= 0 || mover.step >= 52) return;

    const opponents = mover.color === 'red' ? this.yellowTokens() : this.redTokens();
    opponents.forEach(opp => {
      if (opp.step === mover.step && !opp.isHome) {
        opp.step = 0;
        this.soundService.playGameOver();
      }
    });

    if (mover.color === 'red') this.yellowTokens.set([...opponents]);
    else this.redTokens.set([...opponents]);
  }

  switchTurn() {
    this.diceValue.set(null);
    this.currentTurn.update(t => (t === 'red' ? 'yellow' : 'red'));
  }
}
