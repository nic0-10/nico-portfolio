import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

type Case = 'none' | 'expired' | 'role' | 'ok';

interface Check {
  name: string;
  pass: (c: Case) => boolean;
}

/** The order an API request is checked in before it reaches the data. */
const CHECKS: Check[] = [
  { name: 'Has a token?', pass: (c) => c !== 'none' },
  { name: 'Token valid & not expired?', pass: (c) => c !== 'none' && c !== 'expired' },
  { name: 'Allowed to do this (role)?', pass: (c) => c === 'ok' },
  { name: 'Input validated', pass: (c) => c === 'ok' },
];

const RESULT: Record<Case, { code: string; text: string }> = {
  none: { code: '401', text: 'Unauthorized — no token, request stops at the door.' },
  expired: { code: '401', text: 'Unauthorized — token expired, the client has to sign in again.' },
  role: { code: '403', text: 'Forbidden — signed in, but this role can’t approve permits.' },
  ok: { code: '200', text: 'OK — every check passed, the request reaches the data.' },
};

/** Interactive illustration of guarding an endpoint. Generic, not the client’s code. */
@Component({
  selector: 'app-endpoint-security-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">
      On the city permit systems I worked on the front end and on locking down the backend endpoints. Try sending a
      request to <code>POST /api/permits/:id/approve</code>:
    </p>

    <div class="cases" role="radiogroup" aria-label="Request to send">
      @for (c of cases; track c.id) {
        <button type="button" role="radio" [attr.aria-checked]="pick() === c.id" [class.on]="pick() === c.id" (click)="pick.set(c.id)">
          {{ c.label }}
        </button>
      }
    </div>

    <ol class="chain">
      @for (ch of checks; track ch.name; let i = $index) {
        <li [class.pass]="i < reached()" [class.fail]="i === stopAt()" [class.skip]="stopAt() >= 0 && i > stopAt()">
          <span class="mark" aria-hidden="true">{{ i === stopAt() ? '✕' : i < reached() ? '✓' : '·' }}</span>
          {{ ch.name }}
        </li>
      }
    </ol>

    <p class="res" [class.ok]="result().code === '200'" aria-live="polite">
      <strong>{{ result().code }}</strong> {{ result().text }}
    </p>
    <p class="proof-meta">A simplified illustration of the idea — not the client’s actual code.</p>
  `,
  styles: `
    code { font-family: var(--mono); font-size: 0.8rem; background: #f1ede3; padding: 1px 5px; border-radius: 3px; }
    .cases { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .cases button {
      padding: 6px 12px; border: 1px solid #d8d1c1; border-radius: 999px; background: #fff;
      font: inherit; font-size: 0.82rem; cursor: pointer; min-height: 36px;
    }
    .cases button.on { background: var(--navy); border-color: var(--navy); color: #fff; }
    .chain { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
    .chain li {
      display: flex; gap: 10px; align-items: center; padding: 7px 10px; border-radius: 4px;
      background: #fff; border: 1px solid #e3ddcf; font-size: 0.85rem; transition: opacity 0.25s, border-color 0.25s;
    }
    .mark { width: 1.2em; text-align: center; font-family: var(--mono); }
    .chain li.pass { border-color: #9cc9a6; }
    .chain li.pass .mark { color: #2f7a43; }
    .chain li.fail { border-color: #e0a0a0; background: #fdf3f3; }
    .chain li.fail .mark { color: #b03535; }
    .chain li.skip { opacity: 0.4; }
    .res { margin: 12px 0 0; font-size: 0.88rem; color: #b03535; }
    .res.ok { color: #2f7a43; }
    .res strong { font-family: var(--mono); margin-right: 6px; }
  `,
})
export class EndpointSecurityProof {
  protected readonly checks = CHECKS;
  protected readonly cases: { id: Case; label: string }[] = [
    { id: 'none', label: 'No token' },
    { id: 'expired', label: 'Expired token' },
    { id: 'role', label: 'Wrong role' },
    { id: 'ok', label: 'Valid admin' },
  ];
  protected readonly pick = signal<Case>('none');
  protected readonly result = computed(() => RESULT[this.pick()]);
  /** Index of the first failing check, or -1 when everything passes. */
  protected readonly stopAt = computed(() => CHECKS.findIndex((ch) => !ch.pass(this.pick())));
  protected readonly reached = computed(() => (this.stopAt() < 0 ? CHECKS.length : this.stopAt()));
}
