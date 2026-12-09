import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavigationStore } from '../core/navigation.store';
import { PLANETS, PROFILE } from '../data/resume';

const MAX_DIST = Math.max(...PLANETS.map((p) => p.distance));

@Component({
  selector: 'app-hud-frame',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Top-left: identity -->
    <a routerLink="/" class="ident hud-top-left" aria-label="Return to bridge">
      <span class="hud-label">{{ profile.callsign }} // Mission Control</span>
      <span class="ident-name">{{ profile.name }}</span>
    </a>

    <!-- Top-right: telemetry -->
    <div class="telemetry">
      <div class="tele-row">
        <span class="hud-label">Local · {{ profile.location }}</span>
        <span class="tele-val">{{ clock() }}</span>
      </div>
      @if (profile.available) {
        <div class="tele-row status">
          <span class="status-dot"></span>
          <span class="hud-label" style="color: var(--ok)">Available for hire</span>
        </div>
      }
    </div>

    <!-- Bottom-left: radar + destinations -->
    <nav class="radar-wrap" aria-label="Destinations">
      <div class="radar" aria-hidden="true">
        <div class="sweep"></div>
        <svg viewBox="-50 -50 100 100">
          <circle r="46" class="ring" />
          <circle r="30" class="ring" />
          <circle r="14" class="ring" />
          @for (p of blips; track p.id) {
            <circle
              [attr.cx]="p.x"
              [attr.cy]="p.y"
              [attr.r]="p.id === 'core' ? 3.2 : 2"
              class="blip"
              [class.on]="store.current() === p.id || store.hovered() === p.id"
              [class.core]="p.id === 'core'"
            />
          }
        </svg>
      </div>
      <ul class="dest-list">
        @for (p of planets; track p.id) {
          <li>
            <a
              [routerLink]="['/planet', p.id]"
              class="dest"
              [class.active]="store.current() === p.id"
              (mouseenter)="store.hovered.set(p.id)"
              (mouseleave)="store.hovered.set(null)"
            >
              <span class="dest-code">{{ p.code }}</span>
              <span class="dest-name">{{ p.name }}</span>
              <span class="dest-section">{{ p.section }}</span>
            </a>
          </li>
        }
      </ul>
    </nav>

    <!-- Bottom-right: controls -->
    <div class="controls">
      <button type="button" class="btn btn-ghost mode" (click)="store.setLite(!store.liteMode())">
        {{ store.liteMode() ? '◇ 3D mode' : '◆ Lite mode' }}
      </button>
      <button type="button" class="btn" (click)="store.paletteOpen.set(true)" aria-keyshortcuts="Control+K">
        <kbd>Ctrl K</kbd> Command
      </button>
    </div>
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: 20;
      pointer-events: none;
      font-family: var(--font-mono);
    }
    :host > * { pointer-events: auto; }
    :host::before {
      content: '';
      position: absolute;
      inset: 14px;
      pointer-events: none;
      border: 1px solid rgba(94, 242, 255, 0.07);
    }
    .ident {
      position: absolute;
      top: 28px;
      left: 32px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      text-decoration: none;
    }
    .ident-name {
      font-family: var(--font-display);
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--ink);
      font-size: 0.95rem;
    }
    .telemetry {
      position: absolute;
      top: 28px;
      right: 32px;
      display: grid;
      gap: 6px;
      justify-items: end;
    }
    .tele-row { display: flex; align-items: center; gap: 10px; }
    .tele-val { color: var(--signal); font-size: 0.85rem; letter-spacing: 0.1em; }
    .radar-wrap {
      position: absolute;
      left: 32px;
      bottom: 28px;
      display: flex;
      align-items: flex-end;
      gap: 18px;
    }
    .radar {
      position: relative;
      width: 116px;
      height: 116px;
      border-radius: 50%;
      border: 1px solid var(--line);
      background: radial-gradient(circle, rgba(94, 242, 255, 0.06), transparent 70%);
      overflow: hidden;
    }
    .sweep {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      background: conic-gradient(from 0deg, rgba(94, 242, 255, 0.35), transparent 22%);
      animation: spin 4s linear infinite;
    }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .ring { fill: none; stroke: rgba(94, 242, 255, 0.14); stroke-width: 0.6; }
    .blip { fill: rgba(94, 242, 255, 0.55); transition: fill 0.2s, r 0.2s; }
    .blip.core { fill: var(--angular); }
    .blip.on { fill: #fff; filter: drop-shadow(0 0 3px var(--signal)); }
    .dest-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
    .dest {
      display: grid;
      grid-template-columns: 44px auto;
      column-gap: 10px;
      padding: 3px 10px 3px 8px;
      border-left: 1px solid transparent;
      text-decoration: none;
      color: var(--dim);
      transition: all 0.2s;
    }
    .dest-code { font-size: 0.6rem; letter-spacing: 0.15em; color: var(--signal); opacity: 0.7; grid-row: span 2; align-self: center; }
    .dest-name { font-size: 0.75rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink); }
    .dest-section { font-size: 0.6rem; letter-spacing: 0.08em; opacity: 0; max-height: 0; transition: all 0.2s; }
    .dest:hover, .dest.active {
      border-left-color: var(--signal);
      background: linear-gradient(90deg, rgba(94, 242, 255, 0.12), transparent);
    }
    .dest:hover .dest-section, .dest.active .dest-section { opacity: 1; max-height: 1rem; }
    .dest.active .dest-name { color: var(--signal); }
    .controls {
      position: absolute;
      right: 32px;
      bottom: 28px;
      display: flex;
      gap: 10px;
    }
    kbd {
      font-family: inherit;
      padding: 1px 5px;
      border: 1px solid var(--line-strong);
      font-size: 0.65rem;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 767px) {
      :host::before { display: none; }
      .ident { top: 16px; left: 16px; }
      .ident-name { font-size: 0.8rem; }
      .telemetry { top: 16px; right: 16px; }
      .telemetry .tele-row:first-child .hud-label { display: none; }
      .radar { display: none; }
      .radar-wrap {
        left: 0; right: 0; bottom: 0;
        padding: 8px 10px calc(8px + env(safe-area-inset-bottom));
        background: rgba(3, 4, 10, 0.9);
        border-top: 1px solid var(--line);
        backdrop-filter: blur(10px);
      }
      .dest-list { display: flex; overflow-x: auto; gap: 4px; width: 100%; }
      .dest { grid-template-columns: auto; padding: 6px 10px; border-left: 0; border-bottom: 1px solid transparent; white-space: nowrap; }
      .dest:hover, .dest.active { border-bottom-color: var(--signal); }
      .dest-code, .dest-section { display: none; }
      .controls { bottom: auto; top: 52px; right: 16px; }
      .controls .mode { display: none; }
      .controls .btn { padding: 0.4rem 0.6rem; font-size: 0.62rem; }
    }
  `,
})
export class HudFrame {
  protected readonly store = inject(NavigationStore);
  protected readonly profile = PROFILE;
  protected readonly planets = PLANETS;
  protected readonly blips = PLANETS.map((p) => ({
    id: p.id,
    x: (Math.cos(p.angle) * p.distance * 44) / MAX_DIST,
    y: (Math.sin(p.angle) * p.distance * 44) / MAX_DIST,
  }));
  protected readonly clock = signal(this.now());

  constructor() {
    const t = setInterval(() => this.clock.set(this.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(t));
  }

  private now() {
    return new Date().toLocaleTimeString('en-GB', { timeZone: PROFILE.timezone, hour12: false });
  }
}
