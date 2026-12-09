import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FoldState } from '../resume/fold-state';

@Component({
  selector: 'app-lazy-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">
      You just triggered it. This panel’s code wasn’t part of the page until you clicked — it arrived
      <strong>{{ ms }} ms</strong> later.
    </p>
    <div class="proof-grid">
      <div>
        <div class="big">{{ chunks }}</div>
        <div class="proof-label">JavaScript files your browser has downloaded so far</div>
      </div>
      <div>
        <div class="big">12</div>
        <div class="proof-label">proofs on this resume — each one a separate &#64;defer chunk, fetched only if you open it</div>
      </div>
    </div>
    <p class="proof-meta">Open another proof, then reopen this one: the file count goes up. Recruiters who just skim never download any of it.</p>
  `,
  styles: `
    .big { font-family: var(--display); font-weight: 700; font-size: 2rem; color: var(--ink); line-height: 1; }
  `,
})
export class LazyProof {
  private readonly state = inject(FoldState);
  protected readonly ms = Math.max(1, Math.round(performance.now() - (this.state.requestedAt.get('lazy-loading') ?? performance.now())));
  protected readonly chunks = performance
    .getEntriesByType('resource')
    .filter((e) => /\.m?js(\?|$)/.test(e.name)).length;
}
