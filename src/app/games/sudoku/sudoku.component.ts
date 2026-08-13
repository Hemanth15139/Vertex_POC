import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SoundService } from '../../services/sound.service';

export interface SudokuCell {
  row: number;
  col: number;
  val: number;
  solution: number;
  isInitial: boolean;
  isConflict: boolean;
  notes: number[];
}

@Component({
  selector: 'app-sudoku',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center p-4 md:p-6 min-h-[calc(100vh-5rem)] bg-slate-50 text-slate-800 font-sans select-none">
      <!-- Header -->
      <div class="w-full max-w-xl bg-white border border-slate-200/90 rounded-2xl p-4 mb-4 shadow-lg shadow-slate-200/50">
        <div class="flex items-center justify-between flex-wrap gap-3">
          <div class="flex items-center space-x-3">
            <div class="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h2 class="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Sudoku Zen Master
              </h2>
              <p class="text-xs text-slate-500">Logic puzzle for sharp minds</p>
            </div>
          </div>

          <!-- Difficulty Controls -->
          <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            @for (diff of difficulties; track diff.id) {
              <button
                (click)="setDifficulty(diff.id)"
                [class.bg-white]="difficulty() === diff.id"
                [class.text-emerald-700]="difficulty() === diff.id"
                [class.shadow-xs]="difficulty() === diff.id"
                [class.text-slate-600]="difficulty() !== diff.id"
                class="px-2.5 py-1 text-xs font-bold rounded-lg transition-all">
                {{ diff.label }}
              </button>
            }
          </div>
        </div>

        <!-- Info Bar -->
        <div class="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-slate-100 text-center">
          <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Timer</span>
            <span class="text-xl font-bold text-emerald-600 font-mono">{{ formattedTime() }}</span>
          </div>
          <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Mistakes</span>
            <span class="text-xl font-bold text-red-500 font-mono">{{ mistakes() }} / 3</span>
          </div>
          <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
            <span class="block text-xs text-slate-500 uppercase tracking-wider font-semibold">Hints</span>
            <span class="text-xl font-bold text-amber-600 font-mono">{{ hintsLeft() }}</span>
          </div>
        </div>
      </div>

      <!-- Sudoku Board Container -->
      <div class="relative w-full max-w-xl bg-white border-4 border-slate-200 rounded-2xl p-2 md:p-3 shadow-xl shadow-slate-300/50">
        <div class="grid grid-cols-9 border-2 border-slate-800 rounded-xl overflow-hidden bg-white">
          @for (cell of board(); track $index) {
            <button
              (click)="selectCell(cell)"
              [class.bg-white]="!isSelected(cell) && !isRelated(cell) && !isMatchingNumber(cell)"
              [class.bg-emerald-50]="isRelated(cell) && !isSelected(cell)"
              [class.bg-emerald-100]="isMatchingNumber(cell) && !isSelected(cell)"
              [class.bg-emerald-500]="isSelected(cell)"
              [class.text-white]="isSelected(cell)"
              [class.text-indigo-950]="cell.isInitial && !isSelected(cell)"
              [class.text-teal-600]="!cell.isInitial && cell.val > 0 && !cell.isConflict && !isSelected(cell)"
              [class.text-red-600]="cell.isConflict && !isSelected(cell)"
              [class.border-r-2]="(cell.col + 1) % 3 === 0 && cell.col < 8"
              [class.border-b-2]="(cell.row + 1) % 3 === 0 && cell.row < 8"
              [class.border-slate-800]="(cell.col + 1) % 3 === 0 || (cell.row + 1) % 3 === 0"
              class="aspect-square flex items-center justify-center font-black text-base md:text-xl border border-slate-300 transition-all duration-150 relative">
              
              @if (cell.val > 0) {
                <span>{{ cell.val }}</span>
              } @else if (cell.notes.length > 0) {
                <div class="grid grid-cols-3 gap-0.5 text-[8px] text-slate-400 w-full h-full p-0.5">
                  @for (n of [1,2,3,4,5,6,7,8,9]; track n) {
                    <span>{{ cell.notes.includes(n) ? n : '' }}</span>
                  }
                </div>
              }
            </button>
          }
        </div>

        <!-- Victory Modal -->
        @if (isSolved()) {
          <div class="absolute inset-0 bg-white/95 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center p-6 text-center animate-fade-in shadow-2xl">
            <div class="text-5xl mb-2">🧘✨</div>
            <h3 class="text-3xl font-black text-emerald-600 mb-2">PUZZLE SOLVED!</h3>
            <p class="text-slate-600 text-sm mb-4">Completed in {{ formattedTime() }} with {{ mistakes() }} mistakes.</p>

            <button
              (click)="generateNewBoard()"
              class="px-8 py-3 rounded-xl bg-emerald-600 text-white font-black tracking-wide shadow-lg shadow-emerald-600/30 hover:scale-105 active:scale-95 transition-all">
              PLAY AGAIN
            </button>
          </div>
        }
      </div>

      <!-- Keypad & Actions -->
      <div class="w-full max-w-xl mt-4 flex flex-col items-center gap-3">
        <!-- Number buttons 1-9 -->
        <div class="grid grid-cols-9 gap-1.5 w-full">
          @for (num of [1,2,3,4,5,6,7,8,9]; track num) {
            <button
              (click)="inputNumber(num)"
              class="py-3 bg-white hover:bg-slate-100 border border-slate-200 active:bg-emerald-600 active:text-white text-emerald-700 font-extrabold rounded-xl text-lg md:text-xl transition shadow-xs">
              {{ num }}
            </button>
          }
        </div>

        <!-- Action Pad -->
        <div class="flex items-center justify-between gap-2 w-full">
          <button
            (click)="eraseCell()"
            class="flex-1 py-2.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1 shadow-xs">
            <span>🧹 Erase</span>
          </button>

          <button
            (click)="useHint()"
            [disabled]="hintsLeft() <= 0"
            class="flex-1 py-2.5 bg-white hover:bg-slate-100 border border-slate-200 text-amber-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1 shadow-xs disabled:opacity-50">
            <span>💡 Hint</span>
          </button>

          <button
            (click)="generateNewBoard()"
            class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 shadow-md shadow-emerald-600/30">
            <span>↻ New Game</span>
          </button>
        </div>
      </div>
    </div>
  `
})
export class SudokuComponent implements OnInit, OnDestroy {
  board = signal<SudokuCell[]>([]);
  selectedCell = signal<SudokuCell | null>(null);
  
  difficulty = signal<'easy' | 'medium' | 'hard'>('easy');
  mistakes = signal<number>(0);
  hintsLeft = signal<number>(3);
  isSolved = signal<boolean>(false);
  
  secondsElapsed = signal<number>(0);
  private timerInterval: any = null;

  difficulties = [
    { id: 'easy', label: 'Easy' },
    { id: 'medium', label: 'Medium' },
    { id: 'hard', label: 'Hard' }
  ];

  constructor(public soundService: SoundService) {}

  ngOnInit() {
    this.generateNewBoard();
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  setDifficulty(diff: any) {
    this.difficulty.set(diff);
    this.generateNewBoard();
  }

  startTimer() {
    this.stopTimer();
    this.secondsElapsed.set(0);
    this.timerInterval = setInterval(() => {
      if (!this.isSolved()) {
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

  generateNewBoard() {
    this.mistakes.set(0);
    this.hintsLeft.set(3);
    this.isSolved.set(false);
    this.selectedCell.set(null);
    this.startTimer();

    const solution = this.createSolvedBoard();
    const removeCount = { easy: 30, medium: 42, hard: 52 }[this.difficulty()];
    const initialBoard: SudokuCell[] = [];

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const val = solution[r][c];
        initialBoard.push({
          row: r,
          col: c,
          val: val,
          solution: val,
          isInitial: true,
          isConflict: false,
          notes: []
        });
      }
    }

    let removed = 0;
    while (removed < removeCount) {
      const idx = Math.floor(Math.random() * 81);
      if (initialBoard[idx].isInitial) {
        initialBoard[idx].isInitial = false;
        initialBoard[idx].val = 0;
        removed++;
      }
    }

    this.board.set(initialBoard);
  }

  selectCell(cell: SudokuCell) {
    this.selectedCell.set(cell);
    this.soundService.playClick();
  }

  isSelected(cell: SudokuCell): boolean {
    const sel = this.selectedCell();
    return !!sel && sel.row === cell.row && sel.col === cell.col;
  }

  isRelated(cell: SudokuCell): boolean {
    const sel = this.selectedCell();
    if (!sel) return false;
    const sameRow = sel.row === cell.row;
    const sameCol = sel.col === cell.col;
    const sameBlock = Math.floor(sel.row / 3) === Math.floor(cell.row / 3) && Math.floor(sel.col / 3) === Math.floor(cell.col / 3);
    return sameRow || sameCol || sameBlock;
  }

  isMatchingNumber(cell: SudokuCell): boolean {
    const sel = this.selectedCell();
    return !!sel && sel.val > 0 && cell.val === sel.val;
  }

  inputNumber(num: number) {
    const sel = this.selectedCell();
    if (!sel || sel.isInitial || this.isSolved()) return;

    const b = [...this.board()];
    const targetIdx = b.findIndex(c => c.row === sel.row && c.col === sel.col);
    if (targetIdx === -1) return;

    const isCorrect = num === b[targetIdx].solution;
    b[targetIdx].val = num;

    if (!isCorrect) {
      b[targetIdx].isConflict = true;
      this.mistakes.update(m => m + 1);
      this.soundService.playGameOver();
    } else {
      b[targetIdx].isConflict = false;
      this.soundService.playEat();
    }

    this.board.set(b);
    this.selectedCell.set(b[targetIdx]);
    this.checkVictory();
  }

  eraseCell() {
    const sel = this.selectedCell();
    if (!sel || sel.isInitial || this.isSolved()) return;

    const b = [...this.board()];
    const targetIdx = b.findIndex(c => c.row === sel.row && c.col === sel.col);
    if (targetIdx !== -1) {
      b[targetIdx].val = 0;
      b[targetIdx].isConflict = false;
      this.board.set(b);
      this.soundService.playClick();
    }
  }

  useHint() {
    if (this.hintsLeft() <= 0 || this.isSolved()) return;

    const sel = this.selectedCell();
    const b = [...this.board()];
    
    let targetIdx = -1;
    if (sel && !sel.isInitial && sel.val !== sel.solution) {
      targetIdx = b.findIndex(c => c.row === sel.row && c.col === sel.col);
    } else {
      targetIdx = b.findIndex(c => c.val === 0);
    }

    if (targetIdx !== -1) {
      b[targetIdx].val = b[targetIdx].solution;
      b[targetIdx].isConflict = false;
      b[targetIdx].isInitial = true;
      this.hintsLeft.update(h => h - 1);
      this.board.set(b);
      this.soundService.playWin();
      this.checkVictory();
    }
  }

  checkVictory() {
    const b = this.board();
    const allFilled = b.every(c => c.val === c.solution);
    if (allFilled) {
      this.isSolved.set(true);
      this.soundService.playWin();
    }
  }

  private createSolvedBoard(): number[][] {
    const grid: number[][] = Array.from({ length: 9 }, () => Array(9).fill(0));
    
    const isValid = (g: number[][], r: number, c: number, num: number) => {
      for (let i = 0; i < 9; i++) {
        if (g[r][i] === num || g[i][c] === num) return false;
      }
      const boxR = Math.floor(r / 3) * 3;
      const boxC = Math.floor(c / 3) * 3;
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          if (g[boxR + i][boxC + j] === num) return false;
        }
      }
      return true;
    };

    const solve = (g: number[][]): boolean => {
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (g[r][c] === 0) {
            const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
            for (const n of nums) {
              if (isValid(g, r, c, n)) {
                g[r][c] = n;
                if (solve(g)) return true;
                g[r][c] = 0;
              }
            }
            return false;
          }
        }
      }
      return true;
    };

    solve(grid);
    return grid;
  }
}
