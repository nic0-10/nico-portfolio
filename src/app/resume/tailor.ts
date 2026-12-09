import { Injectable, computed, signal } from '@angular/core';
import { DEFAULT_FOCUS, NOTES, PROOF_TITLES, ProofId } from '../data/resume';

const clean = (s: string) => s.replace(/[<>]/g, '').trim().slice(0, 40);

/**
 * Reads ?for=Company&focus=id,id from the link, so each job application can get its own copy:
 * the header note greets the company and the chosen lines come pre-highlighted.
 */
@Injectable({ providedIn: 'root' })
export class Tailor {
  readonly company = signal<string | null>(null);
  readonly focus = signal<ReadonlySet<ProofId>>(new Set());
  readonly active = computed(() => !!this.company());
  readonly greeting = computed(() => {
    const c = this.company();
    return c ? NOTES.tailored.replace('{company}', c) : null;
  });

  constructor() {
    const q = new URLSearchParams(location.search);
    const company = clean(q.get('for') ?? '');
    if (!company) return;
    this.company.set(company);
    const ids = (q.get('focus') ?? '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter((s): s is ProofId => s in PROOF_TITLES);
    this.focus.set(new Set(ids.length ? ids : DEFAULT_FOCUS));
    document.title = `Nico Remiendo — for ${company}`;
  }

  has(id: ProofId) {
    return this.focus().has(id);
  }
}
