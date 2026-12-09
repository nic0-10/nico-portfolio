import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Resume } from './resume/resume';

@Component({
  selector: 'app-root',
  imports: [Resume],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-resume />`,
})
export class App {}
