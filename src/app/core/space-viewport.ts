import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import { PLANETS } from '../data/resume';
import { NavigationStore } from './navigation.store';
import type { SpaceScene } from './space-scene';

/**
 * Hosts the WebGL canvas. The Three.js engine is dynamically imported so the
 * initial bundle stays small; in lite mode only a CSS starfield is rendered.
 */
@Component({
  selector: 'app-space-viewport',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!store.liteMode()) {
      <canvas #canvas aria-label="Interactive 3D star map of the portfolio. Use the destination list for keyboard navigation."></canvas>
      <div #labels class="label-layer"></div>
    } @else {
      <div class="lite-stars" aria-hidden="true">
        <div class="layer l1"></div>
        <div class="layer l2"></div>
        <div class="layer l3"></div>
        <div class="glow"></div>
      </div>
    }
    <div class="vignette" aria-hidden="true"></div>
  `,
  styles: `
    :host { position: fixed; inset: 0; z-index: 0; display: block; }
    canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    .vignette {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(ellipse at center, transparent 55%, rgba(0, 0, 0, 0.65) 100%);
      z-index: 4;
    }
    .lite-stars { position: absolute; inset: 0; overflow: hidden; background: #02030a; }
    .layer { position: absolute; inset: -50%; background-repeat: repeat; }
    .l1 {
      background-image:
        radial-gradient(1px 1px at 20px 30px, #fff, transparent),
        radial-gradient(1px 1px at 120px 80px, #9fd8ff, transparent),
        radial-gradient(1px 1px at 200px 160px, #fff, transparent),
        radial-gradient(1px 1px at 60px 190px, #ffd6a8, transparent);
      background-size: 240px 240px;
      opacity: 0.7;
      animation: drift 240s linear infinite;
    }
    .l2 {
      background-image:
        radial-gradient(1.5px 1.5px at 40px 60px, #fff, transparent),
        radial-gradient(1.5px 1.5px at 300px 220px, #b6a8ff, transparent),
        radial-gradient(1.5px 1.5px at 180px 340px, #fff, transparent);
      background-size: 380px 380px;
      animation: drift 160s linear infinite;
    }
    .l3 {
      background-image: radial-gradient(2px 2px at 100px 120px, #fff, transparent), radial-gradient(2px 2px at 420px 380px, #5ef2ff, transparent);
      background-size: 520px 520px;
      animation: drift 90s linear infinite;
    }
    .glow {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at 15% 20%, rgba(110, 60, 255, 0.22), transparent 45%),
        radial-gradient(circle at 85% 70%, rgba(40, 200, 255, 0.16), transparent 45%),
        radial-gradient(circle at 70% 10%, rgba(255, 61, 90, 0.12), transparent 40%);
    }
    @keyframes drift { to { transform: translate3d(-25%, -12%, 0); } }
  `,
})
export class SpaceViewport {
  protected readonly store = inject(NavigationStore);
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly labels = viewChild<ElementRef<HTMLElement>>('labels');
  private scene: SpaceScene | null = null;
  private mounting = false;
  private introPlayed = false;

  constructor() {
    afterNextRender(() => this.mount());

    // (Re)mount when switching between lite and 3D mode.
    effect(() => {
      const canvas = this.canvas();
      untracked(() => {
        if (canvas && !this.scene) this.mount();
        if (!canvas && this.scene) {
          this.scene.dispose();
          this.scene = null;
          this.store.sceneReady.set(false);
        }
      });
    });

    // Opening shot plays once the boot screen has gone and the engine is ready.
    effect(() => {
      if (!this.store.booted() || !this.store.sceneReady()) return;
      untracked(() => {
        if (this.introPlayed || !this.scene) return;
        this.introPlayed = true;
        this.scene.intro(this.store.current());
      });
    });

    effect(() => {
      const id = this.store.current();
      untracked(() => {
        if (this.introPlayed) this.scene?.flyTo(id);
      });
    });

    effect(() => {
      const id = this.store.hovered();
      untracked(() => this.scene?.highlight(id));
    });

    inject(DestroyRef).onDestroy(() => this.scene?.dispose());
  }

  private async mount() {
    const canvas = this.canvas()?.nativeElement;
    const labels = this.labels()?.nativeElement;
    if (!canvas || !labels || this.scene || this.mounting) return;
    this.mounting = true;
    try {
      const { SpaceScene } = await import('./space-scene');
      if (!this.canvas()) return; // switched to lite while loading
      this.scene = new SpaceScene(canvas, labels, PLANETS, {
        onSelect: (id) => this.store.goto(id),
        onHover: (id) => this.store.hovered.set(id),
      });
      this.introPlayed = false;
      this.store.sceneReady.set(true);
    } catch (err) {
      console.error('3D scene failed, falling back to lite mode', err);
      this.store.liteMode.set(true);
    } finally {
      this.mounting = false;
    }
  }
}
