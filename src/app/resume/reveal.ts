import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/** Adds `.seen` the first time the element scrolls into view — used to "write" margin notes as you reach them. */
@Directive({ selector: '[appReveal]' })
export class Reveal {
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let io: IntersectionObserver | undefined;
    afterNextRender(() => {
      if (!('IntersectionObserver' in window)) {
        el.classList.add('seen');
        return;
      }
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            el.classList.add('seen');
            io?.disconnect();
          }
        },
        { rootMargin: '0px 0px -12% 0px' },
      );
      io.observe(el);
    });
    inject(DestroyRef).onDestroy(() => io?.disconnect());
  }
}
