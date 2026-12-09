import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, output, signal } from '@angular/core';
import { PROFILE } from '../data/resume';

const SCRIPT: { text: string; tone?: 'ok' | 'warn' | 'accent' }[] = [
  { text: `BIOS ${PROFILE.callsign} // MISSION CONTROL v22.3` },
  { text: 'Initializing Angular core .......... ', tone: 'ok' },
  { text: 'Hydrating signals .................. ', tone: 'ok' },
  { text: 'Calibrating RxJS stream array ...... ', tone: 'ok' },
  { text: 'Lazy-loading star charts ........... ', tone: 'ok' },
  { text: 'Plotting course: Baguio City, PH ... ', tone: 'ok' },
  { text: `Pilot identified: ${PROFILE.name.toUpperCase()}`, tone: 'accent' },
  { text: 'ALL SYSTEMS NOMINAL', tone: 'accent' },
];

@Component({
  selector: 'app-boot-sequence',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'boot',
    role: 'dialog',
    'aria-label': 'Boot sequence. Press any key to skip.',
    '[class.leaving]': 'leaving()',
    '(click)': 'finish()',
    '(document:keydown)': 'finish()',
  },
  template: `
    <div class="boot-inner">
      <div class="boot-lines" aria-live="polite">
        @for (line of shown(); track $index) {
          <div class="boot-line" [class]="line.tone">
            <span class="prompt">&gt;</span> {{ line.text }}
            @if (line.tone === 'ok') {
              <span class="ok">[ OK ]</span>
            }
          </div>
        }
        <span class="cursor">▌</span>
      </div>
      <div class="bar"><div class="fill" [style.width.%]="progress()"></div></div>
      <div class="hint">CLICK OR PRESS ANY KEY TO SKIP</div>
    </div>
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: 100;
      display: grid;
      place-items: center;
      background: radial-gradient(ellipse at center, #07101f 0%, #020306 70%);
      font-family: var(--font-mono);
      cursor: pointer;
      transition: opacity 0.7s ease, filter 0.7s ease;
    }
    :host.leaving {
      opacity: 0;
      filter: blur(6px) brightness(2);
      pointer-events: none;
    }
    :host::after {
      content: '';
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.03) 0 1px, transparent 1px 3px);
    }
    .boot-inner {
      width: min(560px, 88vw);
    }
    .boot-lines {
      min-height: 15rem;
      font-size: 0.82rem;
      line-height: 1.9;
      color: var(--dim);
    }
    .boot-line {
      white-space: pre;
      overflow: hidden;
      animation: type 0.25s steps(20) both;
    }
    .boot-line.accent {
      color: var(--signal);
      text-shadow: 0 0 12px rgba(94, 242, 255, 0.6);
    }
    .prompt { color: var(--signal); }
    .ok { color: var(--ok); }
    .cursor { color: var(--signal); animation: blink 1s steps(1) infinite; }
    .bar {
      margin-top: 1.5rem;
      height: 2px;
      background: rgba(94, 242, 255, 0.12);
    }
    .fill {
      height: 100%;
      background: var(--signal);
      box-shadow: 0 0 12px var(--signal);
      transition: width 0.3s ease;
    }
    .hint {
      margin-top: 1rem;
      font-size: 0.62rem;
      letter-spacing: 0.3em;
      color: var(--dim);
      opacity: 0.6;
    }
    @keyframes type { from { max-width: 0; } to { max-width: 100%; } }
  `,
})
export class BootSequence {
  readonly done = output<void>();
  protected readonly shown = signal<typeof SCRIPT>([]);
  protected readonly progress = signal(0);
  protected readonly leaving = signal(false);
  private timers: ReturnType<typeof setTimeout>[] = [];
  private finished = false;

  constructor() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = reduced ? 90 : 340;
    afterNextRender(() => {
      SCRIPT.forEach((line, i) => {
        this.timers.push(
          setTimeout(() => {
            this.shown.update((l) => [...l, line]);
            this.progress.set(((i + 1) / SCRIPT.length) * 100);
          }, 250 + i * step),
        );
      });
      this.timers.push(setTimeout(() => this.finish(), 250 + SCRIPT.length * step + 500));
    });
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    this.timers.forEach(clearTimeout);
    this.progress.set(100);
    this.leaving.set(true);
    setTimeout(() => this.done.emit(), 700);
  }
}
