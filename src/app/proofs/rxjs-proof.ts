import { ChangeDetectionStrategy, Component, WritableSignal, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, interval, map, share } from 'rxjs';

interface Marble {
  id: number;
  v: number;
}

@Component({
  selector: 'app-rxjs-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">These marbles are real observables running in your browser right now — one source, piped through operators.</p>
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
    <p class="proof-meta">interval(800).pipe(share()) → filter → map · unsubscribed automatically when you fold this away</p>
  `,
  styles: `
    .lane + .lane { margin-top: 10px; }
    code { font-family: var(--mono); font-size: 0.72rem; color: var(--navy); }
    .track { position: relative; height: 28px; margin-top: 4px; border-bottom: 1.5px solid var(--navy); overflow: hidden; }
    .marble {
      position: absolute;
      bottom: 4px;
      left: 0;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-family: var(--mono);
      font-size: 0.58rem;
      color: #fff;
      background: var(--navy);
      animation: travel 6s linear forwards;
    }
    .marble.alt { background: var(--ink); }
    @keyframes travel { to { left: calc(100% - 20px); opacity: 0.25; } }
  `,
})
export class RxjsProof {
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
    const push = (s: WritableSignal<Marble[]>, v: number) => s.update((l) => [...l.slice(-7), { id: id++, v }]);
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
