import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SoundService } from '../../services/sound.service';
import { AuthService } from '../../services/auth.service';

export type UnoColor = 'red' | 'blue' | 'green' | 'yellow' | 'wild';

export interface UnoCard {
  id: number;
  color: UnoColor;
  value: string; // '0'-'9', 'SKIP', 'REV', 'DRAW2', 'WILD'
}

@Component({
  selector: 'app-uno',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center p-4 md:p-6 min-h-[calc(100vh-5rem)] bg-slate-50 text-slate-800 font-sans select-none pb-16">
      
      <!-- Header -->
      <div class="w-full max-w-4xl bg-white border border-slate-200/90 rounded-2xl p-6 mb-6 shadow-lg shadow-slate-200/50">
        <div class="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div class="flex items-center space-x-3">
            <div class="p-3 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200">
              <span class="text-2xl">🂠</span>
            </div>
            <div>
              <h2 class="text-2xl font-black bg-gradient-to-r from-red-600 via-blue-600 to-yellow-500 bg-clip-text text-transparent">
                UNO Cyber Card Arena
              </h2>
              <p class="text-xs text-slate-500 font-medium">Match color or number to shed all your cards!</p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <button
              (click)="resetGame()"
              class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition border border-slate-200">
              ↻ New UNO Match
            </button>
          </div>
        </div>

        <!-- Match Status Bar -->
        <div class="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-200 flex-wrap gap-4">
          <div>
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Current Turn</span>
            <span [class.text-blue-600]="currentTurn() === 'player'" [class.text-red-600]="currentTurn() === 'computer'" class="text-lg font-black uppercase">
              {{ currentTurn() === 'player' ? "Your Turn (Hemu)" : "Computer AI Turn..." }}
            </span>
          </div>

          <div class="text-right">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">UNO Victories</span>
            <span class="text-2xl font-black text-blue-600 font-mono">{{ wins() }} Wins</span>
          </div>
        </div>
      </div>

      <!-- Play Area -->
      <div class="w-full max-w-4xl bg-white border-4 border-slate-200 rounded-3xl p-6 shadow-xl shadow-slate-300/50 flex flex-col items-center gap-8">
        
        <!-- Computer AI Cards Hand (Hidden Top) -->
        <div class="flex flex-col items-center">
          <span class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Computer AI Hand ({{ computerHand().length }} Cards)</span>
          <div class="flex justify-center -space-x-4">
            @for (card of computerHand(); track card.id) {
              <div class="w-12 h-16 rounded-xl bg-slate-900 border-2 border-white shadow-md flex items-center justify-center text-white font-bold text-xs">
                🂠
              </div>
            }
          </div>
        </div>

        <!-- Center Discard Pile & Draw Deck -->
        <div class="flex items-center justify-center gap-8 bg-slate-50 p-6 rounded-2xl border border-slate-200 w-full max-w-md shadow-inner">
          
          <!-- Draw Deck -->
          <div class="flex flex-col items-center">
            <button
              (click)="drawCard()"
              [disabled]="currentTurn() !== 'player'"
              class="w-20 h-28 rounded-2xl bg-gradient-to-tr from-slate-800 to-slate-900 border-4 border-white text-white font-black text-xs flex flex-col items-center justify-center shadow-lg active:scale-95 transition-all disabled:opacity-50">
              <span class="text-2xl">🂠</span>
              <span class="mt-1 text-[10px]">DRAW</span>
            </button>
            <span class="text-[10px] text-slate-400 font-bold mt-1">Deck</span>
          </div>

          <!-- Discard Pile (Top Card) -->
          <div class="flex flex-col items-center">
            @if (topCard(); as top) {
              <div
                [class]="getCardBgClass(top.color)"
                class="w-20 h-28 rounded-2xl border-4 border-white text-white font-black text-xl flex flex-col items-center justify-center shadow-xl animate-pulse">
                <span>{{ top.value }}</span>
                <span class="text-[9px] uppercase font-extrabold mt-1 tracking-widest">{{ top.color }}</span>
              </div>
            }
            <span class="text-[10px] text-slate-400 font-bold mt-1">Top Discard</span>
          </div>
        </div>

        <!-- Player Cards Hand (Interactive Bottom) -->
        <div class="flex flex-col items-center w-full">
          <span class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Your Cards (Hemu - {{ playerHand().length }} Cards)</span>
          
          <div class="flex flex-wrap justify-center gap-3">
            @for (card of playerHand(); track card.id) {
              <button
                (click)="playCard(card)"
                [disabled]="currentTurn() !== 'player' || !isPlayable(card)"
                [class]="getCardBgClass(card.color)"
                [class.ring-4]="isPlayable(card) && currentTurn() === 'player'"
                [class.ring-amber-400]="isPlayable(card) && currentTurn() === 'player'"
                [class.scale-105]="isPlayable(card) && currentTurn() === 'player'"
                class="w-16 h-24 rounded-2xl border-2 border-white text-white font-black text-lg flex flex-col items-center justify-center shadow-md hover:-translate-y-2 transition-all active:scale-95 disabled:opacity-40 disabled:hover:translate-y-0">
                <span>{{ card.value }}</span>
                <span class="text-[8px] uppercase font-extrabold tracking-wider mt-1">{{ card.color }}</span>
              </button>
            }
          </div>
        </div>

        <!-- Victory Modal -->
        @if (hasWon()) {
          <div class="absolute inset-0 bg-white/95 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center p-6 text-center animate-fade-in shadow-2xl">
            <div class="text-6xl mb-2">🎉🂠</div>
            <h3 class="text-3xl font-black text-blue-600 mb-2">UNO CHAMPION!</h3>
            <p class="text-slate-600 text-sm mb-6">Hemu shed all cards first to claim victory!</p>

            <button
              (click)="resetGame()"
              class="px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black tracking-wide shadow-lg shadow-blue-600/30 hover:scale-105 active:scale-95 transition-all">
              PLAY ANOTHER MATCH ➔
            </button>
          </div>
        }
      </div>
    </div>
  `
})
export class UnoComponent implements OnInit {
  playerHand = signal<UnoCard[]>([]);
  computerHand = signal<UnoCard[]>([]);
  topCard = signal<UnoCard | null>(null);
  
  currentTurn = signal<'player' | 'computer'>('player');
  hasWon = signal<boolean>(false);
  wins = signal<number>(0);

  private deck: UnoCard[] = [];

  constructor(
    public soundService: SoundService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.resetGame();
  }

  resetGame() {
    this.hasWon.set(false);
    this.currentTurn.set('player');
    this.createDeck();
    
    // Deal 7 cards to each
    this.playerHand.set(this.deck.splice(0, 7));
    this.computerHand.set(this.deck.splice(0, 7));
    this.topCard.set(this.deck.pop()!);
  }

  createDeck() {
    const colors: UnoColor[] = ['red', 'blue', 'green', 'yellow'];
    const values = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'SKIP', 'DRAW2'];
    
    let id = 1;
    const cards: UnoCard[] = [];

    colors.forEach(color => {
      values.forEach(val => {
        cards.push({ id: id++, color, value: val });
        cards.push({ id: id++, color, value: val });
      });
    });

    // Add Wild Cards
    for (let i = 0; i < 4; i++) {
      cards.push({ id: id++, color: 'wild', value: 'WILD' });
    }

    this.deck = cards.sort(() => Math.random() - 0.5);
  }

  getCardBgClass(color: UnoColor): string {
    const map: Record<UnoColor, string> = {
      red: 'bg-red-500',
      blue: 'bg-blue-600',
      green: 'bg-emerald-500',
      yellow: 'bg-amber-400 text-slate-900',
      wild: 'bg-gradient-to-tr from-purple-600 via-pink-600 to-amber-500 text-white',
    };
    return map[color] || 'bg-slate-800';
  }

  isPlayable(card: UnoCard): boolean {
    const top = this.topCard();
    if (!top) return true;
    if (card.color === 'wild') return true;
    return card.color === top.color || card.value === top.value;
  }

  playCard(card: UnoCard) {
    if (this.currentTurn() !== 'player' || !this.isPlayable(card)) return;

    this.soundService.playEat();
    this.topCard.set(card);

    const hand = this.playerHand().filter(c => c.id !== card.id);
    this.playerHand.set(hand);

    if (hand.length === 0) {
      this.hasWon.set(true);
      this.wins.update(w => w + 1);
      this.authService.updateScore('unoWins', 1);
      this.soundService.playWin();
    } else {
      this.currentTurn.set('computer');
      setTimeout(() => this.computerTurn(), 1200);
    }
  }

  drawCard() {
    if (this.currentTurn() !== 'player') return;

    if (this.deck.length === 0) this.createDeck();
    const drawn = this.deck.pop()!;
    this.soundService.playClick();
    this.playerHand.update(h => [...h, drawn]);

    this.currentTurn.set('computer');
    setTimeout(() => this.computerTurn(), 1200);
  }

  computerTurn() {
    if (this.deck.length === 0) this.createDeck();

    const hand = [...this.computerHand()];
    const playableIdx = hand.findIndex(c => this.isPlayable(c));

    if (playableIdx !== -1) {
      const card = hand.splice(playableIdx, 1)[0];
      this.topCard.set(card);
      this.computerHand.set(hand);
      this.soundService.playClick();
    } else {
      const drawn = this.deck.pop()!;
      hand.push(drawn);
      this.computerHand.set(hand);
      this.soundService.playClick();
    }

    if (this.computerHand().length === 0) {
      this.soundService.playGameOver();
    } else {
      this.currentTurn.set('player');
    }
  }
}
