import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-router-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">
      Look at your address bar. Every time you open a fold, Angular Router updates the URL fragment — so any line of this
      resume can be shared as a direct link.
    </p>
    <pre class="proof-code">router.url = <span class="s">"{{ url() }}"</span></pre>
    <div class="flex flex-wrap gap-2 mt-3">
      <button type="button" class="proof-btn" (click)="copy()">{{ copied() ? 'Copied ✓' : 'Copy link to this proof' }}</button>
    </div>
    <p class="proof-meta">router.navigate([], &#123; fragment, replaceUrl: true &#125;) · try opening this link in a new tab</p>
  `,
})
export class RouterProof {
  private readonly router = inject(Router);
  protected readonly copied = signal(false);
  protected readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  async copy() {
    const link = `${location.origin}/#router`;
    try {
      await navigator.clipboard.writeText(link);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1800);
    } catch {
      prompt('Copy this link:', link);
    }
  }
}
