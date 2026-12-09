import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';

@Component({
  selector: 'app-responsive-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">Resize your browser window and watch this page rearrange itself.</p>
    <div class="ruler" aria-hidden="true">
      @for (b of breakpoints; track b.name) {
        <span class="zone" [class.on]="current().name === b.name">{{ b.name }}</span>
      }
    </div>
    <p class="m-0 mt-3">
      Your window is <strong>{{ width() }}px</strong> wide → <strong>{{ current().name }}</strong> layout:
      {{ current().does }}
    </p>
    <p class="proof-meta">CSS media queries + clamp() typography · no layout JavaScript</p>
  `,
  styles: `
    .ruler { display: flex; gap: 4px; }
    .zone {
      flex: 1;
      padding: 6px 0;
      text-align: center;
      font-family: var(--mono);
      font-size: 0.7rem;
      border: 1px solid #d6cfbf;
      border-radius: 4px;
      color: var(--muted);
      transition: all 0.25s;
    }
    .zone.on { background: var(--navy); color: #fff; border-color: var(--navy); }
  `,
})
export class ResponsiveProof {
  protected readonly breakpoints = [
    { name: 'phone', max: 640, does: 'stacked header, full-bleed paper, toolbar buttons fill the width.' },
    { name: 'laptop', max: 1359, does: 'my handwritten notes sit inline, under the lines they talk about.' },
    { name: 'wide', max: Infinity, does: 'my notes move out into the margins, like real annotations.' },
  ];
  protected readonly width = signal(window.innerWidth);
  protected readonly current = computed(() => this.breakpoints.find((b) => this.width() <= b.max)!);

  constructor() {
    const onResize = () => this.width.set(window.innerWidth);
    window.addEventListener('resize', onResize);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('resize', onResize));
  }
}
