import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { SnakeComponent } from '../games/snake/snake.component';
import { Puzzle2048Component } from '../games/puzzle2048/puzzle2048.component';
import { SudokuComponent } from '../games/sudoku/sudoku.component';
import { MemoryComponent } from '../games/memory/memory.component';
import { WordJumbleComponent } from '../games/word-jumble/word-jumble.component';
import { TambolaComponent } from '../games/tambola/tambola.component';
import { LudoComponent } from '../games/ludo/ludo.component';
import { UnoComponent } from '../games/uno/uno.component';
import { SoundService } from '../services/sound.service';
import { AuthService } from '../services/auth.service';
import { OnlineSyncService } from '../services/online-sync.service';

export type GameId = 'hub' | 'snake' | 'puzzle' | 'sudoku' | 'memory' | 'wordjumble' | 'tambola' | 'ludo' | 'uno';

interface GameCard {
  id: GameId;
  title: string;
  category: string;
  description: string;
  icon: string;
  badgeBg: string;
  badgeText: string;
  tags: string[];
  requiresLogin?: boolean;
}

@Component({
  selector: 'app-gaming-zone',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SnakeComponent,
    Puzzle2048Component,
    SudokuComponent,
    MemoryComponent,
    WordJumbleComponent,
    TambolaComponent,
    LudoComponent,
    UnoComponent,
  ],
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-500 selection:text-white pb-16">
      
      <!-- Light Navigation Sub-header -->
      <div class="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 px-4 py-3 shadow-xs">
        <div class="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
          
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
              <p class="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Live Cross-Location Online Arena</p>
            </div>
          </div>

          <!-- Login Status & Sound Toggle -->
          <div class="flex items-center gap-3">
            @if (authService.currentUser().isLoggedIn) {
              <div class="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span class="text-xs font-black text-amber-900">
                  🔴 {{ authService.currentUser().username }} & 🟡 {{ authService.currentUser().friendName || 'Friend' }}
                </span>
                <button (click)="authService.logout()" class="text-[10px] font-bold text-red-600 hover:underline ml-1">
                  Logout
                </button>
              </div>
            } @else {
              <button
                (click)="showLoginModal.set(true)"
                class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition shadow-md shadow-indigo-600/30 flex items-center gap-1.5">
                <span>🔐 2-Player Login</span>
              </button>
            }

            <button
              (click)="toggleSound()"
              class="p-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-xs transition text-sm flex items-center gap-1.5">
              <span>{{ soundService.enabled ? '🔊' : '🔇' }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- LIVE CROSS-LOCATION ONLINE ROOM SYNC BAR -->
      <div class="bg-indigo-900 text-white border-b border-indigo-800 px-4 py-3.5 shadow-md">
        <div class="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div class="flex items-center space-x-2">
            <span class="text-xl">🌐</span>
            <div>
              <span class="text-xs font-bold uppercase tracking-wider block text-indigo-200">Play Online Across Different Locations</span>
              <p class="text-[11px] text-indigo-300 font-medium">Person 1 clicks Host Room -> Person 2 enters Room Code & clicks Join!</p>
            </div>
          </div>

          <div class="flex items-center gap-2 flex-wrap">
            <input
              type="text"
              [(ngModel)]="roomInput"
              placeholder="Room Code (e.g. hemu123)"
              class="px-3 py-2 rounded-xl bg-indigo-950/80 border border-indigo-700 text-white text-xs font-mono font-bold focus:outline-none placeholder-indigo-400"
            />
            <button
              (click)="createOnlineRoom()"
              class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs transition shadow-sm active:scale-95">
              📡 1. Host Room
            </button>
            <button
              (click)="joinOnlineRoom()"
              class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition shadow-sm active:scale-95">
              🔗 2. Join Room
            </button>
            <button
              (click)="copyShareLink()"
              class="px-3 py-2 rounded-xl bg-indigo-800 hover:bg-indigo-700 text-indigo-200 text-xs font-bold transition border border-indigo-700">
              📋 {{ copiedLink() ? 'Copied Link!' : 'Share Link' }}
            </button>
          </div>
        </div>

        @if (syncService.connectionStatus()) {
          <div class="max-w-7xl mx-auto mt-2.5 text-[11px] font-mono text-indigo-200 bg-indigo-950/80 p-2.5 rounded-xl border border-indigo-800 flex items-center justify-between flex-wrap gap-2">
            <span>Status: {{ syncService.connectionStatus() }}</span>
            @if (syncService.isConnected()) {
              <span class="text-emerald-400 font-bold flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span>🟢 ONLINE LIVE CONNECTED</span>
              </span>
            }
          </div>
        }
      </div>

      <!-- MAIN HUB VIEW -->
      @if (activeGame() === 'hub') {
        <main class="max-w-7xl mx-auto px-4 pt-8">
          
          <!-- Hero Section -->
          <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white p-8 md:p-12 mb-10 shadow-xl shadow-indigo-500/20">
            <div class="relative z-10 max-w-2xl">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold mb-4">
                <span>✨ LIVE CROSS-LOCATION MULTIPLAYER</span>
              </div>
              <h2 class="text-4xl md:text-5xl font-black tracking-tight text-white mb-4">
                PLAY TOGETHER FROM ANYWHERE
              </h2>
              <p class="text-indigo-100 text-base md:text-lg mb-6 leading-relaxed font-medium">
                Log in and sync your room code to play 15x15 Original Ludo Board, 2-Ticket Tambola Housie, and UNO live across different locations!
              </p>

              @if (!authService.currentUser().isLoggedIn) {
                <button
                  (click)="showLoginModal.set(true)"
                  class="px-6 py-3.5 rounded-xl bg-white text-indigo-700 font-black text-sm shadow-lg hover:bg-slate-100 hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
                  <span>🔐 LOGIN WITH YOUR FRIEND</span>
                </button>
              }
            </div>
          </div>

          <!-- Featured Games Grid -->
          <div class="mb-12">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h3 class="text-2xl font-black text-slate-900">Featured Game Arenas</h3>
                <p class="text-xs text-slate-500">Authentic 2-Player Ludo, Tambola & Arcade Puzzles</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (game of gameCards; track game.id) {
                <div
                  (click)="handleGameSelect(game)"
                  class="group relative bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:-translate-y-2 shadow-lg hover:shadow-xl shadow-slate-200/50 overflow-hidden">
                  
                  @if (game.requiresLogin && !authService.currentUser().isLoggedIn) {
                    <div class="absolute top-3 right-3 bg-amber-100 border border-amber-300 text-amber-800 px-2 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1 shadow-xs">
                      🔒 Login Needed
                    </div>
                  }

                  <div>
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
                    <div class="flex flex-wrap gap-1.5 mb-6">
                      @for (tag of game.tags; track tag) {
                        <span class="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                          #{{ tag }}
                        </span>
                      }
                    </div>

                    <button
                      class="w-full py-3 rounded-xl bg-indigo-50 group-hover:bg-indigo-600 text-indigo-700 group-hover:text-white font-black text-xs tracking-wider transition-all duration-300 flex items-center justify-center gap-2 border border-indigo-100 group-hover:border-indigo-600 shadow-xs">
                      <span>{{ game.requiresLogin && !authService.currentUser().isLoggedIn ? 'UNLOCK WITH LOGIN' : 'ENTER ARENA' }}</span>
                      <span>➔</span>
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        </main>
      }

      <!-- ACTIVE GAME ARENA VIEWPORT -->
      @if (activeGame() !== 'hub') {
        <div class="max-w-7xl mx-auto px-4 pt-4">
          <div class="flex items-center justify-between mb-4 bg-white border border-slate-200/80 p-3 rounded-2xl shadow-sm">
            <button
              (click)="selectGame('hub')"
              class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition flex items-center gap-2">
              <span>⬅ Back to Gaming Hub</span>
            </button>
            <span class="text-xs font-mono text-indigo-600 uppercase tracking-widest font-bold">ACTIVE ARENA: {{ activeGame() }}</span>
          </div>

          @switch (activeGame()) {
            @case ('ludo') { <app-ludo></app-ludo> }
            @case ('tambola') { <app-tambola></app-tambola> }
            @case ('uno') { <app-uno></app-uno> }
            @case ('wordjumble') { <app-word-jumble></app-word-jumble> }
            @case ('snake') { <app-snake></app-snake> }
            @case ('puzzle') { <app-puzzle2048></app-puzzle2048> }
            @case ('sudoku') { <app-sudoku></app-sudoku> }
            @case ('memory') { <app-memory></app-memory> }
          }
        </div>
      }

      <!-- 2-PLAYER LOGIN MODAL -->
      @if (showLoginModal()) {
        <div class="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div class="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl border-4 border-indigo-500 relative">
            
            <button
              (click)="showLoginModal.set(false)"
              class="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xl font-bold">
              ✕
            </button>

            <div class="text-center mb-6">
              <div class="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-200 text-3xl flex items-center justify-center mx-auto mb-3 shadow-xs">
                👥
              </div>
              <h3 class="text-2xl font-black text-slate-900">2-Player Gaming Login</h3>
              <p class="text-xs text-slate-500 mt-1">Enter credentials to play Ludo, Tambola & UNO</p>
            </div>

            @if (loginError()) {
              <div class="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl text-xs font-semibold mb-4 text-center">
                {{ loginError() }}
              </div>
            }

            <div class="space-y-4 mb-6">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Player 1 (Username)</label>
                <input
                  type="text"
                  [(ngModel)]="usernameInput"
                  placeholder="Enter username"
                  class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Password</label>
                <input
                  type="password"
                  [(ngModel)]="passwordInput"
                  placeholder="Enter password"
                  class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Player 2 (Friend's Name)</label>
                <input
                  type="text"
                  [(ngModel)]="friendNameInput"
                  placeholder="Enter friend's name"
                  class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              (click)="performLogin()"
              class="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black tracking-wide shadow-lg shadow-indigo-600/30 hover:scale-105 active:scale-95 transition-all">
              ENTER MULTIPLAYER ARENA ➔
            </button>
          </div>
        </div>
      }

    </div>
  `
})
export class GamingZoneComponent implements OnInit {
  activeGame = signal<GameId>('hub');
  showLoginModal = signal<boolean>(false);
  loginError = signal<string>('');
  copiedLink = signal<boolean>(false);

  usernameInput = '';
  passwordInput = '';
  friendNameInput = '';

  roomInput = 'hemu123';

  gameCards: GameCard[] = [
    {
      id: 'ludo',
      title: 'Original Ludo Board Match',
      category: '2-Player Board',
      description: 'Authentic 15x15 Ludo board! Roll dice, capture tokens, and compete with your friend.',
      icon: '🎲',
      badgeBg: 'bg-red-50 border-red-200',
      badgeText: 'text-red-700',
      tags: ['Ludo', '2 Player', 'Me vs Friend'],
      requiresLogin: true,
    },
    {
      id: 'tambola',
      title: 'Tambola Housie Arena',
      category: 'VIP Multiplayer',
      description: 'Auto caller 1-90 board, 2 separate tickets for you and your friend!',
      icon: '🎟️',
      badgeBg: 'bg-amber-50 border-amber-200',
      badgeText: 'text-amber-700',
      tags: ['Tambola', 'Housie', '2 Tickets'],
      requiresLogin: true,
    },
    {
      id: 'uno',
      title: 'UNO Cyber Card',
      category: 'VIP Card Game',
      description: 'Match colors or numbers, play wild cards & draw 2 to shed all cards first.',
      icon: '🂠',
      badgeBg: 'bg-blue-50 border-blue-200',
      badgeText: 'text-blue-700',
      tags: ['UNO', 'Cards', 'Fast'],
      requiresLogin: true,
    },
    {
      id: 'wordjumble',
      title: '20-Word Jumble Challenge',
      category: 'Word Puzzle',
      description: 'Unscramble 20 jumbled word cards with hints, timer, and score streaks.',
      icon: '🔤',
      badgeBg: 'bg-amber-50 border-amber-200',
      badgeText: 'text-amber-700',
      tags: ['Words', 'Grid', 'Vocabulary'],
    },
    {
      id: 'snake',
      title: 'Cyber Snake 2099',
      category: 'Arcade Action',
      description: 'Control the snake, eat energy food, avoid wall and tail collisions.',
      icon: '🐍',
      badgeBg: 'bg-teal-50 border-teal-200',
      badgeText: 'text-teal-700',
      tags: ['Classic', 'Reflexes', 'Speed'],
    },
    {
      id: 'puzzle',
      title: '2048 Tile Puzzle',
      category: 'Sliding Puzzle',
      description: 'Slide numbered tiles to merge matching pairs and reach 2048.',
      icon: '🧩',
      badgeBg: 'bg-purple-50 border-purple-200',
      badgeText: 'text-purple-700',
      tags: ['Strategy', 'Math'],
    },
  ];

  constructor(
    public soundService: SoundService,
    public authService: AuthService,
    public syncService: OnlineSyncService,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['room']) {
        this.roomInput = params['room'];
      }
    });
  }

  async createOnlineRoom() {
    const code = this.roomInput || 'hemu123';
    const name = this.authService.currentUser().username || 'Hemu';
    await this.syncService.createRoom(code, name);
    this.soundService.playWin();
  }

  async joinOnlineRoom() {
    const code = this.roomInput || 'hemu123';
    const name = this.authService.currentUser().friendName || 'Friend';
    const success = await this.syncService.joinRoom(code, name);
    if (success) {
      this.soundService.playWin();
    } else {
      this.soundService.playGameOver();
    }
  }

  copyShareLink() {
    const code = this.roomInput || 'hemu123';
    const url = `${window.location.origin}${window.location.pathname}?room=${code}`;
    navigator.clipboard.writeText(url);
    this.copiedLink.set(true);
    setTimeout(() => this.copiedLink.set(false), 3000);
  }

  handleGameSelect(game: GameCard) {
    if (game.requiresLogin && !this.authService.currentUser().isLoggedIn) {
      this.showLoginModal.set(true);
      this.loginError.set('Please log in with your credentials to play ' + game.title);
      return;
    }

    this.selectGame(game.id);
  }

  performLogin() {
    const res = this.authService.login(this.usernameInput, this.passwordInput, this.friendNameInput);
    if (res.success) {
      this.showLoginModal.set(false);
      this.loginError.set('');
      this.soundService.playWin();
    } else {
      this.loginError.set(res.message);
      this.soundService.playGameOver();
    }
  }

  selectGame(gameId: GameId) {
    this.soundService.playClick();
    this.activeGame.set(gameId);
  }

  toggleSound() {
    this.soundService.enabled = !this.soundService.enabled;
    this.soundService.playClick();
  }
}
