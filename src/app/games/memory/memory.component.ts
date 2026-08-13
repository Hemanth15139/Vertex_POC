import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SoundService } from '../../services/sound.service';

export interface Card {
  id: number;
  icon: string;
  isFlipped: boolean;
  isMatched: boolean;
}

@Component({
  selector: 'app-memory',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center p-4 md:p-6 min-h-[calc(100vh-5rem)] bg-slate-50 text-slate-800 font-sans select-none">
      <!-- Header -->
      <div class="w-full max-w-lg bg-white border border-slate-200/90 rounded-2xl p-4 mb-4 shadow-lg shadow-slate-200/50">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="p-2.5 rounded-xl bg-pink-50 text-pink-600 border border-pink-200">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <h2 class="text-xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                Cyber Memory Match
              </h2>
              <p class="text-xs text-slate-500">Match gaming icons in record moves</p>
            </div>
          </div>

          <button
            (click)="resetGame()"
            class="px-3.5 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs transition shadow-sm active:scale-95">
            ↻ Restart
          </button>
        </div>

        <!-- Stats Bar -->
        <div class="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-slate-100 text-center">
          <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Moves</span>
            <span class="text-xl font-black text-pink-600 font-mono">{{ moves() }}</span>
          </div>
          <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Matches</span>
            <span class="text-xl font-black text-emerald-600 font-mono">{{ matchedCount() }} / 8</span>
          </div>
          <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Time</span>
            <span class="text-xl font-black text-amber-600 font-mono">{{ formattedTime() }}</span>
          </div>
        </div>
      </div>

      <!-- Memory Card Grid -->
      <div class="relative w-full max-w-lg bg-white border-4 border-slate-200 rounded-2xl p-4 shadow-xl shadow-slate-300/50">
        <div class="grid grid-cols-4 gap-3 aspect-square">
          @for (card of cards(); track card.id) {
            <button
              (click)="flipCard(card)"
              [disabled]="card.isFlipped || card.isMatched || isChecking()"
              class="relative w-full h-full rounded-2xl transition-all duration-300 transform perspective-1000 active:scale-95 disabled:cursor-default">
              
              <div
                [class.rotate-y-180]="card.isFlipped || card.isMatched"
                class="w-full h-full transition-transform duration-500 transform-style-3d relative rounded-2xl">
                
                <!-- Card Back -->
                <div class="absolute inset-0 bg-gradient-to-br from-slate-100 to-indigo-50 border-2 border-slate-200/90 rounded-2xl flex items-center justify-center shadow-xs backface-hidden group hover:border-pink-300">
                  <div class="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-pink-500 font-bold shadow-xs">
                    👾
                  </div>
                </div>

                <!-- Card Front -->
                <div
                  [class.border-emerald-500]="card.isMatched"
                  [class.bg-emerald-50]="card.isMatched"
                  [class.bg-white]="!card.isMatched"
                  class="absolute inset-0 border-2 border-pink-400 rounded-2xl flex items-center justify-center text-3xl shadow-sm backface-hidden rotate-y-180">
                  <span>{{ card.icon }}</span>
                </div>
              </div>
            </button>
          }
        </div>

        <!-- Victory Screen -->
        @if (hasWon()) {
          <div class="absolute inset-0 bg-white/95 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center p-6 text-center animate-fade-in shadow-2xl">
            <div class="text-5xl mb-2">🏆</div>
            <h3 class="text-3xl font-black text-pink-600 mb-2">TACTICAL MEMORY MASTER!</h3>
            <p class="text-slate-600 text-sm mb-4">Matched all 8 pairs in {{ moves() }} moves & {{ formattedTime() }}!</p>

            <div class="flex justify-center gap-2 text-3xl mb-6">
              <span [class.opacity-30]="moves() > 24">⭐</span>
              <span [class.opacity-30]="moves() > 18">⭐</span>
              <span>⭐</span>
            </div>

            <button
              (click)="resetGame()"
              class="px-8 py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-black tracking-wide shadow-lg shadow-pink-600/30 hover:scale-105 active:scale-95 transition-all">
              PLAY AGAIN
            </button>
          </div>
        }
      </div>
    </div>
  `
})
export class MemoryComponent implements OnInit, OnDestroy {
  cards = signal<Card[]>([]);
  moves = signal<number>(0);
  matchedCount = signal<number>(0);
  isChecking = signal<boolean>(false);
  hasWon = signal<boolean>(false);

  secondsElapsed = signal<number>(0);
  private timerInterval: any = null;
  private firstFlippedCard: Card | null = null;

  icons = ['🎮', '⚡', '🔥', '💎', '🚀', '👑', '🛡️', '⚔️'];

  constructor(public soundService: SoundService) {}

  ngOnInit() {
    this.resetGame();
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  startTimer() {
    this.stopTimer();
    this.secondsElapsed.set(0);
    this.timerInterval = setInterval(() => {
      if (!this.hasWon()) {
        this.secondsElapsed.update(s => s + 1);
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  formattedTime(): string {
    const total = this.secondsElapsed();
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  resetGame() {
    this.moves.set(0);
    this.matchedCount.set(0);
    this.hasWon.set(false);
    this.isChecking.set(false);
    this.firstFlippedCard = null;

    const deck: Card[] = [];
    const iconPairs = [...this.icons, ...this.icons].sort(() => Math.random() - 0.5);

    iconPairs.forEach((icon, idx) => {
      deck.push({
        id: idx,
        icon,
        isFlipped: false,
        isMatched: false
      });
    });

    this.cards.set(deck);
    this.startTimer();
  }

  flipCard(card: Card) {
    if (card.isFlipped || card.isMatched || this.isChecking()) return;

    this.soundService.playClick();
    const currentCards = [...this.cards()];
    const target = currentCards.find(c => c.id === card.id);
    if (!target) return;

    target.isFlipped = true;
    this.cards.set(currentCards);

    if (!this.firstFlippedCard) {
      this.firstFlippedCard = target;
    } else {
      this.moves.update(m => m + 1);
      this.isChecking.set(true);

      if (this.firstFlippedCard.icon === target.icon) {
        target.isMatched = true;
        this.firstFlippedCard.isMatched = true;
        this.firstFlippedCard = null;
        this.isChecking.set(false);
        this.matchedCount.update(mc => mc + 1);
        this.soundService.playEat();

        if (this.matchedCount() === 8) {
          this.hasWon.set(true);
          this.soundService.playWin();
        }
      } else {
        setTimeout(() => {
          if (this.firstFlippedCard) this.firstFlippedCard.isFlipped = false;
          target.isFlipped = false;
          this.firstFlippedCard = null;
          this.isChecking.set(false);
          this.cards.set([...this.cards()]);
        }, 800);
      }
    }
  }
}
