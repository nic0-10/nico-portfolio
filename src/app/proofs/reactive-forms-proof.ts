import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PROFILE } from '../data/resume';

@Component({
  selector: 'app-reactive-forms-proof',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">A real reactive form. Fill it in and it drafts an email to me — watch the form state update as you type.</p>
    <div class="proof-grid">
      <form [formGroup]="form" (ngSubmit)="send()" novalidate class="grid gap-3">
        <label>
          <span class="proof-label">Your name</span>
          <input class="proof-input" formControlName="name" autocomplete="name" />
          @if (bad('name')) { <span class="proof-err">Required.</span> }
        </label>
        <label>
          <span class="proof-label">Your email</span>
          <input class="proof-input" type="email" formControlName="email" autocomplete="email" />
          @if (bad('email')) { <span class="proof-err">Needs a valid email.</span> }
        </label>
        <label>
          <span class="proof-label">What’s it about?</span>
          <select class="proof-input" formControlName="topic">
            <option>A job opening</option>
            <option>A freelance project</option>
            <option>Just saying hi</option>
          </select>
        </label>
        <label>
          <span class="proof-label">Message</span>
          <textarea class="proof-input" rows="3" formControlName="message"></textarea>
          @if (bad('message')) { <span class="proof-err">At least 10 characters.</span> }
        </label>
        <div><button class="proof-btn" type="submit">Draft the email</button></div>
        @if (sent()) { <p class="proof-meta m-0">Your mail app should have opened. Talk soon!</p> }
      </form>
      <pre class="proof-code">form.status = <span class="s">"{{ status() }}"</span>

form.value = {{ json() }}</pre>
    </div>
  `,
})
export class ReactiveFormsProof {
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly sent = signal(false);
  protected readonly form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    topic: ['A job opening'],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });
  protected readonly status = toSignal(this.form.statusChanges, { initialValue: this.form.status });
  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.value });
  protected readonly json = () => JSON.stringify(this.value(), null, 2);

  protected bad(name: 'name' | 'email' | 'message') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  send() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const subject = encodeURIComponent(`${v.topic} — from ${v.name}`);
    const body = encodeURIComponent(`${v.message}\n\n${v.name} · ${v.email}`);
    location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    this.sent.set(true);
  }
}
