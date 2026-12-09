import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { EXPERIENCE } from '../data/resume';
import { MissionLog } from './mission-log';
import { PanelShell } from './panel-shell';

interface Employee {
  name: string;
  dept: string;
  status: 'Active' | 'On leave' | 'Onboarding';
}

/** Sample records for the demo only — not real company data. */
const SAMPLE: Employee[] = [
  { name: 'A. Santos', dept: 'Production', status: 'Active' },
  { name: 'J. Dela Cruz', dept: 'Quality', status: 'Active' },
  { name: 'M. Reyes', dept: 'Logistics', status: 'On leave' },
  { name: 'K. Bautista', dept: 'Production', status: 'Onboarding' },
  { name: 'R. Garcia', dept: 'Admin', status: 'Active' },
  { name: 'L. Mendoza', dept: 'Quality', status: 'Active' },
  { name: 'P. Villanueva', dept: 'Logistics', status: 'Active' },
  { name: 'T. Ramos', dept: 'Admin', status: 'Onboarding' },
];

@Component({
  selector: 'app-otek',
  imports: [PanelShell, MissionLog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-panel-shell planet="otek" subtitle="Building an HR information system end to end.">
      <app-mission-log [mission]="mission" />

      <section class="panel-section">
        <h2 class="panel-h">Simulator · HRIS console</h2>
        <p class="text-sm text-[var(--dim)] mt-0">
          A tiny re-imagining of the kind of HR tooling I worked on — rebuilt here with Angular signals. Sample data only.
        </p>

        <div class="card">
          <div class="grid grid-cols-3 gap-2 mb-3">
            @for (s of stats(); track s.label) {
              <div class="stat">
                <div class="stat-v">{{ s.value }}</div>
                <div class="hud-label">{{ s.label }}</div>
              </div>
            }
          </div>

          <div class="field mb-3">
            <label class="hud-label" for="hr-q">Search crew</label>
            <input id="hr-q" placeholder="Type a name…" [value]="query()" (input)="query.set($any($event.target).value)" />
          </div>

          <div class="flex flex-wrap gap-2 mb-3" role="group" aria-label="Filter by department">
            @for (d of depts; track d) {
              <button type="button" class="chip cursor-pointer" [class.on]="dept() === d" (click)="dept.set(d)">{{ d }}</button>
            }
          </div>

          <table class="w-full text-sm">
            <thead>
              <tr class="hud-label text-left">
                <th class="py-1 font-normal">Name</th>
                <th class="py-1 font-normal">Dept</th>
                <th class="py-1 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              @for (e of filtered(); track e.name) {
                <tr class="row">
                  <td class="py-1.5">{{ e.name }}</td>
                  <td class="py-1.5 text-[var(--dim)]">{{ e.dept }}</td>
                  <td class="py-1.5"><span class="pill" [attr.data-s]="e.status">{{ e.status }}</span></td>
                </tr>
              } @empty {
                <tr><td colspan="3" class="py-3 text-[var(--dim)]">No crew found.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </app-panel-shell>
  `,
  styles: `
    .stat { border: 1px solid var(--line); padding: 0.5rem 0.6rem; }
    .stat-v { font-family: var(--font-display); font-size: 1.3rem; color: var(--signal); }
    .chip.on { border-color: var(--signal); color: var(--signal); background: rgba(94, 242, 255, 0.15); }
    .row { border-top: 1px solid var(--line); animation: fade 0.3s both; }
    .pill { font-family: var(--font-mono); font-size: 0.68rem; padding: 2px 8px; border: 1px solid currentColor; }
    .pill[data-s='Active'] { color: var(--ok); }
    .pill[data-s='On leave'] { color: var(--amber); }
    .pill[data-s='Onboarding'] { color: var(--signal); }
    @keyframes fade { from { opacity: 0; transform: translateX(-6px); } }
  `,
})
export class Otek {
  protected readonly mission = EXPERIENCE.find((m) => m.planet === 'otek')!;
  protected readonly depts = ['All', ...new Set(SAMPLE.map((e) => e.dept))];
  protected readonly query = signal('');
  protected readonly dept = signal('All');

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const d = this.dept();
    return SAMPLE.filter((e) => (d === 'All' || e.dept === d) && e.name.toLowerCase().includes(q));
  });

  protected readonly stats = computed(() => {
    const list = this.filtered();
    return [
      { label: 'Crew', value: list.length },
      { label: 'Active', value: list.filter((e) => e.status === 'Active').length },
      { label: 'Onboard', value: list.filter((e) => e.status === 'Onboarding').length },
    ];
  });
}
