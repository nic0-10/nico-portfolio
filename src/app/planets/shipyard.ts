import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROJECTS } from '../data/resume';
import { PanelShell } from './panel-shell';

@Component({
  selector: 'app-shipyard',
  imports: [PanelShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-panel-shell planet="shipyard" subtitle="Vessels built, and vessels under construction.">
      <section class="panel-section">
        <h2 class="panel-h">Hangar</h2>
        <div class="grid gap-3">
          @for (p of projects; track $index) {
            <article class="card ship" [class.classified]="p.status === 'classified'">
              <div class="flex items-center justify-between gap-2">
                <h3 class="m-0 font-semibold text-lg">{{ p.name }}</h3>
                <span class="chip status">{{ p.status === 'launched' ? '● Launched' : '◌ Classified' }}</span>
              </div>
              <p class="mt-2 mb-0 text-[var(--dim)]">{{ p.summary }}</p>

              @if (p.highlights.length) {
                <ul class="log-list mt-3 text-sm">
                  @for (h of p.highlights; track h) {
                    <li>{{ h }}</li>
                  }
                </ul>
              }
              @if (p.stack.length) {
                <div class="flex flex-wrap gap-2 mt-3">
                  @for (s of p.stack; track s) {
                    <span class="chip">{{ s }}</span>
                  }
                </div>
              }
              @if (p.url || p.repo) {
                <div class="flex gap-2 mt-4">
                  @if (p.url) {
                    <a class="btn" [href]="p.url" target="_blank" rel="noopener">Launch ↗</a>
                  }
                  @if (p.repo) {
                    <a class="btn btn-ghost" [href]="p.repo" target="_blank" rel="noopener">Source ↗</a>
                  }
                </div>
              }
            </article>
          }
        </div>
      </section>
    </app-panel-shell>
  `,
  styles: `
    .ship { position: relative; overflow: hidden; }
    .ship:not(.classified)::before {
      content: '';
      position: absolute;
      inset: 0 auto 0 0;
      width: 2px;
      background: var(--ok);
      box-shadow: 0 0 12px var(--ok);
    }
    .ship:not(.classified) .status { color: var(--ok); border-color: rgba(87, 242, 135, 0.4); }
    .classified {
      border-style: dashed;
      background: repeating-linear-gradient(135deg, rgba(255, 181, 71, 0.04) 0 10px, transparent 10px 20px);
    }
    .classified .status { color: var(--amber); border-color: rgba(255, 181, 71, 0.4); }
  `,
})
export class Shipyard {
  protected readonly projects = PROJECTS;
}
