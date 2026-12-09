import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Mission } from '../data/resume';

/** Role header + bullets + tags, shared by the experience planets. */
@Component({
  selector: 'app-mission-log',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="panel-section">
      <h2 class="panel-h">Mission brief</h2>
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div class="font-semibold text-lg">{{ mission().role }}</div>
          <div class="text-[var(--signal)]">{{ mission().company }}</div>
        </div>
        <span class="chip">{{ mission().period }}</span>
      </div>
      <p class="mt-3 mb-0 text-[var(--dim)]">{{ mission().summary }}</p>
    </section>

    <section class="panel-section">
      <h2 class="panel-h">Flight log</h2>
      <ul class="log-list">
        @for (b of mission().bullets; track $index) {
          <li>{{ b }}</li>
        }
      </ul>
      <div class="flex flex-wrap gap-2 mt-4">
        @for (t of mission().tags; track t) {
          <span class="chip">{{ t }}</span>
        }
      </div>
    </section>
  `,
})
export class MissionLog {
  readonly mission = input.required<Mission>();
}
