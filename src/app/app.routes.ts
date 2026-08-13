import { Routes } from '@angular/router';
import { GamingZoneComponent } from './gaming-zone/gaming-zone.component';
import { SnakeComponent } from './games/snake/snake.component';
import { Puzzle2048Component } from './games/puzzle2048/puzzle2048.component';
import { SudokuComponent } from './games/sudoku/sudoku.component';
import { MemoryComponent } from './games/memory/memory.component';
import { WordJumbleComponent } from './games/word-jumble/word-jumble.component';

export const routes: Routes = [
  { path: '', component: GamingZoneComponent },
  { path: 'gaming-zone', component: GamingZoneComponent },
  { path: 'word-jumble', component: WordJumbleComponent },
  { path: 'snake', component: SnakeComponent },
  { path: 'puzzle', component: Puzzle2048Component },
  { path: 'sudoku', component: SudokuComponent },
  { path: 'memory', component: MemoryComponent },
  { path: '**', redirectTo: '' }
];
