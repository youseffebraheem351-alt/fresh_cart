import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal, effect } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly storageKey = 'freshcart-theme';
  private readonly document = inject(DOCUMENT);

  mode = signal<ThemeMode>(this.getInitialTheme());

  constructor() {
    effect(() => {
      const value = this.mode();
      const root = this.document.documentElement;
      if (value === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      try {
        localStorage.setItem(this.storageKey, value);
      } catch {
        /* ignore storage errors */
      }
    });
  }

  toggle(): void {
    this.mode.set(this.mode() === 'dark' ? 'light' : 'dark');
  }

  private getInitialTheme(): ThemeMode {
    try {
      const saved = localStorage.getItem(this.storageKey) as ThemeMode | null;
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {
      /* ignore storage errors */
    }
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }
}
