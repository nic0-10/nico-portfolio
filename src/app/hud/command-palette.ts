import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { NavigationStore } from '../core/navigation.store';
import { PLANETS, PROFILE } from '../data/resume';

interface Command {
  id: string;
  label: string;
  hint: string;
  keywords: string;
  run: () => string | void;
}

@Component({
  selector: 'app-command-palette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onGlobalKey($event)',
  },
  template: `
    @if (store.paletteOpen()) {
      <div class="scrim" (click)="close()"></div>
      <div class="palette hud-glass corner-frame" role="dialog" aria-modal="true" aria-label="Command palette">
        <div class="prompt">
          <span class="caret">❯</span>
          <input
            #input
            [value]="query()"
            (input)="onInput($any($event.target).value)"
            (keydown)="onKey($event)"
            placeholder="Type a command — try 'help'"
            aria-label="Command"
            autocomplete="off"
            spellcheck="false"
          />
          <kbd>Esc</kbd>
        </div>

        @if (log().length) {
          <div class="log" aria-live="polite">
            @for (l of log(); track $index) {
              <div [class.echo]="l.startsWith('❯')">{{ l }}</div>
            }
          </div>
        }

        <ul class="list" role="listbox">
          @for (c of results(); track c.id; let i = $index) {
            <li
              role="option"
              [attr.aria-selected]="i === cursor()"
              [class.sel]="i === cursor()"
              (mouseenter)="cursor.set(i)"
              (click)="exec(c)"
            >
              <span>{{ c.label }}</span>
              <span class="hint">{{ c.hint }}</span>
            </li>
          } @empty {
            <li class="empty">Press Enter to run “{{ query() }}”</li>
          }
        </ul>
      </div>
    }
  `,
  styles: `
    .scrim { position: fixed; inset: 0; z-index: 60; background: rgba(2, 3, 10, 0.55); backdrop-filter: blur(3px); animation: fade 0.2s both; }
    .palette {
      position: fixed;
      z-index: 61;
      top: 16vh;
      left: 50%;
      width: min(620px, calc(100vw - 24px));
      transform: translateX(-50%);
      font-family: var(--font-mono);
      animation: pop 0.25s cubic-bezier(0.2, 0.9, 0.2, 1) both;
      background: rgba(6, 10, 20, 0.92);
    }
    .prompt { display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-bottom: 1px solid var(--line); }
    .caret { color: var(--signal); }
    input { flex: 1; background: transparent; border: 0; outline: none; color: var(--ink); font: inherit; font-size: 0.95rem; }
    kbd { font-size: 0.62rem; padding: 2px 6px; border: 1px solid var(--line); color: var(--dim); }
    .log { padding: 10px 16px; font-size: 0.78rem; color: var(--ok); border-bottom: 1px solid var(--line); max-height: 140px; overflow-y: auto; white-space: pre-wrap; }
    .log .echo { color: var(--dim); }
    .list { list-style: none; margin: 0; padding: 6px; max-height: 46vh; overflow-y: auto; }
    li { display: flex; justify-content: space-between; gap: 12px; padding: 9px 12px; cursor: pointer; font-size: 0.82rem; color: var(--ink); border-left: 2px solid transparent; }
    li.sel { background: rgba(94, 242, 255, 0.1); border-left-color: var(--signal); }
    .hint { color: var(--dim); font-size: 0.7rem; }
    .empty { color: var(--dim); cursor: default; }
    @keyframes pop { from { opacity: 0; transform: translate(-50%, -10px) scale(0.98); } }
    @keyframes fade { from { opacity: 0; } }
  `,
})
export class CommandPalette {
  protected readonly store = inject(NavigationStore);
  private readonly input = viewChild<ElementRef<HTMLInputElement>>('input');
  protected readonly query = signal('');
  protected readonly cursor = signal(0);
  protected readonly log = signal<string[]>([]);

