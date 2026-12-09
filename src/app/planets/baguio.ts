import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EXPERIENCE } from '../data/resume';
import { MissionLog } from './mission-log';
import { PanelShell } from './panel-shell';

@Component({
  selector: 'app-baguio',
  imports: [PanelShell, MissionLog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-panel-shell planet="baguio" subtitle="Case study · Baguio VISITA">
      <div class="banner" aria-hidden="true">
        <div class="fog"></div>
        <svg viewBox="0 0 400 90" preserveAspectRatio="none">
          <path d="M0 90 L0 60 L30 40 L55 58 L90 25 L120 55 L150 35 L185 60 L215 20 L250 55 L280 38 L315 62 L350 30 L400 58 L400 90 Z" />
        </svg>
        <span class="hud-label banner-txt">City of Pines · 1,540 m above sea level</span>
      </div>

      <app-mission-log [mission]="mission" />

      <section class="panel-section">
        <h2 class="panel-h">Partners</h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          @for (p of partners; track p.name) {
            <div class="card">
              <div class="hud-label">{{ p.kind }}</div>
              <div class="mt-1 font-medium">{{ p.name }}</div>
            </div>
          }
        </div>
      </section>

      <section class="panel-section">
        <h2 class="panel-h">Platform scope</h2>
        <ol class="flow">
          @for (s of scope; track s.t; let i = $index) {
            <li>
              <span class="n">0{{ i + 1 }}</span>
              <span>
                <strong>{{ s.t }}</strong>
                <small>{{ s.d }}</small>
              </span>
            </li>
          }
        </ol>
      </section>
    </app-panel-shell>
  `,
  styles: `
    .banner {
      position: relative;
      height: 96px;
      margin: -0.4rem 0 1.4rem;
      overflow: hidden;
      border: 1px solid var(--line);
      background: linear-gradient(180deg, #0c2236, #0f3a2c);
    }
    .banner svg { position: absolute; bottom: 0; width: 100%; height: 70%; fill: #071a12; }
    .fog {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent, rgba(220, 240, 255, 0.18), transparent);
      animation: fog 9s ease-in-out infinite alternate;
    }
    .banner-txt { position: absolute; left: 12px; top: 10px; color: #bfe9ff; }
    .flow { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
    .flow li { display: flex; gap: 14px; align-items: flex-start; }
    .n { font-family: var(--font-display); color: var(--signal); font-size: 1.1rem; min-width: 2rem; }
    .flow strong { display: block; }
    .flow small { color: var(--dim); }
    @keyframes fog { from { transform: translateX(-40%); } to { transform: translateX(40%); } }
  `,
})
export class Baguio {
  protected readonly mission = EXPERIENCE.find((m) => m.planet === 'baguio')!;
  protected readonly partners = [
    { kind: 'Built at', name: 'Altatech Solutions Inc.' },
    { kind: 'Partner', name: 'Department of Tourism' },
    { kind: 'Partner', name: 'Tourism Promotions Board' },
  ];
  protected readonly scope = [
    { t: 'Tourist registration', d: 'Web-based registration for visitors to the city.' },
    { t: 'Monitoring', d: 'Tracking and monitoring of tourist activity for the city.' },
    { t: 'Streamlined processes', d: 'Replacing manual steps so tourist processes run smoother.' },
  ];
}
