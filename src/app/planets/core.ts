import { ChangeDetectionStrategy, Component, WritableSignal, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, interval, map, share } from 'rxjs';
import { SKILLS } from '../data/resume';
import { PanelShell } from './panel-shell';

interface Marble {
  id: number;
  v: number;
}

@Component({
  selector: 'app-core',
  imports: [PanelShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-panel-shell planet="core" subtitle="The star everything else orbits.">
      <section class="panel-section">
        <h2 class="panel-h">Orbital map</h2>
        <div class="flex flex-wrap gap-2 mb-4" role="tablist" aria-label="Skill groups">
          @for (g of groups; track g.name; let i = $index) {
            <button type="button" role="tab" class="chip cursor-pointer" [class.on]="active() === i" [attr.aria-selected]="active() === i" (click)="active.set(i)">
              {{ g.name }}
            </button>
          }
        </div>

        <div class="system" aria-hidden="true">
          <div class="sun">
            <svg viewBox="0 0 250 250" width="34" height="34">
              <path fill="#fff" d="M125 30 31 63l14 123 80 44 80-44 14-123z" opacity=".95" />
              <path fill="#dd0031" d="M125 52 66 184h22l12-30h50l12 30h22L125 52zm17 84h-34l17-41z" />
            </svg>
          </div>
          @for (s of current().items; track s; let i = $index) {
            <div class="orbit" [style.--r]="70 + (i % 3) * 34 + 'px'" [style.--d]="14 + (i % 3) * 6 + 's'" [style.--start]="(360 / current().items.length) * i + 'deg'">
              <span class="moon">{{ s }}</span>
            </div>
          }
        </div>

        <ul class="flex flex-wrap gap-2 p-0 m-0 list-none mt-4" [attr.aria-label]="current().name">
          @for (s of current().items; track s) {
            <li class="chip">{{ s }}</li>
          }
        </ul>
      </section>

      <section class="panel-section">
        <h2 class="panel-h">Live · RxJS stream array</h2>
        <p class="text-sm text-[var(--dim)] mt-0">These marbles are real observables running in this page right now.</p>
        <div class="lanes">
          @for (lane of lanes(); track lane.op) {
            <div class="lane">
              <code>{{ lane.op }}</code>
              <div class="track">
                @for (m of lane.items; track m.id) {
                  <span class="marble" [class.alt]="lane.alt">{{ m.v }}</span>
                }
              </div>
            </div>
          }
        </div>
      </section>
    </app-panel-shell>
  `,
  styles: `
    .chip.on { border-color: var(--angular); color: #fff; background: rgba(255, 61, 90, 0.2); }
    .system {
      position: relative;
      height: 260px;
      display: grid;
      place-items: center;
      overflow: hidden;
    }
    .sun {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: radial-gradient(circle, #ff6b6b, #dd0031 60%, #5a0014);
      box-shadow: 0 0 40px #ff3d5a, 0 0 90px rgba(255, 61, 90, 0.4);
      z-index: 2;
    }
    .orbit {
      position: absolute;
      left: 50%;
      top: 50%;
      width: calc(var(--r) * 2);
      height: calc(var(--r) * 2);
      margin: calc(var(--r) * -1) 0 0 calc(var(--r) * -1);
      border: 1px dashed rgba(94, 242, 255, 0.15);
      border-radius: 50%;
      animation: orbit var(--d) linear infinite;
      transform: rotate(var(--start));
    }
    .moon {
      position: absolute;
      top: -10px;
      left: 50%;
      transform: translateX(-50%);
      font-family: var(--font-mono);
      font-size: 0.66rem;
      white-space: nowrap;
      padding: 2px 8px;
      border: 1px solid var(--line-strong);
      background: rgba(3, 4, 10, 0.85);
      color: var(--ink);
      animation: counter var(--d) linear infinite;
    }
    @keyframes orbit { from { transform: rotate(var(--start)); } to { transform: rotate(calc(var(--start) + 360deg)); } }
    @keyframes counter { from { transform: translateX(-50%) rotate(calc(var(--start) * -1)); } to { transform: translateX(-50%) rotate(calc(var(--start) * -1 - 360deg)); } }
    .lanes { display: grid; gap: 10px; }
    .lane code { font-family: var(--font-mono); font-size: 0.72rem; color: var(--amber); }
    .track {
      position: relative;
      height: 30px;
      margin-top: 4px;
      border-bottom: 1px solid var(--line-strong);
      overflow: hidden;
    }
    .track::after { content: '▸'; position: absolute; right: 0; bottom: -9px; color: var(--signal); }
    .marble {
      position: absolute;
      bottom: 4px;
      left: 0;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-family: var(--font-mono);
      font-size: 0.6rem;
      color: #02030a;
      background: var(--signal);
      box-shadow: 0 0 10px var(--signal);
      animation: travel 6s linear forwards;
    }
    .marble.alt { background: var(--angular); box-shadow: 0 0 10px var(--angular); color: #fff; }
    @keyframes travel { from { left: 0; } to { left: calc(100% - 22px); opacity: 0.2; } }
  `,
})
export class Core {
  protected readonly groups = SKILLS;
  protected readonly active = signal(0);
  protected readonly current = computed(() => this.groups[this.active()]);

  private readonly source = signal<Marble[]>([]);
  private readonly evens = signal<Marble[]>([]);
  private readonly mapped = signal<Marble[]>([]);
  protected readonly lanes = computed(() => [
    { op: 'interval(800)', items: this.source(), alt: false },
    { op: 'filter(n => n % 2 === 0)', items: this.evens(), alt: false },
    { op: 'map(n => n * 10)', items: this.mapped(), alt: true },
  ]);

  constructor() {
    let id = 0;
    const push = (s: WritableSignal<Marble[]>, v: number) => s.update((list) => [...list.slice(-7), { id: id++, v }]);
    const tick$ = interval(800).pipe(
      map((n) => n + 1),
      share(),
      takeUntilDestroyed(),
    );
    const even$ = tick$.pipe(filter((n) => n % 2 === 0));
    tick$.subscribe((n) => push(this.source, n));
    even$.subscribe((n) => push(this.evens, n));
    even$.pipe(map((n) => n * 10)).subscribe((n) => push(this.mapped, n));
  }
}
