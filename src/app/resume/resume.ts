import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { EDUCATION, EXPERIENCE, NOTES, PROFILE, PROJECTS, PROOF_TITLES, ProofId, SKILLS } from '../data/resume';
import { Fold } from './fold';
import { FoldState } from './fold-state';
import { PageCorner } from './page-corner';
import { Reveal } from './reveal';
import { Tailor } from './tailor';

@Component({
  selector: 'app-resume',
  imports: [Fold, Reveal, PageCorner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './resume.html',
  styleUrl: './resume.scss',
  host: { '[class.clean]': '!state.annotated()', '[class.tailored]': 'tailor.active()' },
})
export class Resume {
  protected readonly state = inject(FoldState);
  protected readonly tailor = inject(Tailor);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly p = PROFILE;
  protected readonly edu = EDUCATION;
  protected readonly skills = SKILLS;
  protected readonly jobs = EXPERIENCE;
  protected readonly projects = PROJECTS;
  protected readonly notes = NOTES;
  /** Printed versions of the links, since "LinkedIn" alone means nothing on paper. */
  protected readonly siteUrl = 'https://nico-portfolio-iota.vercel.app';
  protected readonly linkedinLabel = PROFILE.links.linkedin.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
  protected readonly total = Object.keys(PROOF_TITLES).length;
  protected readonly seen = signal<ReadonlySet<ProofId>>(new Set(this.state.open()));
  protected readonly copied = signal(false);
  protected readonly complete = computed(() => this.seen().size === this.total);
  protected readonly firstName = PROFILE.name.split(' ')[0];

  /** Which sheet is on top. `turned` stays false until the first turn so nothing animates on load. */
  protected readonly page = signal<1 | 2>(location.hash === '#projects' ? 2 : 1);
  protected readonly turned = signal(false);

  /** Proof ids opened within one skill group, so their folds render under that group. */
  protected readonly openIn = (ids: (ProofId | undefined)[]) => computed(() => ids.filter((id): id is ProofId => !!id && this.state.isOpen(id)));
  protected readonly groupFolds = SKILLS.map((g) => this.openIn(g.items.map((i) => i.proof)));

  toggle(id: ProofId) {
    const opening = !this.state.isOpen(id);
    this.state.toggle(id);
    this.seen.update((s) => new Set(s).add(id));
    // A tiny tap of feedback on phones that support it (Android); ignored elsewhere.
    const touch = matchMedia('(pointer: coarse)').matches && navigator.userActivation?.isActive;
    if (opening && touch) navigator.vibrate?.(this.complete() ? [12, 60, 24] : 8);
  }

  turnTo(page: 1 | 2) {
    if (this.page() === page) return;
    this.turned.set(true);
    this.page.set(page);
    const sheets = this.host.querySelector<HTMLElement>('.sheets');
    if (sheets && sheets.getBoundingClientRect().top < 0) {
      sheets.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => this.host.querySelector<HTMLElement>(`#page-${page}-title`)?.focus({ preventScroll: true }), 700);
  }

  /** From a project card on page 2: flip back and unfold that project's proof on page 1. */
  showProof(id: ProofId) {
    this.turnTo(1);
    setTimeout(() => {
      if (!this.state.isOpen(id)) this.toggle(id);
      // Wait for the turn and the lazy-loaded proof to settle, then bring it into view.
      setTimeout(() => document.getElementById(`fold-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 450);
    }, 750);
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
