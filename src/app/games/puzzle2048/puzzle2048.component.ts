import { Component, HostListener, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SoundService } from '../../services/sound.service';

type TileGrid = number[][];

@Component({
  selector: 'app-puzzle2048',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center p-4 md:p-6 min-h-[calc(100vh-5rem)] bg-slate-50 text-slate-800 font-sans select-none">
      <!-- Header -->
      <div class="w-full max-w-md bg-white border border-slate-200/90 rounded-2xl p-4 mb-4 shadow-lg shadow-slate-200/50">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="p-2.5 rounded-xl bg-purple-50 text-purple-600 border border-purple-200">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </div>
            <div>
              <h2 class="text-xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                2048 Tile Puzzle
              </h2>
              <p class="text-xs text-slate-500">Join matching tiles to reach 2048</p>
            </div>
          </div>

          <button
            (click)="resetGame()"
            class="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition shadow-sm active:scale-95">
            ↻ Restart
          </button>
        </div>

        <!-- Score Board -->
        <div class="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-slate-100 text-center">
          <div class="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Score</span>
            <span class="text-2xl font-black text-purple-600 font-mono">{{ score() }}</span>
          </div>
          <div class="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Best Score</span>
            <span class="text-2xl font-black text-amber-600 font-mono">{{ bestScore() }}</span>
          </div>
        </div>
      </div>

      <!-- 2048 Grid Board -->
      <div class="relative w-full max-w-md bg-slate-200/90 border-4 border-white rounded-2xl p-3 shadow-xl shadow-slate-300/50">
        <div class="grid grid-cols-4 gap-2.5 aspect-square">
          @for (row of grid(); track rIndex; let rIndex = $index) {
            @for (val of row; track cIndex; let cIndex = $index) {
              <div
                [class]="getTileClass(val)"
                class="flex items-center justify-center rounded-xl font-extrabold text-2xl md:text-3xl transition-all duration-150 transform hover:scale-95 select-none shadow-xs">
                {{ val > 0 ? val : '' }}
              </div>
            }
          }
        </div>

        <!-- Overlays -->
        @if (hasWon() && !keepPlaying()) {
          <div class="absolute inset-0 bg-white/95 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center p-6 text-center animate-fade-in shadow-2xl">
            <div class="text-5xl mb-2">🎉</div>
            <h3 class="text-3xl font-black text-purple-600 mb-2">YOU REACHED 2048!</h3>
            <p class="text-slate-600 text-sm mb-6">Master mind achievement unlocked.</p>

            <div class="flex gap-3">
              <button
                (click)="keepPlaying.set(true)"
                class="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition">
                Keep Going
              </button>
              <button
                (click)="resetGame()"
                class="px-5 py-2.5 rounded-xl bg-purple-600 text-white font-bold text-sm transition shadow-md shadow-purple-600/30">
                New Game
              </button>
            </div>
          </div>
        }

        @if (isGameOver()) {
          <div class="absolute inset-0 bg-white/95 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center p-6 text-center animate-fade-in shadow-2xl">
            <div class="text-5xl mb-2">💥</div>
            <h3 class="text-3xl font-black text-red-600 mb-2">NO MOVES LEFT</h3>
            <p class="text-slate-500 text-sm mb-6">The grid is completely full.</p>

            <button
              (click)="resetGame()"
              class="px-8 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black tracking-wide shadow-lg shadow-purple-600/30 hover:scale-105 active:scale-95 transition-all">
              TRY AGAIN
            </button>
          </div>
        }
      </div>

      <!-- Controls -->
      <div class="w-full max-w-md mt-6 flex flex-col items-center gap-3">
        <p class="text-xs text-slate-500 hidden md:block">Tip: Use Arrow Keys or WASD to slide tiles</p>
        
        <!-- On-screen directional buttons -->
        <div class="flex flex-col items-center gap-2">
          <button (click)="move('UP')" class="w-14 h-12 bg-white border border-slate-200 shadow-xs active:bg-purple-100 rounded-xl flex items-center justify-center font-bold text-slate-700">▲</button>
          <div class="flex gap-4">
            <button (click)="move('LEFT')" class="w-14 h-12 bg-white border border-slate-200 shadow-xs active:bg-purple-100 rounded-xl flex items-center justify-center font-bold text-slate-700">◀</button>
            <button (click)="move('DOWN')" class="w-14 h-12 bg-white border border-slate-200 shadow-xs active:bg-purple-100 rounded-xl flex items-center justify-center font-bold text-slate-700">▼</button>
            <button (click)="move('RIGHT')" class="w-14 h-12 bg-white border border-slate-200 shadow-xs active:bg-purple-100 rounded-xl flex items-center justify-center font-bold text-slate-700">▶</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class Puzzle2048Component implements OnInit {
  grid = signal<TileGrid>([
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]);

  score = signal<number>(0);
  bestScore = signal<number>(0);
  hasWon = signal<boolean>(false);
  keepPlaying = signal<boolean>(false);
  isGameOver = signal<boolean>(false);

  constructor(public soundService: SoundService) {}

  ngOnInit() {
    const savedBest = localStorage.getItem('2048_best_score');
    if (savedBest) this.bestScore.set(parseInt(savedBest, 10));
    this.resetGame();
  }

  resetGame() {
    const emptyGrid: TileGrid = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];
    this.grid.set(emptyGrid);
    this.score.set(0);
    this.hasWon.set(false);
    this.keepPlaying.set(false);
    this.isGameOver.set(false);

    this.addRandomTile();
    this.addRandomTile();
  }

  addRandomTile() {
    const emptyCells: { r: number; c: number }[] = [];
    const g = this.grid();
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (g[r][c] === 0) emptyCells.push({ r, c });
      }
    }
    if (emptyCells.length > 0) {
      const choice = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      const val = Math.random() < 0.9 ? 2 : 4;
      const nextG = g.map(row => [...row]);
      nextG[choice.r][choice.c] = val;
      this.grid.set(nextG);
    }
  }

  getTileClass(val: number): string {
    const classes: Record<number, string> = {
      0: 'bg-slate-300/40 text-transparent',
      2: 'bg-amber-100 text-amber-900 border border-amber-200 font-extrabold',
      4: 'bg-amber-200 text-amber-900 border border-amber-300 font-extrabold',
      8: 'bg-orange-400 text-white font-extrabold shadow-sm',
      16: 'bg-orange-500 text-white font-extrabold shadow-sm',
      32: 'bg-red-500 text-white font-extrabold shadow-sm',
      64: 'bg-pink-500 text-white font-extrabold shadow-sm',
      128: 'bg-purple-600 text-white font-extrabold text-2xl shadow-md',
      256: 'bg-violet-600 text-white font-extrabold text-2xl shadow-md',
      512: 'bg-indigo-600 text-white font-extrabold text-2xl shadow-md',
      1024: 'bg-teal-500 text-white font-black text-xl shadow-md',
      2048: 'bg-amber-400 text-slate-900 font-black text-xl shadow-lg animate-pulse',
    };
    return classes[val] || 'bg-indigo-500 text-white font-black text-lg';
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (['ArrowUp', 'KeyW'].includes(event.code)) this.move('UP');
    else if (['ArrowDown', 'KeyS'].includes(event.code)) this.move('DOWN');
    else if (['ArrowLeft', 'KeyA'].includes(event.code)) this.move('LEFT');
    else if (['ArrowRight', 'KeyD'].includes(event.code)) this.move('RIGHT');
  }

  move(direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') {
    if (this.isGameOver()) return;

    let currentGrid = this.grid().map(row => [...row]);
    let moved = false;
    let addedScore = 0;

    const rotate = (matrix: TileGrid) => {
      const N = 4;
      let res: TileGrid = Array.from({ length: N }, () => Array(N).fill(0));
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          res[c][N - 1 - r] = matrix[r][c];
        }
      }
      return res;
    };

    let rotations = 0;
    if (direction === 'UP') rotations = 3;
    else if (direction === 'RIGHT') rotations = 2;
    else if (direction === 'DOWN') rotations = 1;

    for (let i = 0; i < rotations; i++) {
      currentGrid = rotate(currentGrid);
    }

    for (let r = 0; r < 4; r++) {
      let row = currentGrid[r].filter(val => val !== 0);
      for (let c = 0; c < row.length - 1; c++) {
        if (row[c] === row[c + 1]) {
          row[c] *= 2;
          addedScore += row[c];
          if (row[c] === 2048) this.hasWon.set(true);
          row.splice(c + 1, 1);
        }
      }
      while (row.length < 4) row.push(0);
      if (row.some((val, idx) => val !== currentGrid[r][idx])) {
        moved = true;
      }
      currentGrid[r] = row;
    }

    for (let i = 0; i < (4 - rotations) % 4; i++) {
      currentGrid = rotate(currentGrid);
    }

    if (moved) {
      this.grid.set(currentGrid);
      this.score.update(s => s + addedScore);
      if (this.score() > this.bestScore()) {
        this.bestScore.set(this.score());
        localStorage.setItem('2048_best_score', this.score().toString());
      }
      this.soundService.playMove();
      this.addRandomTile();
      this.checkGameOver();
    }
  }

  checkGameOver() {
    const g = this.grid();
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (g[r][c] === 0) return;
        if (c < 3 && g[r][c] === g[r][c + 1]) return;
        if (r < 3 && g[r][c] === g[r + 1][c]) return;
      }
    }
    this.isGameOver.set(true);
    this.soundService.playGameOver();
  }
}
