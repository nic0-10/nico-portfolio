import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavigationStore } from '../core/navigation.store';
import { PlanetId, TOUR, planetById } from '../data/resume';

/** Glass side-panel that wraps every planet's content. */
@Component({
  selector: 'app-panel-shell',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="panel hud-glass corner-frame" [attr.aria-labelledby]="'h-' + planet()">
      <header class="head">
        <div class="hud-label">{{ def()?.code }} · {{ def()?.section }}</div>
        <h1 [id]="'h-' + planet()">{{ def()?.name }}</h1>
        @if (subtitle()) {
          <p class="sub">{{ subtitle() }}</p>
        }
        <a routerLink="/" class="close" aria-label="Back to the bridge (Esc)">✕</a>
      </header>

      <div class="body">
        <ng-content />
      </div>

      <footer class="foot">
        <button type="button" class="btn btn-ghost" (click)="store.step(-1)">◂ {{ prev()?.name }}</button>
        <button type="button" class="btn" (click)="store.step(1)">{{ next()?.name }} ▸</button>
      </footer>
    </article>
  `,
  styles: `
    :host {
      position: fixed;
      z-index: 10;
      top: 92px;
      right: 32px;
      bottom: 92px;
      width: min(540px, calc(100vw - 64px));
      display: flex;
      pointer-events: none;
    }
    .panel {
      pointer-events: auto;
      display: flex;
      flex-direction: column;
      width: 100%;
      max-height: 100%;
      animation: dock 0.7s cubic-bezier(0.2, 0.9, 0.2, 1) both;
      animation-delay: 0.45s;
    }
    .head {
      position: relative;
      padding: 1.5rem 4rem 1.1rem 1.6rem;
      border-bottom: 1px solid var(--line);
    }
    h1 {
      margin: 0.35rem 0 0;
      font-family: var(--font-display);
      font-size: clamp(1.5rem, 2.6vw, 2.1rem);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      background: linear-gradient(90deg, #fff, var(--signal));
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .sub { margin: 0.4rem 0 0; color: var(--dim); font-size: 0.92rem; }
    .close {
      position: absolute;
      top: 1.1rem;
      right: 1.2rem;
      width: 32px;
      height: 32px;
      display: grid;
      place-items: center;
      border: 1px solid var(--line);
      color: var(--dim);
      text-decoration: none;
      transition: all 0.2s;
    }
    .close:hover { color: var(--signal); border-color: var(--signal); }
    .body {
      padding: 1.4rem 1.6rem;
      overflow-y: auto;
      flex: 1;
      line-height: 1.6;
    }
    .foot {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      padding: 0.9rem 1.6rem;
      border-top: 1px solid var(--line);
    }
    @keyframes dock {
      from { opacity: 0; transform: translateX(40px); filter: blur(6px); }
      to { opacity: 1; transform: none; filter: none; }
    }
    @media (max-width: 767px) {
      :host { top: 96px; right: 10px; left: 10px; bottom: 64px; width: auto; }
      .panel { animation-delay: 0s; }
      .head, .body, .foot { padding-left: 1.1rem; padding-right: 1.1rem; }
      .foot .btn { font-size: 0.62rem; padding: 0.5rem 0.7rem; }
    }
  `,
})
export class PanelShell {
  protected readonly store = inject(NavigationStore);
  readonly planet = input.required<PlanetId>();
  readonly subtitle = input<string>('');
  protected readonly def = computed(() => planetById(this.planet()));
  private readonly index = computed(() => TOUR.indexOf(this.planet()));
  protected readonly prev = computed(() => planetById(TOUR[(this.index() - 1 + TOUR.length) % TOUR.length]));
  protected readonly next = computed(() => planetById(TOUR[(this.index() + 1) % TOUR.length]));
}
