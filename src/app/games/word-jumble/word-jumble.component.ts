import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SoundService } from '../../services/sound.service';

interface JumbleWordItem {
  id: number;
  originalWord: string;
  jumbledWord: string;
  hint: string;
  category: string;
  userAnswer: string;
  isSolved: boolean;
  showHint: boolean;
}

const MASTER_WORD_BANK = [
  { word: 'ANGULAR', hint: 'Popular TypeScript web application framework', category: 'Tech' },
  { word: 'TAILWIND', hint: 'Utility-first CSS framework', category: 'Tech' },
  { word: 'DATABASE', hint: 'Structured collection of data', category: 'Tech' },
  { word: 'GAMING', hint: 'Interactive electronic entertainment', category: 'Arcade' },
  { word: 'ALGORITHM', hint: 'Step-by-step formula for problem solving', category: 'Science' },
  { word: 'JOYSTICK', hint: 'Classic controller input device', category: 'Arcade' },
  { word: 'NEBULA', hint: 'Interstellar cloud of dust and gas', category: 'Space' },
  { word: 'TEMPEST', hint: 'Violent windy storm', category: 'Nature' },
  { word: 'PYTHON', hint: 'Popular readable programming language', category: 'Tech' },
  { word: 'CYBERSPACE', hint: 'Environment of computer networks', category: 'Sci-Fi' },
  { word: 'CHAMPION', hint: 'Winner of first place', category: 'General' },
  { word: 'TREASURE', hint: 'Quantity of gold or precious items', category: 'Adventure' },
  { word: 'PHANTOM', hint: 'Ghostly illusion', category: 'Sci-Fi' },
  { word: 'SUPERNOVA', hint: 'Explosion of a star', category: 'Space' },
  { word: 'DRAGON', hint: 'Fire-breathing creature', category: 'Fantasy' },
  { word: 'PYRAMID', hint: 'Ancient monumental structure', category: 'History' },
  { word: 'KEYBOARD', hint: 'Primary text entry peripheral', category: 'Tech' },
  { word: 'GRAPHICS', hint: 'Visual design and images', category: 'Arcade' },
  { word: 'TITAN', hint: 'Giant of enormous strength', category: 'Fantasy' },
  { word: 'ECLIPSE', hint: 'Obscuring of light from celestial body', category: 'Space' },
  { word: 'COMPILER', hint: 'Translates source code to machine code', category: 'Tech' },
  { word: 'NETWORK', hint: 'Interconnected group of computers', category: 'Tech' },
  { word: 'SPECTRUM', hint: 'Band of colors produced by light', category: 'Science' },
  { word: 'VOLCANO', hint: 'Rupture in crust of planetary object', category: 'Nature' },
  { word: 'AVATAR', hint: 'Icon or figure representing a player', category: 'Arcade' },
  { word: 'FIREWALL', hint: 'Network security system', category: 'Tech' },
  { word: 'GALAXY', hint: 'System of millions of stars', category: 'Space' },
  { word: 'HARMONY', hint: 'Combination of musical notes', category: 'General' },
  { word: 'INNOVATION', hint: 'New method, idea, or product', category: 'Science' },
  { word: 'JOURNEY', hint: 'Act of traveling from one place to another', category: 'Adventure' },
];

