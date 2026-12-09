import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EDUCATION, PROFILE } from '../data/resume';
import { PanelShell } from './panel-shell';

@Component({
  selector: 'app-origin',
  imports: [PanelShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-panel-shell planet="origin" subtitle="Pilot profile — who's flying this thing.">
      <section class="panel-section">
        <h2 class="panel-h">Transmission</h2>
        @for (p of profile.about; track $index) {
          <p class="mt-0 mb-3 text-[1.02rem]">{{ p }}</p>
        }
      </section>

      <section class="panel-section">
        <h2 class="panel-h">Flight data</h2>
        <dl class="grid grid-cols-2 gap-3 m-0">
          @for (f of facts; track f.k) {
            <div class="card">
              <dt class="hud-label">{{ f.k }}</dt>
              <dd class="m-0 mt-1 font-medium">{{ f.v }}</dd>
            </div>
          }
        </dl>
      </section>

      <section class="panel-section">
        <h2 class="panel-h">Academy</h2>
        <div class="card flex gap-4 items-start">
          <div class="badge" aria-hidden="true">UC</div>
          <div>
            <div class="font-semibold">{{ edu.school }}</div>
            <div class="text-[var(--dim)] text-sm">{{ edu.degree }}</div>
            <div class="hud-label mt-2">{{ edu.years }}</div>
          </div>
        </div>
      </section>
    </app-panel-shell>
  `,
  styles: `
    .badge {
      flex: none;
      width: 46px;
      height: 46px;
      display: grid;
      place-items: center;
      font-family: var(--font-display);
      font-weight: 700;
      color: var(--signal);
      border: 1px solid var(--line-strong);
      clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
      background: rgba(94, 242, 255, 0.08);
    }
  `,
})
export class Origin {
  protected readonly profile = PROFILE;
  protected readonly edu = EDUCATION;
  protected readonly facts = [
    { k: 'Callsign', v: PROFILE.callsign },
    { k: 'Base', v: PROFILE.location },
    { k: 'Specialty', v: 'Angular · TypeScript' },
    { k: 'Status', v: PROFILE.available ? 'Open to missions' : 'On a mission' },
  ];
}
