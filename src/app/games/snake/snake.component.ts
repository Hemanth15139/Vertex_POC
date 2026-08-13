import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SoundService } from '../../services/sound.service';

interface Position {
  x: number;
  y: number;
}

interface Food extends Position {
  isBonus?: boolean;
}

@Component({
  selector: 'app-snake',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center p-4 md:p-6 min-h-[calc(100vh-5rem)] bg-slate-50 text-slate-800 font-sans select-none">
      <!-- Game Header -->
      <div class="w-full max-w-xl bg-white border border-slate-200/90 rounded-2xl p-4 mb-4 shadow-lg shadow-slate-200/50">
        <div class="flex items-center justify-between flex-wrap gap-3">
          <div class="flex items-center space-x-3">
            <div class="p-2.5 rounded-xl bg-teal-50 text-teal-600 border border-teal-200">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h2 class="text-xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                Snake Classic 2099
              </h2>
              <p class="text-xs text-slate-500">Collect food energy and build your streak</p>
            </div>
          </div>

          <!-- Difficulty Selector -->
          <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            @for (mode of difficulties; track mode.id) {
              <button
                (click)="setDifficulty(mode.id)"
                [class.bg-white]="difficulty() === mode.id"
                [class.text-teal-700]="difficulty() === mode.id"
                [class.shadow-xs]="difficulty() === mode.id"
                [class.text-slate-600]="difficulty() !== mode.id"
                class="px-2.5 py-1 text-xs font-bold rounded-lg transition-all duration-200">
                {{ mode.label }}
              </button>
            }
          </div>
        </div>

        <!-- Score Bar -->
        <div class="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-slate-100 text-center">
          <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Score</span>
            <span class="text-2xl font-black text-teal-600 font-mono">{{ score() }}</span>
          </div>
          <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">High Score</span>
            <span class="text-2xl font-black text-amber-600 font-mono">{{ highScore() }}</span>
          </div>
          <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Length</span>
            <span class="text-2xl font-black text-emerald-600 font-mono">{{ snake().length }}</span>
          </div>
        </div>
      </div>

      <!-- Canvas Area -->
      <div class="relative group">
        <canvas
          #canvas
          width="400"
          height="400"
          class="bg-slate-900 border-4 border-white rounded-2xl shadow-xl shadow-slate-300/60 block touch-none">
        </canvas>

        <!-- Overlay Screens -->
        @if (!isPlaying() && !gameOver()) {
          <div class="absolute inset-0 bg-slate-900/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6 text-center text-white">
            <div class="w-16 h-16 rounded-full bg-teal-500/20 border border-teal-400 flex items-center justify-center mb-4 animate-pulse">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 class="text-2xl font-extrabold text-white mb-2">Ready to Hunt?</h3>
            <p class="text-sm text-slate-300 max-w-xs mb-6">Use WASD or Arrow Keys to control your snake.</p>
            <button
              (click)="startGame()"
              class="px-8 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-black tracking-wide shadow-lg shadow-teal-500/30 hover:scale-105 active:scale-95 transition-all">
              START GAME
            </button>
          </div>
        }

        @if (gameOver()) {
          <div class="absolute inset-0 bg-slate-900/90 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center p-6 text-center text-white animate-fade-in">
            <div class="w-16 h-16 rounded-full bg-red-500/20 border border-red-500 flex items-center justify-center mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 class="text-3xl font-black text-red-400 mb-1">GAME OVER</h3>
            <p class="text-slate-300 text-sm mb-4">You crashed into a boundary or tail!</p>

            <div class="bg-slate-800 border border-slate-700 rounded-xl p-4 w-full max-w-xs mb-6">
              <div class="flex justify-between items-center mb-2">
                <span class="text-slate-400 text-xs">Final Score</span>
                <span class="text-xl font-bold text-teal-400 font-mono">{{ score() }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-slate-400 text-xs">High Score</span>
                <span class="text-xl font-bold text-amber-400 font-mono">{{ highScore() }}</span>
              </div>
            </div>

            <button
              (click)="startGame()"
              class="px-8 py-3 rounded-xl bg-gradient-to-r from-red-500 to-amber-500 text-white font-black tracking-wide shadow-lg shadow-red-500/30 hover:scale-105 active:scale-95 transition-all">
              PLAY AGAIN
            </button>
          </div>
        }
      </div>

      <!-- Controls Bar -->
      <div class="w-full max-w-xl flex items-center justify-between mt-4 gap-3">
        <button
          (click)="togglePause()"
          [disabled]="!isPlaying() && !isPaused()"
          class="flex-1 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-sm font-bold text-slate-700 transition flex items-center justify-center gap-2 shadow-xs disabled:opacity-50">
          <span>{{ isPaused() ? '▶ Resume' : '⏸ Pause' }}</span>
        </button>
        <button
          (click)="soundService.enabled = !soundService.enabled"
          class="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-sm font-bold text-slate-700 transition flex items-center gap-2 shadow-xs">
          <span>{{ soundService.enabled ? '🔊 Sound On' : '🔇 Muted' }}</span>
        </button>
      </div>

      <!-- On-Screen D-Pad for Mobile -->
      <div class="mt-6 md:hidden flex flex-col items-center gap-2">
        <button (click)="changeDir('UP')" class="w-14 h-14 bg-white border border-slate-200 shadow-xs active:bg-teal-50 rounded-xl flex items-center justify-center text-xl font-bold text-slate-700">▲</button>
        <div class="flex gap-4">
          <button (click)="changeDir('LEFT')" class="w-14 h-14 bg-white border border-slate-200 shadow-xs active:bg-teal-50 rounded-xl flex items-center justify-center text-xl font-bold text-slate-700">◀</button>
          <button (click)="changeDir('DOWN')" class="w-14 h-14 bg-white border border-slate-200 shadow-xs active:bg-teal-50 rounded-xl flex items-center justify-center text-xl font-bold text-slate-700">▼</button>
          <button (click)="changeDir('RIGHT')" class="w-14 h-14 bg-white border border-slate-200 shadow-xs active:bg-teal-50 rounded-xl flex items-center justify-center text-xl font-bold text-slate-700">▶</button>
        </div>
      </div>
    </div>
  `
})
export class SnakeComponent implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly gridSize = 20;
  readonly tileCount = 20;

  snake = signal<Position[]>([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]);
  food = signal<Food>({ x: 5, y: 5 });
  direction = signal<Position>({ x: 0, y: -1 });
  nextDirection = signal<Position>({ x: 0, y: -1 });
  
  score = signal<number>(0);
  highScore = signal<number>(0);
  difficulty = signal<'easy' | 'normal' | 'insane'>('normal');
  
  isPlaying = signal<boolean>(false);
  isPaused = signal<boolean>(false);
  gameOver = signal<boolean>(false);

  difficulties = [
    { id: 'easy', label: 'Chill' },
    { id: 'normal', label: 'Normal' },
    { id: 'insane', label: 'Fast' },
  ];

  private gameInterval: any = null;
  private ctx!: CanvasRenderingContext2D;

  constructor(public soundService: SoundService) {}

  ngOnInit() {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    const saved = localStorage.getItem('snake_high_score');
    if (saved) this.highScore.set(parseInt(saved, 10));
    this.render();
  }

  ngOnDestroy() {
    this.stopGameLoop();
  }

  setDifficulty(mode: any) {
    this.difficulty.set(mode);
    if (this.isPlaying()) {
      this.startGame();
    }
  }

  startGame() {
    this.snake.set([
      { x: 10, y: 10 },
      { x: 10, y: 11 },
      { x: 10, y: 12 }
    ]);
    this.direction.set({ x: 0, y: -1 });
    this.nextDirection.set({ x: 0, y: -1 });
    this.score.set(0);
    this.gameOver.set(false);
    this.isPlaying.set(true);
    this.isPaused.set(false);

    this.spawnFood();
    this.stopGameLoop();

    const speedMap = { easy: 140, normal: 90, insane: 55 };
    const intervalTime = speedMap[this.difficulty()];

    this.gameInterval = setInterval(() => this.gameStep(), intervalTime);
  }

  stopGameLoop() {
    if (this.gameInterval) {
      clearInterval(this.gameInterval);
      this.gameInterval = null;
    }
  }

  togglePause() {
    if (!this.isPlaying()) return;
    this.isPaused.update(p => !p);
    if (this.isPaused()) {
      this.stopGameLoop();
    } else {
      const speedMap = { easy: 140, normal: 90, insane: 55 };
      this.gameInterval = setInterval(() => this.gameStep(), speedMap[this.difficulty()]);
    }
  }

  spawnFood() {
    let newX: number, newY: number;
    while (true) {
      newX = Math.floor(Math.random() * this.tileCount);
      newY = Math.floor(Math.random() * this.tileCount);
      const onSnake = this.snake().some(segment => segment.x === newX && segment.y === newY);
      if (!onSnake) break;
    }
    const isBonus = Math.random() < 0.2;
    this.food.set({ x: newX, y: newY, isBonus });
  }

  gameStep() {
    if (this.isPaused() || this.gameOver()) return;

    this.direction.set(this.nextDirection());
    const dir = this.direction();
    const head = { ...this.snake()[0] };
    const newHead = { x: head.x + dir.x, y: head.y + dir.y };

    if (newHead.x < 0 || newHead.x >= this.tileCount || newHead.y < 0 || newHead.y >= this.tileCount) {
      this.handleGameOver();
      return;
    }

    if (this.snake().some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
      this.handleGameOver();
      return;
    }

    const currentSnake = [...this.snake()];
    currentSnake.unshift(newHead);

    const currentFood = this.food();
    if (newHead.x === currentFood.x && newHead.y === currentFood.y) {
      const points = currentFood.isBonus ? 30 : 10;
      this.score.update(s => s + points);
      if (this.score() > this.highScore()) {
        this.highScore.set(this.score());
        localStorage.setItem('snake_high_score', this.score().toString());
      }
      this.soundService.playEat();
      this.spawnFood();
    } else {
      currentSnake.pop();
    }

    this.snake.set(currentSnake);
    this.render();
  }

  handleGameOver() {
    this.gameOver.set(true);
    this.isPlaying.set(false);
    this.stopGameLoop();
    this.soundService.playGameOver();
  }

  render() {
    this.ctx.fillStyle = '#0f172a'; // slate-900 board canvas
    this.ctx.fillRect(0, 0, 400, 400);

    this.ctx.strokeStyle = '#1e293b';
    this.ctx.lineWidth = 1;
    for (let i = 0; i <= this.tileCount; i++) {
      this.ctx.beginPath();
      this.ctx.moveTo(i * this.gridSize, 0);
      this.ctx.lineTo(i * this.gridSize, 400);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(0, i * this.gridSize);
      this.ctx.lineTo(400, i * this.gridSize);
      this.ctx.stroke();
    }

    const f = this.food();
    if (f.isBonus) {
      this.ctx.fillStyle = '#f59e0b';
      this.ctx.shadowColor = '#f59e0b';
      this.ctx.shadowBlur = 12;
    } else {
      this.ctx.fillStyle = '#06b6d4';
      this.ctx.shadowColor = '#06b6d4';
      this.ctx.shadowBlur = 10;
    }
    this.ctx.beginPath();
    this.ctx.arc(
      f.x * this.gridSize + this.gridSize / 2,
      f.y * this.gridSize + this.gridSize / 2,
      this.gridSize / 2 - 2,
      0,
      Math.PI * 2
    );
    this.ctx.fill();
    this.ctx.shadowBlur = 0;

    const snakeArr = this.snake();
    snakeArr.forEach((part, index) => {
      if (index === 0) {
        this.ctx.fillStyle = '#10b981';
        this.ctx.shadowColor = '#10b981';
        this.ctx.shadowBlur = 8;
      } else {
        const opacity = Math.max(0.4, 1 - index / snakeArr.length);
        this.ctx.fillStyle = `rgba(45, 212, 191, ${opacity})`;
        this.ctx.shadowBlur = 0;
      }

      this.ctx.fillRect(
        part.x * this.gridSize + 1,
        part.y * this.gridSize + 1,
        this.gridSize - 2,
        this.gridSize - 2
      );
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (['ArrowUp', 'KeyW'].includes(event.code)) this.changeDir('UP');
    else if (['ArrowDown', 'KeyS'].includes(event.code)) this.changeDir('DOWN');
    else if (['ArrowLeft', 'KeyA'].includes(event.code)) this.changeDir('LEFT');
    else if (['ArrowRight', 'KeyD'].includes(event.code)) this.changeDir('RIGHT');
    else if (event.code === 'Space') this.togglePause();
  }

  changeDir(dirStr: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') {
    const curDir = this.direction();
    if (dirStr === 'UP' && curDir.y === 0) {
      this.nextDirection.set({ x: 0, y: -1 });
      this.soundService.playMove();
    } else if (dirStr === 'DOWN' && curDir.y === 0) {
      this.nextDirection.set({ x: 0, y: 1 });
      this.soundService.playMove();
    } else if (dirStr === 'LEFT' && curDir.x === 0) {
      this.nextDirection.set({ x: -1, y: 0 });
      this.soundService.playMove();
    } else if (dirStr === 'RIGHT' && curDir.x === 0) {
      this.nextDirection.set({ x: 1, y: 0 });
      this.soundService.playMove();
    }
  }
}