@Component({
  selector: 'app-word-jumble',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center p-4 md:p-6 min-h-[calc(100vh-5rem)] bg-slate-50 text-slate-800 font-sans select-none pb-16">
      
      <!-- Top Challenge Header -->
      <div class="w-full max-w-6xl bg-white border border-slate-200/90 rounded-2xl p-6 mb-6 shadow-lg shadow-slate-200/50">
        <div class="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div class="flex items-center space-x-3">
            <div class="p-3 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <h2 class="text-2xl font-black bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                20-Word Jumble Challenge
              </h2>
              <p class="text-xs text-slate-500 font-medium">Unscramble all 20 words on screen to complete the mega challenge!</p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <button
              (click)="generateNewChallenge()"
              class="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition shadow-md shadow-amber-500/20 active:scale-95 flex items-center gap-1.5">
              <span>↻ New 20 Words</span>
            </button>
          </div>
        </div>

        <!-- Overall Progress & Score Stats -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-center">
          <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Solved Words</span>
            <span class="text-2xl font-black text-amber-600 font-mono">{{ solvedCount() }} / 20</span>
          </div>
          <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Progress</span>
            <span class="text-2xl font-black text-emerald-600 font-mono">{{ progressPercentage() }}%</span>
          </div>
          <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Timer</span>
            <span class="text-2xl font-black text-indigo-600 font-mono">{{ formattedTime() }}</span>
          </div>
          <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Total Points</span>
            <span class="text-2xl font-black text-orange-600 font-mono">{{ score() }}</span>
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="w-full bg-slate-100 h-3 rounded-full overflow-hidden mt-4 border border-slate-200">
          <div
            [style.width.%]="progressPercentage()"
            class="bg-gradient-to-r from-amber-500 to-emerald-500 h-full transition-all duration-500 rounded-full">
          </div>
        </div>
      </div>

      <!-- 20 Jumbled Words Grid -->
      <div class="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        @for (item of wordItems(); track item.id; let idx = $index) {
          <div
            [class.border-emerald-400]="item.isSolved"
            [class.bg-emerald-50\/40]="item.isSolved"
            [class.bg-white]="!item.isSolved"
            class="rounded-2xl border border-slate-200/90 p-4 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between relative overflow-hidden">
            
            <!-- Item Header -->
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 font-black text-xs flex items-center justify-center">
                  #{{ idx + 1 }}
                </span>
                <span class="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                  {{ item.category }}
                </span>
              </div>

              <!-- Jumbled Word Badge -->
              <div class="my-3 text-center bg-slate-100 p-2.5 rounded-xl border border-slate-200">
                <span class="text-xs font-semibold text-slate-400 block uppercase tracking-widest text-[10px]">Jumbled</span>
                <span class="text-lg md:text-xl font-black tracking-widest text-slate-800 font-mono">
                  {{ item.jumbledWord }}
                </span>
              </div>

              <!-- Hint Text toggle -->
              @if (item.showHint) {
                <p class="text-xs text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200 mb-3 text-center italic">
                  💡 {{ item.hint }}
                </p>
              }
            </div>

            <!-- Input & Solve Controls -->
            <div>
              @if (!item.isSolved) {
                <div class="flex gap-2">
                  <input
                    type="text"
                    [value]="item.userAnswer"
                    (input)="onInputChange(item, $event)"
                    (keyup.enter)="checkWord(item)"
                    placeholder="Type answer..."
                    class="w-full px-3 py-2 text-sm font-bold uppercase tracking-wider rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-amber-500 font-mono text-slate-900"
                  />
                  <button
                    (click)="checkWord(item)"
                    class="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition">
                    ✓
                  </button>
                </div>

                <!-- Card Actions (Hint Button) -->
                <div class="flex items-center justify-between mt-2 text-xs">
                  <button
                    (click)="item.showHint = !item.showHint"
                    class="text-amber-600 hover:text-amber-700 font-semibold text-[11px] flex items-center gap-1">
                    <span>💡 {{ item.showHint ? 'Hide Hint' : 'Show Hint' }}</span>
                  </button>
                  <span class="text-[10px] text-slate-400 font-mono">{{ item.originalWord.length }} Letters</span>
                </div>
              } @else {
                <!-- Solved Badge -->
                <div class="w-full py-2 bg-emerald-500 text-white font-black text-sm rounded-xl text-center shadow-xs flex items-center justify-center gap-1.5 animate-fade-in">
                  <span>✓ SOLVED: {{ item.originalWord }}</span>
                </div>
              }
            </div>
          </div>
        }
      </div>

      <!-- Victory Screen overlay when all 20 solved -->
      @if (solvedCount() === 20) {
        <div class="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-6 animate-fade-in">
          <div class="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl border-4 border-amber-400">
            <div class="text-6xl mb-3">🏆</div>
            <h3 class="text-3xl font-black text-amber-600 mb-2">20/20 WORDS CLEARED!</h3>
            <p class="text-slate-600 text-sm mb-4">You completed the entire 20-word jumble challenge in {{ formattedTime() }}!</p>

            <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6">
              <div class="flex justify-between items-center mb-1">
                <span class="text-xs text-slate-500">Total Points</span>
                <span class="text-xl font-bold text-amber-600 font-mono">{{ score() }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-xs text-slate-500">Completion Time</span>
                <span class="text-xl font-bold text-indigo-600 font-mono">{{ formattedTime() }}</span>
              </div>
            </div>

            <button
              (click)="generateNewChallenge()"
              class="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black tracking-wide shadow-lg shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all">
              START NEW 20 WORDS CHALLENGE ➔
            </button>
          </div>
        </div>
      }
    </div>
  `
})
export class WordJumbleComponent implements OnInit, OnDestroy {
  wordItems = signal<JumbleWordItem[]>([]);
  solvedCount = signal<number>(0);
  score = signal<number>(0);
  secondsElapsed = signal<number>(0);
  
  private timerInterval: any = null;

  constructor(public soundService: SoundService) {}

  ngOnInit() {
    this.generateNewChallenge();
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  startTimer() {
    this.stopTimer();
    this.secondsElapsed.set(0);
    this.timerInterval = setInterval(() => {
      if (this.solvedCount() < 20) {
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

  progressPercentage(): number {
    return Math.round((this.solvedCount() / 20) * 100);
  }

  generateNewChallenge() {
    this.solvedCount.set(0);
    this.score.set(0);
    this.startTimer();

    // Select 20 random items from MASTER_WORD_BANK
    const shuffledBank = [...MASTER_WORD_BANK].sort(() => Math.random() - 0.5);
    const selected20 = shuffledBank.slice(0, 20);

    const items: JumbleWordItem[] = selected20.map((item, idx) => {
      let letters = item.word.split('');
      let jumbled = [...letters];
      while (jumbled.join('') === item.word && letters.length > 1) {
        jumbled.sort(() => Math.random() - 0.5);
      }

      return {
        id: idx + 1,
        originalWord: item.word,
        jumbledWord: jumbled.join(' '),
        hint: item.hint,
        category: item.category,
        userAnswer: '',
        isSolved: false,
        showHint: false
      };
    });

    this.wordItems.set(items);
  }

  onInputChange(item: JumbleWordItem, event: Event) {
    const input = event.target as HTMLInputElement;
    item.userAnswer = input.value.toUpperCase();

    // Auto-check if length matches
    if (item.userAnswer.length === item.originalWord.length) {
      this.checkWord(item);
    }
  }

  checkWord(item: JumbleWordItem) {
    if (item.isSolved) return;

    if (item.userAnswer.trim().toUpperCase() === item.originalWord) {
      item.isSolved = true;
      this.solvedCount.update(c => c + 1);
      this.score.update(s => s + (item.showHint ? 30 : 50));
      this.soundService.playEat();

      if (this.solvedCount() === 20) {
        this.soundService.playWin();
      }
    } else {
      this.soundService.playGameOver();
    }
  }
}
