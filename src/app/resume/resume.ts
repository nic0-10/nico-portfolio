import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { EDUCATION, EXPERIENCE, NOTES, PROFILE, PROOF_TITLES, ProofId, SKILLS } from '../data/resume';
import { Fold } from './fold';
import { FoldState } from './fold-state';

@Component({
  selector: 'app-resume',
  imports: [Fold],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './resume.html',
  styleUrl: './resume.scss',
  host: { '[class.clean]': '!state.annotated()' },
})
export class Resume {
  protected readonly state = inject(FoldState);
  protected readonly p = PROFILE;
  protected readonly edu = EDUCATION;
  protected readonly skills = SKILLS;
  protected readonly jobs = EXPERIENCE;
  protected readonly notes = NOTES;
  protected readonly total = Object.keys(PROOF_TITLES).length;
  protected readonly seen = signal<ReadonlySet<ProofId>>(new Set(this.state.open()));
  protected readonly copied = signal(false);
  protected readonly firstName = PROFILE.name.split(' ')[0];

  /** Proof ids opened within one skill group, so their folds render under that group. */
  protected readonly openIn = (ids: (ProofId | undefined)[]) => computed(() => ids.filter((id): id is ProofId => !!id && this.state.isOpen(id)));
  protected readonly groupFolds = SKILLS.map((g) => this.openIn(g.items.map((i) => i.proof)));

  toggle(id: ProofId) {
    this.state.toggle(id);
    this.seen.update((s) => new Set(s).add(id));
  }

  print() {
    window.print();
  }

  async copyEmail() {
    try {
      await navigator.clipboard.writeText(this.p.email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1800);
    } catch {
      location.href = `mailto:${this.p.email}`;
    }
  }
}
