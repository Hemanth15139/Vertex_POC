import { Injectable, signal } from '@angular/core';

export interface UserProfile {
  username: string;
  isLoggedIn: boolean;
  friendName?: string;
  scores: {
    tambola: number;
    ludoWins: number;
    unoWins: number;
    snake: number;
    puzzle2048: number;
    sudoku: number;
    memory: number;
    jumbleStreak: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  currentUser = signal<UserProfile>({
    username: '',
    isLoggedIn: false,
    friendName: 'Friend',
    scores: {
      tambola: 0,
      ludoWins: 0,
      unoWins: 0,
      snake: 0,
      puzzle2048: 0,
      sudoku: 0,
      memory: 0,
      jumbleStreak: 0,
    },
  });

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    const savedUser = localStorage.getItem('vertex_auth_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        this.currentUser.set(parsed);
      } catch (e) {
        // Fallback
      }
    }
  }

  login(player1Name: string, passwordInput: string, player2Name: string = 'Friend'): { success: boolean; message: string } {
    const cleanP1 = player1Name.trim().toLowerCase();

    // Validate Hemu & 123 (or friend login)
    if ((cleanP1 === 'hemu' || cleanP1 === 'friend' || cleanP1 === 'mouli') && passwordInput === '123') {
      const p1Display = cleanP1 === 'hemu' ? 'Hemu' : player1Name;
      const p2Display = player2Name.trim() || 'Friend';

      const updatedScores = {
        tambola: parseInt(localStorage.getItem(`${cleanP1}_tambola_score`) || '0', 10),
        ludoWins: parseInt(localStorage.getItem(`${cleanP1}_ludo_wins`) || '0', 10),
        unoWins: parseInt(localStorage.getItem(`${cleanP1}_uno_wins`) || '0', 10),
        snake: parseInt(localStorage.getItem('snake_high_score') || '0', 10),
        puzzle2048: parseInt(localStorage.getItem('2048_best_score') || '0', 10),
        sudoku: parseInt(localStorage.getItem('sudoku_score') || '0', 10),
        memory: parseInt(localStorage.getItem('memory_score') || '0', 10),
        jumbleStreak: parseInt(localStorage.getItem('jumble_best_streak') || '0', 10),
      };

      const userProfile: UserProfile = {
        username: p1Display,
        friendName: p2Display,
        isLoggedIn: true,
        scores: updatedScores,
      };

      this.currentUser.set(userProfile);
      localStorage.setItem('vertex_auth_user', JSON.stringify(userProfile));
      return { success: true, message: `Welcome back ${p1Display} & ${p2Display}! Multi-player unlocked.` };
    }

    return { success: false, message: 'Invalid credentials! Try Username: hemu and Password: 123' };
  }

  logout() {
    const loggedOut: UserProfile = {
      username: '',
      isLoggedIn: false,
      friendName: 'Friend',
      scores: {
        tambola: 0,
        ludoWins: 0,
        unoWins: 0,
        snake: 0,
        puzzle2048: 0,
        sudoku: 0,
        memory: 0,
        jumbleStreak: 0,
      },
    };
    this.currentUser.set(loggedOut);
    localStorage.removeItem('vertex_auth_user');
  }

  updateScore(gameKey: keyof UserProfile['scores'], points: number) {
    const current = this.currentUser();
    if (!current.isLoggedIn) return;

    const newScores = { ...current.scores };
    newScores[gameKey] = (newScores[gameKey] || 0) + points;

    const updatedUser: UserProfile = {
      ...current,
      scores: newScores,
    };

    this.currentUser.set(updatedUser);
    localStorage.setItem('vertex_auth_user', JSON.stringify(updatedUser));
  }
}
