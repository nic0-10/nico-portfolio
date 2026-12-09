import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PROFILE } from '../data/resume';
import { PanelShell } from './panel-shell';

@Component({
  selector: 'app-comms',
  imports: [PanelShell, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-panel-shell planet="comms" subtitle="Open a channel — I reply fast.">
      <section class="panel-section">
        <h2 class="panel-h">Direct frequencies</h2>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn" (click)="copyEmail()">
            {{ copied() ? '✓ Copied' : '⧉ ' + profile.email }}
          </button>
          <a class="btn btn-ghost" [href]="profile.resumeUrl" download>⤓ Resume PDF</a>
          @if (profile.links.github) {
            <a class="btn btn-ghost" [href]="profile.links.github" target="_blank" rel="noopener">GitHub ↗</a>
          }
          @if (profile.links.linkedin) {
            <a class="btn btn-ghost" [href]="profile.links.linkedin" target="_blank" rel="noopener">LinkedIn ↗</a>
          }
        </div>
      </section>

      <section class="panel-section">
        <h2 class="panel-h">Transmit message</h2>
        @if (sent()) {
          <div class="card sent" role="status">
            <div class="hud-label" style="color: var(--ok)">Transmission ready</div>
            <p class="mb-0 mt-2">Your mail app should have opened with the message. Talk soon!</p>
            <button type="button" class="btn btn-ghost mt-3" (click)="sent.set(false)">New message</button>
          </div>
        } @else {
          <form class="grid gap-3" [formGroup]="form" (ngSubmit)="send()" novalidate>
            <div class="field">
              <label class="hud-label" for="c-name">Callsign / name</label>
              <input id="c-name" formControlName="name" autocomplete="name" />
              @if (showError('name')) {
                <span class="err">Name required.</span>
              }
            </div>
            <div class="field">
              <label class="hud-label" for="c-email">Return frequency (email)</label>
              <input id="c-email" type="email" formControlName="email" autocomplete="email" />
              @if (showError('email')) {
                <span class="err">Valid email required.</span>
              }
            </div>
            <div class="field">
              <label class="hud-label" for="c-msg">Message</label>
              <textarea id="c-msg" rows="5" formControlName="message"></textarea>
              @if (showError('message')) {
                <span class="err">At least 10 characters.</span>
              }
            </div>
            <div>
              <button class="btn" type="submit">▸ Transmit</button>
            </div>
          </form>
        }
      </section>
    </app-panel-shell>
  `,
  styles: `
    .sent { border-color: rgba(87, 242, 135, 0.4); }
  `,
})
export class Comms {
  protected readonly profile = PROFILE;
  protected readonly copied = signal(false);
  protected readonly sent = signal(false);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  protected showError(name: 'name' | 'email' | 'message') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  async copyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  }

  send() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, email, message } = this.form.getRawValue();
    const subject = encodeURIComponent(`Portfolio contact from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    this.sent.set(true);
    this.form.reset();
  }
}
