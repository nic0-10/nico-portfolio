import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, input } from '@angular/core';
import { PROOF_TITLES, ProofId } from '../data/resume';
import { AngularProof } from '../proofs/angular-proof';
import { CliProof } from '../proofs/cli-proof';
import { CitySystemProof } from '../proofs/city-system-proof';
import { EndpointSecurityProof } from '../proofs/endpoint-security-proof';
import { LazyProof } from '../proofs/lazy-proof';
import { ReactiveFormsProof } from '../proofs/reactive-forms-proof';
import { ResponsiveProof } from '../proofs/responsive-proof';
import { RouterProof } from '../proofs/router-proof';
import { RxjsProof } from '../proofs/rxjs-proof';
import { TemplateFormsProof } from '../proofs/template-forms-proof';
import { TypescriptProof } from '../proofs/typescript-proof';
import { VisitaProof } from '../proofs/visita-proof';
import { FoldState } from './fold-state';

/**
 * The paper flap that unfolds under a resume line.
 * Each proof sits in its own @defer block, so its code is only downloaded when opened.
 */
@Component({
  selector: 'app-fold',
  imports: [
    AngularProof,
    CliProof,
    ReactiveFormsProof,
    TemplateFormsProof,
    RxjsProof,
    RouterProof,
    LazyProof,
    TypescriptProof,
    ResponsiveProof,
    CitySystemProof,
    EndpointSecurityProof,
    VisitaProof,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fold', role: 'region', '[attr.aria-label]': '"Proof: " + title()', '[id]': '"fold-" + id()' },
  template: `
    <div class="fold-head">
      <span class="fold-kicker">proof</span>
      <span class="fold-title">{{ title() }}</span>
      <button type="button" class="fold-close" (click)="state.toggle(id())" [attr.aria-label]="'Fold ' + title() + ' back'">fold ↑</button>
    </div>
    <div class="fold-body">
      @switch (id()) {
        @case ('angular') { @defer { <app-angular-proof /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('cli') { @defer { <app-cli-proof /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('reactive-forms') { @defer { <app-reactive-forms-proof /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('template-forms') { @defer { <app-template-forms-proof /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('rxjs') { @defer { <app-rxjs-proof /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('router') { @defer { <app-router-proof /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('lazy-loading') { @defer { <app-lazy-proof /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('typescript') { @defer { <app-typescript-proof /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('responsive') { @defer { <app-responsive-proof /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('workpass') { @defer { <app-city-system-proof system="workpass" /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('buildpass') { @defer { <app-city-system-proof system="buildpass" /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('endpoint-security') { @defer { <app-endpoint-security-proof /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
        @case ('visita') { @defer { <app-visita-proof /> } @placeholder { <p class="fold-loading">unfolding…</p> } }
      }
    </div>
  `,
})
export class Fold {
  protected readonly state = inject(FoldState);
  readonly id = input.required<ProofId>();
  protected readonly title = computed(() => PROOF_TITLES[this.id()]);

  constructor() {
    const el = inject(ElementRef<HTMLElement>);
    afterNextRender(() => {
      const node = el.nativeElement as HTMLElement;
      if (this.state.fromLink() === this.id()) {
        node.scrollIntoView({ behavior: 'smooth', block: 'center' });
        this.state.fromLink.set(null);
        return;
      }
      // Bring a freshly opened fold into view if it unfolded below the screen (common on phones).
      setTimeout(() => {
        const r = node.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.7) node.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 350);
    });
  }
}
