import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavigationStore } from '../core/navigation.store';
import { PLANETS, PROFILE } from '../data/resume';

/** Home view — the bridge. Hero text over the star map. */
@Component({
  selector: 'app-bridge',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero" aria-labelledby="hero-name">
      <p class="hud-label kicker"><span class="line"></span> Incoming transmission</p>
      <h1 id="hero-name">
        <span class="first">{{ profile.firstName }}</span>
        <span class="last">{{ profile.lastName }}</span>
      </h1>
      <p class="role">{{ profile.role }}</p>
      <p class="pitch">
        I build fast, clean, intuitive interfaces with Angular. Pick a planet to explore my work — or press
        <kbd>Ctrl K</kbd> and type a command.
      </p>
      <div class="cta">
        <a class="btn" routerLink="/planet/origin">▸ Begin tour</a>
        <a class="btn btn-ghost" routerLink="/planet/comms">Open comms</a>
      </div>

      @if (store.liteMode()) {
        <ul class="grid" aria-label="Destinations">
          @for (p of planets; track p.id) {
            <li>
              <a class="dest card" [routerLink]="['/planet', p.id]" [style.--tint]="p.atmosphere">
                <span class="orb"></span>
                <span>
                  <span class="hud-label">{{ p.code }} · {{ p.section }}</span>
                  <strong>{{ p.name }}</strong>
                  <small>{{ p.blurb }}</small>
                </span>
              </a>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    :host {
      position: fixed;
      z-index: 10;
      inset: 0;
      display: flex;
      overflow-y: auto;
      padding: 96px clamp(32px, 6vw, 110px) 170px;
      box-sizing: border-box;
      pointer-events: none;
    }
    .hero {
      margin: auto 0;
      width: min(560px, 100%);
    }
    :host-context(.lite) .hero { width: min(760px, 100%); }
    /* Only the buttons catch clicks, so planets behind the headline stay clickable. */
    .cta, .grid, kbd { pointer-events: auto; }
    .hero > *:not(.grid) { animation: rise 0.9s cubic-bezier(0.2, 0.9, 0.2, 1) both; }
    .hero > :nth-child(2) { animation-delay: 0.1s; }
    .hero > :nth-child(3) { animation-delay: 0.2s; }
    .hero > :nth-child(4) { animation-delay: 0.3s; }
    .hero > :nth-child(5) { animation-delay: 0.4s; }
    .kicker { display: flex; align-items: center; gap: 12px; color: var(--signal); margin: 0 0 1rem; }
    .line { width: 36px; height: 1px; background: var(--signal); }
    h1 {
      margin: 0;
      font-family: var(--font-display);
      font-weight: 900;
      line-height: 0.92;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      font-size: clamp(3rem, 8vw, 6.2rem);
    }
    .first { display: block; color: #fff; text-shadow: 0 0 40px rgba(94, 242, 255, 0.35); }
    .last {
      display: block;
      color: transparent;
      -webkit-text-stroke: 1px rgba(94, 242, 255, 0.85);
    }
    .role {
      margin: 1.2rem 0 0;
      font-family: var(--font-mono);
      letter-spacing: 0.2em;
      text-transform: uppercase;
      font-size: 0.85rem;
      color: var(--amber);
    }
    .pitch { margin: 1rem 0 0; max-width: 34rem; color: var(--ink); line-height: 1.65; font-size: 1.05rem; }
    kbd {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      padding: 1px 6px;
      border: 1px solid var(--line-strong);
      color: var(--signal);
    }
    .cta { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 1.8rem; }
    .grid { list-style: none; padding: 0; margin: 2rem 0 0; display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); }
    .dest {
      display: flex;
      gap: 12px;
      align-items: center;
      text-decoration: none;
      color: var(--ink);
      transition: border-color 0.2s, background 0.2s;
    }
    .dest:hover { border-color: var(--tint); background: rgba(94, 242, 255, 0.07); }
    .dest strong { display: block; font-family: var(--font-display); letter-spacing: 0.08em; text-transform: uppercase; font-size: 0.9rem; margin: 2px 0; }
    .dest small { color: var(--dim); font-size: 0.78rem; }
    .orb {
      flex: none;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #fff, var(--tint) 45%, #000 100%);
      box-shadow: 0 0 18px var(--tint);
    }
    @keyframes rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
    @media (max-width: 767px) {
      :host { padding: 100px 16px 80px; pointer-events: auto; }
      .pitch { font-size: 0.95rem; }
    }
  `,
})
export class Bridge {
  protected readonly store = inject(NavigationStore);
  protected readonly profile = PROFILE;
  protected readonly planets = PLANETS;
}
