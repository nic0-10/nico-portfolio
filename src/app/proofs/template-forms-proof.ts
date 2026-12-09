import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-template-forms-proof',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">The template-driven way: <code>[(ngModel)]</code> two-way binding with validation declared right in the HTML.</p>
    <label>
      <span class="proof-label">What should I call you?</span>
      <input class="proof-input" name="visitor" [(ngModel)]="name" #m="ngModel" required minlength="2" placeholder="Type your name" />
    </label>
    <p class="hello">
      @if (m.valid) {
        Nice to meet you, <strong>{{ name }}</strong>.
      } @else if (m.dirty) {
        <span class="proof-err">{{ m.errors?.['required'] ? 'Don’t be shy.' : 'A little longer…' }}</span>
      } @else {
        <span class="text-[var(--muted)]">…waiting for you to type.</span>
      }
    </p>
    <p class="proof-meta">ngModel state → valid: {{ m.valid }} · dirty: {{ m.dirty }} · touched: {{ m.touched }}</p>
  `,
  styles: `
    code { font-family: var(--mono); font-size: 0.8rem; }
    .hello { margin: 12px 0 0; font-family: var(--hand); font-size: 1.5rem; color: var(--ink); min-height: 2rem; }
  `,
})
export class TemplateFormsProof {
  protected name = '';
}
