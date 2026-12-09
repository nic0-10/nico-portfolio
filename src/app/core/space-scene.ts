/**
 * Plain Three.js scene — no Angular in here, so it can be lazy-loaded as its own chunk
 * and runs entirely outside change detection.
 */
import * as THREE from 'three';
import gsap from 'gsap';
import type { PlanetDef, PlanetId } from '../data/resume';

export interface SceneCallbacks {
  onSelect(id: PlanetId): void;
  onHover(id: PlanetId | null): void;
}

interface PlanetEntry {
  def: PlanetDef;
  pos: THREE.Vector3;
  body: THREE.Mesh;
  atmo: THREE.ShaderMaterial;
  spin: THREE.Object3D;
  tag: HTMLButtonElement;
}

const UP = new THREE.Vector3(0, 1, 0);
const HOME_POS = new THREE.Vector3(14, 46, 108);
const HOME_TARGET = new THREE.Vector3(-24, -4, 0);
const STYLE_INDEX: Record<PlanetDef['style'], number> = { rocky: 0, gas: 1, forest: 2, metal: 3, ice: 4, star: 5 };

const NOISE = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
`;

const SURFACE_VERT = /* glsl */ `
  varying vec3 vN;
  varying vec3 vWorld;
  varying vec3 vLocal;
  void main() {
    vLocal = position;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const SURFACE_FRAG = /* glsl */ `
  uniform vec3 uA;
  uniform vec3 uB;
  uniform vec3 uAtmo;
  uniform float uStyle;
  uniform float uTime;
  uniform float uSeed;
  uniform vec3 uSun;
  varying vec3 vN;
  varying vec3 vWorld;
  varying vec3 vLocal;
  ${NOISE}
  void main() {
    vec3 q = normalize(vLocal);
    vec3 p = q * 2.0 + uSeed;
    float n;
    if (uStyle < 0.5) {            // rocky
      n = smoothstep(0.32, 0.78, fbm(p * 2.4));
    } else if (uStyle < 1.5) {     // gas bands
      n = 0.5 + 0.5 * sin(q.y * 9.0 + fbm(p * 1.6 + vec3(uTime * 0.04, 0.0, 0.0)) * 5.0);
    } else if (uStyle < 2.5) {     // forest + fog
      n = smoothstep(0.42, 0.6, fbm(p * 2.8));
    } else if (uStyle < 3.5) {     // metal panels
      float lon = atan(q.z, q.x) / 6.2831;
      float seams = max(step(0.93, fract(q.y * 9.0)), step(0.95, fract(lon * 24.0)));
      n = fbm(p * 5.0) * 0.55 + seams * 0.6;
    } else if (uStyle < 4.5) {     // ice
      n = pow(fbm(p * 3.2), 1.4) * 1.7;
    } else {                       // star
      n = fbm(p * 2.5 + vec3(uTime * 0.15, uTime * 0.1, 0.0));
      n = n * n * 1.8;
    }
    vec3 col = mix(uA, uB, clamp(n, 0.0, 1.0));
    vec3 N = normalize(vN);
    vec3 V = normalize(cameraPosition - vWorld);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    if (uStyle > 4.5) {
      col = col * 2.2 + uAtmo * rim * 1.5;
    } else {
      vec3 L = normalize(uSun - vWorld);
      float diff = max(dot(N, L), 0.0);
      col = col * (0.1 + diff * 1.15) + uAtmo * rim * 0.7;
      if (uStyle > 1.5 && uStyle < 2.5) {
        float cloud = smoothstep(0.55, 0.82, fbm(p * 3.2 + vec3(uTime * 0.03)));
        col = mix(col, vec3(0.85, 0.92, 1.0) * (0.12 + diff), cloud * 0.65);
      }
    }
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const ATMO_VERT = /* glsl */ `
  varying vec3 vN;
  varying vec3 vView;
  void main() {
    vN = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const ATMO_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vN;
  varying vec3 vView;
  void main() {
    float d = max(dot(normalize(vN), normalize(vView)), 0.0);
    float a = pow(1.0 - d, 3.0) * smoothstep(0.0, 0.35, d) * uIntensity;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

const STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPR;
  uniform float uBoost;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    vAlpha = 0.6 + 0.4 * sin(uTime * 1.3 + aPhase);
    vColor = aColor;
    gl_PointSize = aSize * uPR * (1.0 + uBoost * 1.8) * (520.0 / -mv.z);
  }
`;

const STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * a * vAlpha);
  }
`;

const RING_VERT = /* glsl */ `
  varying vec2 vP;
  void main() {
    vP = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uInner;
  uniform float uOuter;
  varying vec2 vP;
  ${NOISE}
  void main() {
    float t = (length(vP) - uInner) / (uOuter - uInner);
    float bands = 0.35 + 0.65 * noise(vec3(t * 40.0, 0.0, 0.0));
    float a = bands * smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.8, t) * 0.55;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

export class SpaceScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(55, 1, 0.1, 3000);
  private readonly time = { value: 0 };
  private readonly boost = { value: 0 };
  private readonly planets = new Map<PlanetId, PlanetEntry>();
  private readonly pickables: THREE.Object3D[] = [];
  private readonly starLayers: THREE.Points[] = [];
  private readonly moons: { mesh: THREE.Mesh; radius: number; speed: number; phase: number; tilt: number }[] = [];
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2(9, 9);
  private readonly parallaxTarget = new THREE.Vector2();
  private readonly parallax = new THREE.Vector2();
  // Parked deep in space until intro() flies us in.
  private readonly camPos = new THREE.Vector3(-60, 160, 520);
  private readonly camTarget = new THREE.Vector3(0, 0, 0);
  private readonly tmp = new THREE.Vector3();
  private readonly ro: ResizeObserver;
  private width = 1;
  private height = 1;
  private raf = 0;
  private last = performance.now();
  private hovered: PlanetId | null = null;
  private highlighted: PlanetId | null = null;
  private active: PlanetId | null = null;
  private flight?: gsap.core.Tween;
  private downAt = { x: 0, y: 0 };

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly labelLayer: HTMLElement,
    defs: PlanetDef[],
    private readonly cb: SceneCallbacks,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.scene.background = new THREE.Color('#02030a');

    this.buildStars();
    this.buildNebulae();
    defs.forEach((d) => this.buildPlanet(d));
    this.buildMoons();

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas.parentElement ?? canvas);
    this.resize();

    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerleave', this.onPointerLeave);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointermove', this.onWindowPointer);

    this.tick();
  }

  // ───────────────────────── public API ─────────────────────────

  flyTo(id: PlanetId | null, instant = false) {
    this.active = id;
    this.planets.forEach((p) => p.tag.classList.toggle('is-active', p.def.id === id));

    let destPos: THREE.Vector3;
    let destTarget: THREE.Vector3;
    const entry = id ? this.planets.get(id) : undefined;

    if (!entry) {
      destPos = HOME_POS.clone();
      destTarget = HOME_TARGET.clone();
    } else {
      const { pos, def } = entry;
      const r = def.radius;
      const out = pos.lengthSq() > 0 ? pos.clone().setY(0).normalize() : new THREE.Vector3(0, 0, 1);
      // Swing round towards the sun so we see the lit face.
      const dir = out.applyAxisAngle(UP, def.style === 'star' ? 0.4 : 2.1);
      const dist = def.style === 'star' ? r * 4.4 : r * 4.6;
      destPos = pos.clone().addScaledVector(dir, dist).add(new THREE.Vector3(0, r * 1.2, 0));
      // Aim to the right of the planet so it sits on the left, clear of the content panel.
      const view = pos.clone().sub(destPos).normalize();
      const right = new THREE.Vector3().crossVectors(view, UP).normalize();
      const narrow = this.width < 1100;
      destTarget = pos.clone().addScaledVector(right, narrow ? r * 0.9 : r * 1.7);
    }

    this.flight?.kill();
    if (instant) {
      this.camPos.copy(destPos);
      this.camTarget.copy(destTarget);
      return;
    }

    const fromPos = this.camPos.clone();
    const fromTarget = this.camTarget.clone();
    const span = fromPos.distanceTo(destPos);
    const mid = fromPos.clone().lerp(destPos, 0.5).add(new THREE.Vector3(0, Math.min(span * 0.22, 30), 0));
    const state = { t: 0 };
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();

    this.flight = gsap.to(state, {
      t: 1,
      duration: THREE.MathUtils.clamp(1.2 + span / 90, 1.4, 2.6),
      ease: 'power3.inOut',
      onUpdate: () => {
        const t = state.t;
        // quadratic bezier for a curved, "banking" flight path
        a.copy(fromPos).lerp(mid, t);
        b.copy(mid).lerp(destPos, t);
        this.camPos.copy(a.lerp(b, t));
        this.camTarget.copy(fromTarget).lerp(destTarget, t);
        const pulse = Math.sin(Math.PI * t);
        this.boost.value = pulse;
        this.camera.fov = 55 + pulse * 16;
        this.camera.updateProjectionMatrix();
      },
    });
  }

  /** Opening shot: start deep in space and fly into position. */
  intro(id: PlanetId | null) {
    this.camPos.set(-60, 160, 520);
    this.camTarget.set(0, 0, 0);
    this.flyTo(id);
  }

  highlight(id: PlanetId | null) {
    this.highlighted = id;
    this.planets.forEach((p) => p.tag.classList.toggle('is-hovered', p.def.id === id));
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.flight?.kill();
    this.ro.disconnect();
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointermove', this.onWindowPointer);
    this.planets.forEach((p) => p.tag.remove());
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
        (x as THREE.SpriteMaterial).map?.dispose();
        x.dispose();
      });
    });
    this.renderer.dispose();
  }

  // ───────────────────────── builders ─────────────────────────

  private buildStars() {
    const layers = [
      { count: 2600, min: 380, max: 900, size: [0.8, 1.8] },
      { count: 1100, min: 260, max: 600, size: [1.2, 2.6] },
      { count: 260, min: 180, max: 420, size: [2.2, 4.2] },
    ];
    const palette = [new THREE.Color('#ffffff'), new THREE.Color('#9fd8ff'), new THREE.Color('#ffd6a8'), new THREE.Color('#b6a8ff')];

    for (const layer of layers) {
      const pos = new Float32Array(layer.count * 3);
      const size = new Float32Array(layer.count);
      const phase = new Float32Array(layer.count);
      const color = new Float32Array(layer.count * 3);
      for (let i = 0; i < layer.count; i++) {
        const v = new THREE.Vector3().randomDirection().multiplyScalar(THREE.MathUtils.randFloat(layer.min, layer.max));
        v.y *= 0.6;
        pos.set([v.x, v.y, v.z], i * 3);
        size[i] = THREE.MathUtils.randFloat(layer.size[0], layer.size[1]);
        phase[i] = Math.random() * Math.PI * 2;
        const c = palette[Math.random() < 0.7 ? 0 : 1 + Math.floor(Math.random() * 3)];
        color.set([c.r, c.g, c.b], i * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
      geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
      const mat = new THREE.ShaderMaterial({
        vertexShader: STAR_VERT,
        fragmentShader: STAR_FRAG,
        uniforms: { uTime: this.time, uBoost: this.boost, uPR: { value: this.renderer.getPixelRatio() } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const points = new THREE.Points(geo, mat);
      this.starLayers.push(points);
      this.scene.add(points);
    }
  }

  private glowTexture(inner: string, outer = 'rgba(0,0,0,0)') {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, inner);
    grad.addColorStop(1, outer);
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildNebulae() {
    const clouds = [
      { color: 'rgba(110,60,255,0.55)', pos: [-260, 60, -380], scale: 520 },
      { color: 'rgba(40,200,255,0.4)', pos: [320, -40, -300], scale: 440 },
      { color: 'rgba(255,60,120,0.3)', pos: [60, 140, -520], scale: 600 },
      { color: 'rgba(40,120,255,0.35)', pos: [-120, -120, 380], scale: 480 },
    ];
    for (const c of clouds) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTexture(c.color),
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 0.55,
        }),
      );
      sprite.position.set(c.pos[0], c.pos[1], c.pos[2]);
      sprite.scale.setScalar(c.scale);
      this.scene.add(sprite);
    }
  }

  private surfaceMaterial(a: string, b: string, atmo: string, style: number, seed: number) {
    return new THREE.ShaderMaterial({
      vertexShader: SURFACE_VERT,
      fragmentShader: SURFACE_FRAG,
      uniforms: {
        uA: { value: new THREE.Color(a) },
        uB: { value: new THREE.Color(b) },
        uAtmo: { value: new THREE.Color(atmo) },
        uStyle: { value: style },
        uSeed: { value: seed },
        uSun: { value: new THREE.Vector3(0, 0, 0) },
        uTime: this.time,
      },
    });
  }

  private buildPlanet(def: PlanetDef) {
    const pos = new THREE.Vector3(Math.cos(def.angle) * def.distance, def.height, Math.sin(def.angle) * def.distance);
    const group = new THREE.Group();
    group.position.copy(pos);
    this.scene.add(group);

    const spin = new THREE.Object3D();
    spin.rotation.z = def.style === 'star' ? 0 : THREE.MathUtils.degToRad(12 + Math.random() * 18);
    group.add(spin);

    const body = new THREE.Mesh(
      new THREE.SphereGeometry(def.radius, 96, 96),
      this.surfaceMaterial(def.colors[0], def.colors[1], def.atmosphere, STYLE_INDEX[def.style], Math.random() * 10),
    );
    body.userData['id'] = def.id;
    spin.add(body);
    this.pickables.push(body);

    const atmo = new THREE.ShaderMaterial({
      vertexShader: ATMO_VERT,
      fragmentShader: ATMO_FRAG,
      uniforms: { uColor: { value: new THREE.Color(def.atmosphere) }, uIntensity: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const atmoMesh = new THREE.Mesh(new THREE.SphereGeometry(def.radius * 1.22, 64, 64), atmo);
    group.add(atmoMesh);

    if (def.style === 'star') {
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTexture('rgba(255,90,90,0.9)'),
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      glow.scale.setScalar(def.radius * 9);
      group.add(glow);
    } else {
      // orbit line
      const pts = Array.from({ length: 200 }, (_, i) => {
        const a = (i / 200) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * def.distance, 0, Math.sin(a) * def.distance);
      });
      const orbit = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: '#5ef2ff', transparent: true, opacity: 0.09 }),
      );
      this.scene.add(orbit);
    }

    if (def.ring) {
      const inner = def.radius * 1.5;
      const outer = def.radius * 2.4;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(inner, outer, 160, 1),
        new THREE.ShaderMaterial({
          vertexShader: RING_VERT,
          fragmentShader: RING_FRAG,
          uniforms: { uColor: { value: new THREE.Color(def.atmosphere) }, uInner: { value: inner }, uOuter: { value: outer } },
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        }),
      );
      ring.rotation.x = -Math.PI / 2 + 0.35;
      ring.rotation.y = 0.2;
      group.add(ring);
    }

    const tag = document.createElement('button');
    tag.type = 'button';
    tag.className = 'planet-tag';
    tag.innerHTML = `<span class="tag-code">${def.code} · ${def.section}</span><span class="tag-name">${def.name}</span>`;
    tag.setAttribute('aria-label', `Fly to ${def.name} — ${def.section}`);
    tag.addEventListener('click', () => this.cb.onSelect(def.id));
    tag.addEventListener('mouseenter', () => this.cb.onHover(def.id));
    tag.addEventListener('mouseleave', () => this.cb.onHover(null));
    this.labelLayer.appendChild(tag);

    this.planets.set(def.id, { def, pos, body, atmo, spin, tag });
  }

  private buildMoons() {
    const core = this.planets.get('core');
    if (!core) return;
    const colors = ['#ff6b81', '#ffb547', '#5ef2ff', '#c792ea', '#57f287', '#ff8a3d', '#9fd8ff'];
    colors.forEach((c, i) => {
      const r = 0.45 + (i % 3) * 0.18;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(r, 32, 32),
        this.surfaceMaterial('#1a1f2e', c, c, STYLE_INDEX.rocky, i * 3.1),
      );
      this.scene.add(mesh);
      this.moons.push({ mesh, radius: 9 + i * 1.3, speed: 0.35 - i * 0.03, phase: (i / colors.length) * Math.PI * 2, tilt: (i - 3) * 0.08 });
    });
  }

  // ───────────────────────── loop ─────────────────────────

  private readonly tick = () => {
    this.raf = requestAnimationFrame(this.tick);
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;
    this.time.value += dt;
    const t = this.time.value;

    this.starLayers.forEach((s, i) => (s.rotation.y += dt * (0.003 + i * 0.0025) * (1 + this.boost.value * 30)));

    this.planets.forEach((p) => {
      p.spin.rotation.y += dt * (p.def.style === 'star' ? 0.05 : 0.12);
      const target = p.def.id === this.hovered || p.def.id === this.highlighted ? 2 : 1;
      p.atmo.uniforms['uIntensity'].value += (target - p.atmo.uniforms['uIntensity'].value) * Math.min(dt * 6, 1);
    });

    for (const m of this.moons) {
      const a = t * m.speed + m.phase;
      m.mesh.position.set(Math.cos(a) * m.radius, Math.sin(a) * m.radius * m.tilt, Math.sin(a) * m.radius);
      m.mesh.rotation.y += dt * 0.5;
    }

    // camera + gentle mouse parallax
    this.parallax.lerp(this.parallaxTarget, 1 - Math.exp(-dt * 2.5));
    const view = this.tmp.copy(this.camTarget).sub(this.camPos).normalize();
    const right = new THREE.Vector3().crossVectors(view, UP).normalize();
    const amp = this.active ? 0.6 : 3;
    this.camera.position
      .copy(this.camPos)
      .addScaledVector(right, this.parallax.x * amp)
      .addScaledVector(UP, this.parallax.y * amp * 0.6);
    this.camera.lookAt(this.camTarget);

    this.pick();
    this.renderer.render(this.scene, this.camera);
    this.updateTags();
  };

  private pick() {
    if (this.pointer.x > 1) return;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.pickables, false)[0];
    const id = (hit?.object.userData['id'] as PlanetId | undefined) ?? null;
    if (id !== this.hovered) {
      this.hovered = id;
      this.canvas.style.cursor = id ? 'pointer' : 'default';
      this.cb.onHover(id);
    }
  }

  private updateTags() {
    const v = this.tmp;
    this.planets.forEach((p) => {
      v.copy(p.pos).add(new THREE.Vector3(0, p.def.radius * 1.15, 0)).project(this.camera);
      const visible = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      p.tag.classList.toggle('is-hidden', !visible);
      if (!visible) return;
      const x = Math.min((v.x * 0.5 + 0.5) * this.width + 14, this.width - p.tag.offsetWidth - 20);
      const y = (-v.y * 0.5 + 0.5) * this.height - 18;
      p.tag.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
  }

  private resize() {
    const el = this.canvas.parentElement ?? this.canvas;
    this.width = el.clientWidth || window.innerWidth;
    this.height = el.clientHeight || window.innerHeight;
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  // ───────────────────────── input ─────────────────────────

  private readonly onPointerMove = (e: PointerEvent) => {
    this.pointer.set((e.clientX / this.width) * 2 - 1, -(e.clientY / this.height) * 2 + 1);
  };

  private readonly onPointerLeave = () => {
    this.pointer.set(9, 9);
    if (this.hovered) {
      this.hovered = null;
      this.cb.onHover(null);
    }
  };

  private readonly onWindowPointer = (e: PointerEvent) => {
    this.parallaxTarget.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  };

  private readonly onPointerDown = (e: PointerEvent) => {
    this.downAt = { x: e.clientX, y: e.clientY };
  };

  private readonly onPointerUp = (e: PointerEvent) => {
    const moved = Math.hypot(e.clientX - this.downAt.x, e.clientY - this.downAt.y);
    if (moved < 6 && this.hovered) this.cb.onSelect(this.hovered);
  };
}