  private readonly commands: Command[] = [
    ...PLANETS.map((p) => ({
      id: 'goto-' + p.id,
      label: `goto ${p.id}`,
      hint: `${p.name} · ${p.section}`,
      keywords: `${p.id} ${p.name} ${p.section}`.toLowerCase(),
      run: () => {
        this.store.goto(p.id);
        this.close();
      },
    })),
    {
      id: 'home',
      label: 'home',
      hint: 'Return to the bridge',
      keywords: 'home bridge back start',
      run: () => {
        this.store.goto(null);
        this.close();
      },
    },
    {
      id: 'warp',
      label: 'warp',
      hint: 'Jump to a random planet',
      keywords: 'warp random jump',
      run: () => {
        this.store.warp();
        this.close();
      },
    },
    {
      id: 'resume',
      label: 'download resume',
      hint: 'Save the PDF',
      keywords: 'resume cv pdf download',
      run: () => {
        const a = document.createElement('a');
        a.href = PROFILE.resumeUrl;
        a.download = '';
        a.click();
        return 'Downloading resume…';
      },
    },
    {
      id: 'email',
      label: 'copy email',
      hint: PROFILE.email,
      keywords: 'email contact mail copy',
      run: () => {
        navigator.clipboard?.writeText(PROFILE.email);
        return `Copied ${PROFILE.email} to clipboard.`;
      },
    },
    {
      id: 'mode',
      label: 'toggle mode',
      hint: '3D ↔ lite',
      keywords: 'mode lite 3d performance motion toggle',
      run: () => {
        this.store.setLite(!this.store.liteMode());
        return `Switched to ${this.store.liteMode() ? 'lite' : '3D'} mode.`;
      },
    },
    {
      id: 'help',
      label: 'help',
      hint: 'What can I type?',
      keywords: 'help commands ?',
      run: () =>
        'goto <planet> · home · warp · download resume · copy email · toggle mode · whoami · clear\n…and a few secrets for the curious.',
    },
  ];

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.commands;
    const terms = q.split(/\s+/);
    return this.commands.filter((c) => terms.every((t) => c.keywords.includes(t) || c.label.includes(t)));
  });

  constructor() {
    // viewChild() resolves once the @if block has rendered the input.
    effect(() => this.input()?.nativeElement.focus());
  }

  protected onGlobalKey(e: KeyboardEvent) {
    const target = e.target as HTMLElement;
    const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.store.paletteOpen.update((v) => !v);
    } else if (e.key === '/' && !typing && !this.store.paletteOpen()) {
      e.preventDefault();
      this.store.paletteOpen.set(true);
    } else if (e.key === 'Escape') {
      if (this.store.paletteOpen()) this.close();
      else if (this.store.current() && !typing) this.store.goto(null);
    } else if (!typing && !this.store.paletteOpen() && this.store.current()) {
      if (e.key === 'ArrowRight') this.store.step(1);
      if (e.key === 'ArrowLeft') this.store.step(-1);
    }
  }

  protected onInput(v: string) {
    this.query.set(v);
    this.cursor.set(0);
  }

  protected onKey(e: KeyboardEvent) {
    const n = this.results().length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.cursor.update((i) => (n ? (i + 1) % n : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.cursor.update((i) => (n ? (i - 1 + n) % n : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const raw = this.query().trim().toLowerCase();
      const secret = this.secret(raw);
      if (secret !== null) {
        this.print(raw, secret);
        return;
      }
      const c = this.results()[this.cursor()];
      if (c) this.exec(c);
      else if (raw) this.print(raw, `command not found: ${raw} — try 'help'`);
    }
  }

  protected exec(c: Command) {
    const out = c.run();
    if (out) this.print(c.label, out);
  }

  private secret(raw: string): string | null {
    switch (raw) {
      case 'sudo hire nico':
      case 'sudo hire nico remiendo':
        setTimeout(() => {
          this.store.goto('comms');
          this.close();
        }, 1400);
        return '[sudo] permission granted ✓\nExcellent decision. Opening comms array…';
      case 'ng serve --love':
        return '✔ Compiled successfully.\n➜  Local: http://localhost:∞  — served with ❤ from Baguio';
      case 'whoami':
        return `${PROFILE.name} — ${PROFILE.role}. Based in ${PROFILE.location}.`;
      case 'ls':
        return PLANETS.map((p) => p.id).join('   ');
      case 'rm -rf /':
        return 'Nice try. Hull integrity: 100%.';
      case 'clear':
        this.log.set([]);
        this.resetInput();
        return '';
      default:
        return null;
    }
  }

  private print(cmd: string, out: string) {
    if (!out) return;
    this.log.update((l) => [...l.slice(-8), `❯ ${cmd}`, out]);
    this.resetInput();
  }

  private resetInput() {
    this.query.set('');
    this.cursor.set(0);
    // The [value] binding may not have rendered the typed text yet, so clear the DOM directly.
    const el = this.input()?.nativeElement;
    if (el) el.value = '';
  }

  close() {
    this.store.paletteOpen.set(false);
    this.query.set('');
    this.cursor.set(0);
  }
}
