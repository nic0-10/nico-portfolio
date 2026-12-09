import { ChangeDetectionStrategy, Component, ElementRef, inject, input, output } from '@angular/core';

/**
 * A dog-eared corner. Drag it to peel the sheet back (or just tap / press Enter) to turn the page.
 * It curls its parent `.paper` by setting the --curl custom property the paper's clip-path reads.
 */
@Component({
  selector: 'app-page-corner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'corner-host' },
  template: `
    <span class="corner-label" aria-hidden="true">{{ label() }}</span>
    <button
      type="button"
      class="dogear"
      [attr.aria-label]="label()"
      (pointerdown)="down($event)"
      (pointermove)="move($event)"
      (pointerup)="up($event)"
      (pointercancel)="cancel()"
      (click)="keyboard($event)"
    ></button>
  `,
})
export class PageCorner {
  readonly label = input.required<string>();
  readonly turn = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private start: { x: number; y: number } | null = null;
  private pulled = 0;

  private get paper() {
    return this.host.closest<HTMLElement>('.paper');
  }

  down(e: PointerEvent) {
    this.start = { x: e.clientX, y: e.clientY };
    this.pulled = 0;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    this.paper?.classList.add('curling');
  }

  move(e: PointerEvent) {
    if (!this.start) return;
    // Pulling up and/or left peels the corner further.
    this.pulled = Math.max(0, (this.start.x - e.clientX + this.start.y - e.clientY) / 1.1);
    this.paper?.style.setProperty('--curl', `${Math.min(64 + this.pulled, 360)}px`);
  }

  up(e: PointerEvent) {
    if (!this.start) return;
    const tapped = this.pulled < 8;
    const peeled = this.pulled > 110;
    this.reset();
    e.preventDefault();
    if (tapped || peeled) this.turn.emit();
  }

  cancel() {
    this.reset();
  }

  /** Clicks from the keyboard (Enter / Space) have detail 0; pointer clicks are handled in up(). */
  keyboard(e: MouseEvent) {
    if (e.detail === 0) this.turn.emit();
  }

  private reset() {
    this.start = null;
    this.paper?.classList.remove('curling');
    this.paper?.style.removeProperty('--curl');
  }
}
