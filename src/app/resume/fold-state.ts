import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PROOF_TITLES, ProofId } from '../data/resume';

const isProof = (v: string): v is ProofId => v in PROOF_TITLES;

/** Which resume lines are unfolded, kept in sync with the URL (#proof-id) so any fold can be shared. */
@Injectable({ providedIn: 'root' })
export class FoldState {
  private readonly router = inject(Router);
  readonly open = signal<ReadonlySet<ProofId>>(new Set());
  readonly annotated = signal(localStorage.getItem('resume-clean') !== '1');
  /** When each fold was requested — the lazy-loading proof reports the real load time. */
  readonly requestedAt = new Map<ProofId, number>();
  readonly fromLink = signal<ProofId | null>(null);

  constructor() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (isProof(id)) {
      this.requestedAt.set(id, performance.now());
      this.open.set(new Set([id]));
      this.fromLink.set(id);
    }
  }

  isOpen(id: ProofId) {
    return this.open().has(id);
  }

  toggle(id: ProofId) {
    const next = new Set(this.open());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
      this.requestedAt.set(id, performance.now());
    }
    this.open.set(next);
    this.router.navigate([], { fragment: [...next].at(-1), replaceUrl: true });
  }

  setAnnotated(on: boolean) {
    localStorage.setItem('resume-clean', on ? '0' : '1');
    this.annotated.set(on);
  }
}
