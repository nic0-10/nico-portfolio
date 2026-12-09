import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

interface Employee {
  name: string;
  dept: string;
  status: 'Active' | 'On leave' | 'Onboarding';
}

/** Made-up records for the demo — not company data. */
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
  selector: 'app-hris-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">
      The original was PHP and belongs to the company, so I can’t show it. This is a small re-creation of the kind of
      employee screen HR used every day — rebuilt in Angular. <em>Sample data only.</em>
    </p>
    <div class="stats">
      @for (s of stats(); track s.label) {
        <div><strong>{{ s.value }}</strong><span>{{ s.label }}</span></div>
      }
    </div>
    <input class="proof-input mt-3" placeholder="Search employees…" [value]="query()" (input)="query.set($any($event.target).value)" aria-label="Search employees" />
    <div class="flex flex-wrap gap-2 mt-2" role="group" aria-label="Filter by department">
      @for (d of depts; track d) {
        <button type="button" class="proof-chip" [class.on]="dept() === d" (click)="dept.set(d)">{{ d }}</button>
      }
    </div>
    <table>
      <thead><tr><th>Name</th><th>Department</th><th>Status</th></tr></thead>
      <tbody>
        @for (e of rows(); track e.name) {
          <tr><td>{{ e.name }}</td><td>{{ e.dept }}</td><td><span class="pill" [attr.data-s]="e.status">{{ e.status }}</span></td></tr>
        } @empty {
          <tr><td colspan="3" class="empty">No one matches.</td></tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .stats div { background: #fff; border: 1px solid #e3ddcf; border-radius: 4px; padding: 8px 10px; display: flex; flex-direction: column; }
    .stats strong { font-family: var(--display); font-size: 1.4rem; color: var(--navy); line-height: 1.1; }
    .stats span { font-size: 0.72rem; color: var(--muted); }
    table { width: 100%; margin-top: 10px; border-collapse: collapse; font-size: 0.84rem; background: #fff; }
    th { text-align: left; font-weight: 600; font-size: 0.72rem; color: var(--muted); padding: 6px 10px; border-bottom: 1px solid #e3ddcf; }
    td { padding: 6px 10px; border-bottom: 1px solid #f0ebe0; }
    .empty { color: var(--muted); }
    .pill { font-size: 0.7rem; padding: 1px 8px; border-radius: 999px; border: 1px solid currentColor; }
    .pill[data-s='Active'] { color: #1f7a45; }
    .pill[data-s='On leave'] { color: #a25b00; }
    .pill[data-s='Onboarding'] { color: var(--ink); }
  `,
})
export class HrisProof {
  protected readonly depts = ['All', ...new Set(SAMPLE.map((e) => e.dept))];
  protected readonly query = signal('');
  protected readonly dept = signal('All');
  protected readonly rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    return SAMPLE.filter((e) => (this.dept() === 'All' || e.dept === this.dept()) && e.name.toLowerCase().includes(q));
  });
  protected readonly stats = computed(() => {
    const r = this.rows();
    return [
      { label: 'shown', value: r.length },
      { label: 'active', value: r.filter((e) => e.status === 'Active').length },
      { label: 'onboarding', value: r.filter((e) => e.status === 'Onboarding').length },
    ];
  });
}
