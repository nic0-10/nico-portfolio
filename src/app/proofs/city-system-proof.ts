import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

type System = 'workpass' | 'buildpass';

interface Info {
  name: string;
  what: string;
  url: string;
  offices: string[];
  flow: string[];
}

const INFO: Record<System, Info> = {
  workpass: {
    name: 'WorkPASS',
    what: 'Baguio City’s online work permit application. Applicants file once; the offices involved review it in parallel; the permit comes back as a digital pass with a QR code to hand to the employer.',
    // Real address: https://workpass.baguio.gov.ph/login — down (404) as of Dec 2026, so not linked.
    // When it's back up, put it here and add `live` to WorkPASS in data/resume.ts.
    url: '',
    offices: ['City Mayor’s Office', 'Public Employment Service Office', 'City Health Services Office', 'Baguio City Police Office'],
    flow: ['Apply online', 'Offices review in parallel', 'Digital permit + QR'],
  },
  buildpass: {
    name: 'BuildPASS',
    what: 'Baguio City’s online building permit application. One place to submit requirements to every office involved, with real-time tracking of the application and messaging between evaluators and applicants.',
    url: 'https://buildpass.baguio.gov.ph',
    offices: ['Every office that evaluates a building permit, in one system'],
    flow: ['Submit requirements once', 'Track it in real time', 'Message the evaluator'],
  },
};

/** WorkPASS and BuildPASS: what the system does, and the part I played on the team. */
@Component({
  selector: 'app-city-system-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead"><strong>{{ info().name }}</strong> — {{ info().what }}</p>

    <span class="proof-label">How an application moves (tap a step)</span>
    <ol class="flow">
      @for (s of info().flow; track s; let i = $index) {
        <li>
          <button type="button" [class.done]="i <= step()" (click)="step.set(i)">{{ i + 1 }}. {{ s }}</button>
        </li>
      }
    </ol>

    <div class="proof-grid">
      <div class="box">
        <span class="proof-label">Offices connected</span>
        <ul>
          @for (o of info().offices; track o) {
            <li>{{ o }}</li>
          }
        </ul>
      </div>
      <div class="box">
        <span class="proof-label">My part on the team</span>
        <ul>
          <li>Front-end screens and features</li>
          <li>Securing the backend API endpoints</li>
          <li>Working with the rest of the dev team</li>
        </ul>
      </div>
    </div>
    <p class="proof-meta">
      @if (info().url; as url) {
        It’s live: <a [href]="url" target="_blank" rel="noopener">{{ url.replace('https://', '') }} ↗</a>.
      }
      The code belongs to the city, so I can’t show it here — happy to walk through it in an interview.
    </p>
  `,
  styles: `
    .flow { display: flex; flex-wrap: wrap; gap: 8px; margin: 6px 0 14px; padding: 0; list-style: none; }
    .flow button {
      padding: 6px 12px; border: 1px dashed #b9b2a2; border-radius: 999px; background: #fff;
      font: inherit; font-size: 0.82rem; color: var(--muted); cursor: pointer;
      transition: background 0.25s, color 0.25s, border-color 0.25s;
    }
    .flow button.done { background: var(--marker); border: 1px solid transparent; color: var(--text); }
    .box { background: #fff; border: 1px solid #e3ddcf; border-radius: 4px; padding: 10px 12px; }
    ul { margin: 0; padding-left: 18px; font-size: 0.85rem; }
    a { color: var(--ink); }
  `,
})
export class CitySystemProof {
  readonly system = input.required<System>();
  protected readonly info = computed(() => INFO[this.system()]);
  protected readonly step = signal(0);
}
