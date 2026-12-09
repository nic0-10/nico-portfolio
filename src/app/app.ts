import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavigationStore } from './core/navigation.store';
import { SpaceViewport } from './core/space-viewport';
import { BootSequence } from './hud/boot-sequence';
import { CommandPalette } from './hud/command-palette';
import { HudFrame } from './hud/hud-frame';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SpaceViewport, HudFrame, CommandPalette, BootSequence],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip" href="#main">Skip to content</a>
    <app-space-viewport />
    <app-hud-frame />
    <main id="main" tabindex="-1" [class.lite]="store.liteMode()">
      <router-outlet />
    </main>
    <app-command-palette />
    @if (!store.booted()) {
      <app-boot-sequence (done)="store.finishBoot()" />
    }
  `,
  styles: `
    .skip {
      position: fixed;
      z-index: 200;
      left: 12px;
      top: -60px;
      padding: 8px 12px;
      background: var(--signal);
      color: #02030a;
      font-family: var(--font-mono);
    }
    .skip:focus { top: 12px; }
  `,
})
export class App {
  protected readonly store = inject(NavigationStore);
}
