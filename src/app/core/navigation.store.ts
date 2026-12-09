import { Injectable, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { PlanetId, TOUR, planetById } from '../data/resume';

function detectLite(): boolean {
  if (typeof window === 'undefined') return true;
  const stored = localStorage.getItem('mc-mode');
  if (stored === 'lite') return true;
  if (stored === '3d') return false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.matchMedia('(max-width: 767px)').matches;
  return reduced || small || !hasWebGL();
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Single source of truth for where the ship is and what the HUD shows. */
@Injectable({ providedIn: 'root' })
export class NavigationStore {
  private readonly router = inject(Router);

  readonly current = signal<PlanetId | null>(null);
  readonly hovered = signal<PlanetId | null>(null);
  readonly booted = signal(sessionStorage.getItem('mc-booted') === '1');
  readonly paletteOpen = signal(false);
  readonly liteMode = signal(detectLite());
  readonly sceneReady = signal(false);

  readonly currentPlanet = computed(() => planetById(this.current()));

  constructor() {
    this.syncFromUrl(this.router.url);
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.syncFromUrl(e.urlAfterRedirects));
  }

  private syncFromUrl(url: string) {
    const match = /\/planet\/([a-z]+)/.exec(url);
    const planet = planetById(match?.[1]);
    this.current.set(planet?.id ?? null);
  }

  goto(id: PlanetId | null) {
    this.router.navigate(id ? ['/planet', id] : ['/']);
  }

  step(dir: 1 | -1) {
    const i = TOUR.indexOf(this.current() ?? TOUR[TOUR.length - 1]);
    const next = TOUR[(i + dir + TOUR.length) % TOUR.length];
    this.goto(next);
  }

  warp() {
    const options = TOUR.filter((p) => p !== this.current());
    this.goto(options[Math.floor(Math.random() * options.length)]);
  }

  finishBoot() {
    sessionStorage.setItem('mc-booted', '1');
    this.booted.set(true);
  }

  setLite(lite: boolean) {
    localStorage.setItem('mc-mode', lite ? 'lite' : '3d');
    this.liteMode.set(lite);
  }
}
