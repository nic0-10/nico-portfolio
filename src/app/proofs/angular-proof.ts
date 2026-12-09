import { ChangeDetectionStrategy, Component, VERSION, computed, signal } from '@angular/core';

@Component({
  selector: 'app-angular-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">
      This page is built with <strong>Angular {{ version }}</strong> — that number is read live from the framework, not typed by me.
      Here’s what the page you’re reading actually uses:
    </p>
    <ul class="m-0 pl-5">
      <li><strong>Standalone components</strong> — no NgModules anywhere.</li>
      <li><strong>Signals</strong> — the “proofs opened” counter at the top is one.</li>
      <li><strong>&#64;defer</strong> — this panel’s code was downloaded the moment you clicked.</li>
      <li><strong>animate.enter / animate.leave</strong> — the paper fold you just saw.</li>
      <li><strong>Zoneless change detection</strong> — no zone.js in the bundle.</li>
    </ul>

    <div class="demo">
      <button type="button" class="proof-btn" (click)="count.update((n) => n + 1)">count.update(n =&gt; n + 1)</button>
      <code>count() = {{ count() }}</code>
      <code>doubled() = {{ doubled() }}</code>
    </div>
    <p class="proof-meta">signal() + computed() — the same primitives that power this page.</p>
  `,
  styles: `
    .demo { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 14px; }
    code { font-family: var(--mono); font-size: 0.8rem; color: var(--ink); }
  `,
})
export class AngularProof {
  protected readonly version = VERSION.full;
  protected readonly count = signal(0);
  protected readonly doubled = computed(() => this.count() * 2);
}
