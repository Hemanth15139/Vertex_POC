import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SnakeComponent } from '../games/snake/snake.component';
import { Puzzle2048Component } from '../games/puzzle2048/puzzle2048.component';
import { SudokuComponent } from '../games/sudoku/sudoku.component';
import { MemoryComponent } from '../games/memory/memory.component';
import { WordJumbleComponent } from '../games/word-jumble/word-jumble.component';
import { SoundService } from '../services/sound.service';

export type GameId = 'hub' | 'snake' | 'puzzle' | 'sudoku' | 'memory' | 'wordjumble';

interface GameCard {
  id: GameId;
  title: string;
  category: string;
  description: string;
  icon: string;
  badgeBg: string;
  badgeText: string;
  tags: string[];
}

@Component({
  selector: 'app-gaming-zone',
  standalone: true,
  imports: [
    CommonModule,
    SnakeComponent,
    Puzzle2048Component,
    SudokuComponent,
    MemoryComponent,
    WordJumbleComponent,
  ],
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-500 selection:text-white pb-16">
      
      <!-- Light Navigation Sub-header -->
      <div class="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/80 px-4 py-3 shadow-xs">
        <div class="max-w-7xl mx-auto flex items-center justify-between">
          
          <div class="flex items-center space-x-3 cursor-pointer" (click)="activeGame.set('hub')">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-fuchsia-500 p-0.5 shadow-md shadow-indigo-500/20">
              <div class="w-full h-full bg-white rounded-[10px] flex items-center justify-center text-xl">
                🎮
              </div>
            </div>
            <div>
              <h1 class="text-lg font-black tracking-wider bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                GAMING ZONE
              </h1>
              <p class="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Light Arcade Hub</p>
            </div>
          </div>

          <!-- Quick Game Tabs -->
          <div class="hidden md:flex items-center gap-1.5 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200">
            <button
              (click)="selectGame('hub')"
              [class.bg-white]="activeGame() === 'hub'"
              [class.text-indigo-600]="activeGame() === 'hub'"
              [class.shadow-sm]="activeGame() === 'hub'"
              [class.text-slate-600]="activeGame() !== 'hub'"
              class="px-4 py-1.5 rounded-xl font-bold text-xs transition-all duration-200">
              🏠 All Games
            </button>
            <button
              (click)="selectGame('snake')"
              [class.bg-white]="activeGame() === 'snake'"
              [class.text-teal-600]="activeGame() === 'snake'"
              [class.shadow-sm]="activeGame() === 'snake'"
              [class.text-slate-600]="activeGame() !== 'snake'"
              class="px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all duration-200">
              🐍 Snake
            </button>
            <button
              (click)="selectGame('puzzle')"
              [class.bg-white]="activeGame() === 'puzzle'"
              [class.text-purple-600]="activeGame() === 'puzzle'"
              [class.shadow-sm]="activeGame() === 'puzzle'"
              [class.text-slate-600]="activeGame() !== 'puzzle'"
              class="px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all duration-200">
              🧩 2048
            </button>
            <button
              (click)="selectGame('wordjumble')"
              [class.bg-white]="activeGame() === 'wordjumble'"
              [class.text-amber-600]="activeGame() === 'wordjumble'"
              [class.shadow-sm]="activeGame() === 'wordjumble'"
              [class.text-slate-600]="activeGame() !== 'wordjumble'"
              class="px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all duration-200">
              🔤 Jumble
            </button>
            <button
              (click)="selectGame('sudoku')"
              [class.bg-white]="activeGame() === 'sudoku'"
              [class.text-emerald-600]="activeGame() === 'sudoku'"
              [class.shadow-sm]="activeGame() === 'sudoku'"
              [class.text-slate-600]="activeGame() !== 'sudoku'"
              class="px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all duration-200">
              🔢 Sudoku
            </button>
            <button
              (click)="selectGame('memory')"
              [class.bg-white]="activeGame() === 'memory'"
              [class.text-pink-600]="activeGame() === 'memory'"
              [class.shadow-sm]="activeGame() === 'memory'"
              [class.text-slate-600]="activeGame() !== 'memory'"
              class="px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all duration-200">
              🃏 Memory
            </button>
          </div>

          <!-- Sound Mute Toggle -->
          <button
            (click)="toggleSound()"
            class="p-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-xs transition text-sm flex items-center gap-1.5">
            <span>{{ soundService.enabled ? '🔊' : '🔇' }}</span>
          </button>
        </div>
      </div>

      <!-- MAIN HUB VIEW -->
      @if (activeGame() === 'hub') {
        <main class="max-w-7xl mx-auto px-4 pt-8">
          
          <!-- Hero Section -->
          <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white p-8 md:p-12 mb-12 shadow-xl shadow-indigo-500/20">
            <div class="absolute -right-12 -bottom-12 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
            <div class="absolute -left-12 -top-12 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
            
            <div class="relative z-10 max-w-2xl">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold mb-4">
                <span>✨ LIGHT & VIBRANT GAMING ZONE</span>
              </div>
              <h2 class="text-4xl md:text-6xl font-black tracking-tight text-white mb-4">
                PLAY YOUR FAVORITE GAMES
              </h2>
              <p class="text-indigo-100 text-base md:text-lg mb-8 leading-relaxed font-medium">
                Clean light aesthetics, smooth animations, audio effects, and local high score tracking for the ultimate browser gaming experience.
              </p>

              <!-- Quick Launch CTA Buttons -->
              <div class="flex flex-wrap gap-4">
                <button
                  (click)="selectGame('wordjumble')"
                  class="px-6 py-3.5 rounded-xl bg-white text-indigo-700 font-black text-sm shadow-lg hover:bg-slate-100 hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
                  <span>🔤 PLAY WORD JUMBLE</span>
                </button>
                <button
                  (click)="selectGame('snake')"
                  class="px-6 py-3.5 rounded-xl bg-indigo-900/40 hover:bg-indigo-900/60 border border-white/30 text-white font-bold text-sm hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
                  <span>🐍 SNAKE GAME</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Featured Games Grid -->
          <div class="mb-12">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h3 class="text-2xl font-black text-slate-900">Featured Game Arenas</h3>
                <p class="text-xs text-slate-500">Pick any game to start playing immediately</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (game of gameCards; track game.id) {
                <div
                  (click)="selectGame(game.id)"
                  class="group relative bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:-translate-y-2 shadow-lg hover:shadow-xl shadow-slate-200/50 overflow-hidden">
                  
                  <div>
                    <!-- Icon & Category -->
                    <div class="flex items-center justify-between mb-4">
                      <div class="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-3xl shadow-xs group-hover:scale-110 transition-transform duration-300">
                        {{ game.icon }}
                      </div>
                      <span [class]="game.badgeBg + ' ' + game.badgeText" class="text-[10px] uppercase font-extrabold tracking-wider px-2.5 py-1 rounded-full border">
                        {{ game.category }}
                      </span>
                    </div>

                    <h4 class="text-xl font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">
                      {{ game.title }}
                    </h4>
                    <p class="text-slate-500 text-xs leading-relaxed mb-6">
                      {{ game.description }}
                    </p>
                  </div>

                  <div>
                    <!-- Tags -->
                    <div class="flex flex-wrap gap-1.5 mb-6">
                      @for (tag of game.tags; track tag) {
                        <span class="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                          #{{ tag }}
                        </span>
                      }
                    </div>

                    <!-- Action Button -->
                    <button
                      class="w-full py-3 rounded-xl bg-indigo-50 group-hover:bg-indigo-600 text-indigo-700 group-hover:text-white font-black text-xs tracking-wider transition-all duration-300 flex items-center justify-center gap-2 border border-indigo-100 group-hover:border-indigo-600 shadow-xs">
                      <span>PLAY NOW</span>
                      <span>➔</span>
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Arcade Stats -->
          <div class="bg-white border border-slate-200/90 rounded-3xl p-6 md:p-8 shadow-lg shadow-slate-200/40">
            <h3 class="text-xl font-black text-slate-900 mb-4">Your Arcade Statistics</h3>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <span class="block text-xs text-slate-500 font-medium">Jumble Streak</span>
                <span class="text-2xl font-black text-amber-600 font-mono">{{ jumbleBestStreak() }}</span>
              </div>
              <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <span class="block text-xs text-slate-500 font-medium">Snake High Score</span>
                <span class="text-2xl font-black text-teal-600 font-mono">{{ snakeHighScore() }}</span>
              </div>
              <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <span class="block text-xs text-slate-500 font-medium">2048 Best Score</span>
                <span class="text-2xl font-black text-purple-600 font-mono">{{ puzzleBestScore() }}</span>
              </div>
              <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <span class="block text-xs text-slate-500 font-medium">Total Arenas</span>
                <span class="text-2xl font-black text-indigo-600 font-mono">5 Games</span>
              </div>
            </div>
          </div>
        </main>
      }

      <!-- ACTIVE GAME ARENA VIEWPORT -->
      @if (activeGame() !== 'hub') {
        <div class="max-w-7xl mx-auto px-4 pt-4">
          <!-- Back Bar -->
          <div class="flex items-center justify-between mb-4 bg-white border border-slate-200/80 p-3 rounded-2xl shadow-sm">
            <button
              (click)="selectGame('hub')"
              class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition flex items-center gap-2">
              <span>⬅ Back to Gaming Hub</span>
            </button>
            <span class="text-xs font-mono text-indigo-600 uppercase tracking-widest font-bold">ACTIVE ARENA: {{ activeGame() }}</span>
          </div>

          <!-- Embedded Game Component -->
          @switch (activeGame()) {
            @case ('wordjumble') {
              <app-word-jumble></app-word-jumble>
            }
            @case ('snake') {
              <app-snake></app-snake>
            }
            @case ('puzzle') {
              <app-puzzle2048></app-puzzle2048>
            }
            @case ('sudoku') {
              <app-sudoku></app-sudoku>
            }
            @case ('memory') {
              <app-memory></app-memory>
            }
          }
        </div>
      }
    </div>
  `
})
export class GamingZoneComponent implements OnInit {
  activeGame = signal<GameId>('hub');
  snakeHighScore = signal<number>(0);
  puzzleBestScore = signal<number>(0);
  jumbleBestStreak = signal<number>(0);

  gameCards: GameCard[] = [
    {
      id: 'wordjumble',
      title: 'Word Jumble Master',
      category: 'Word Puzzle',
      description: 'Unscramble mixed letter tiles to solve mystery words with hints and streaks.',
      icon: '🔤',
      badgeBg: 'bg-amber-50 border-amber-200',
      badgeText: 'text-amber-700',
      tags: ['Words', 'Brain', 'Vocabulary']
    },
    {
      id: 'snake',
      title: 'Cyber Snake 2099',
      category: 'Arcade Action',
      description: 'Control the snake, eat energy food, avoid wall and tail collisions.',
      icon: '🐍',
      badgeBg: 'bg-teal-50 border-teal-200',
      badgeText: 'text-teal-700',
      tags: ['Classic', 'Reflexes', 'Speed']
    },
    {
      id: 'puzzle',
      title: '2048 Tile Puzzle',
      category: 'Sliding Puzzle',
      description: 'Slide numbered tiles to merge matching pairs and reach the 2048 tile.',
      icon: '🧩',
      badgeBg: 'bg-purple-50 border-purple-200',
      badgeText: 'text-purple-700',
      tags: ['Strategy', 'Math', 'Addictive']
    },
    {
      id: 'sudoku',
      title: 'Sudoku Zen Master',
      category: 'Logic Grid',
      description: 'Fill the 9x9 grid with numbers 1-9 without repeating in rows, cols, or 3x3 blocks.',
      icon: '🔢',
      badgeBg: 'bg-emerald-50 border-emerald-200',
      badgeText: 'text-emerald-700',
      tags: ['Mind', 'Focus', 'Brain']
    },
    {
      id: 'memory',
      title: 'Cyber Memory Match',
      category: 'Tactical Memory',
      description: 'Flip cards to discover matching pairs of colorful gaming icons.',
      icon: '🃏',
      badgeBg: 'bg-pink-50 border-pink-200',
      badgeText: 'text-pink-700',
      tags: ['Memory', 'Cards', 'Fast']
    }
  ];

  constructor(public soundService: SoundService) {}

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    const s = localStorage.getItem('snake_high_score');
    if (s) this.snakeHighScore.set(parseInt(s, 10));

    const p = localStorage.getItem('2048_best_score');
    if (p) this.puzzleBestScore.set(parseInt(p, 10));

    const j = localStorage.getItem('jumble_best_streak');
    if (j) this.jumbleBestStreak.set(parseInt(j, 10));
  }

  selectGame(gameId: GameId) {
    this.soundService.playClick();
    this.activeGame.set(gameId);
    this.loadStats();
  }

  toggleSound() {
    this.soundService.enabled = !this.soundService.enabled;
    this.soundService.playClick();
  }
}
