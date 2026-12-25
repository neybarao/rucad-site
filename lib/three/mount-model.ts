import { DirectionalLight, HemisphereLight, MathUtils, Mesh, PerspectiveCamera, Scene, Vector3 } from "three";
import { attach, scroll } from "./stage";
import { buildServiceModel, type ModelTheme } from "./service-models";

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function addLights(scene: Scene) {
  scene.add(new HemisphereLight(0xffffff, 0xaebdd2, 1.7));
  const sun = new DirectionalLight(0xffffff, 1.9);
  sun.position.set(3, 5, 4);
  const fill = new DirectionalLight(0xdfe9f7, 0.6);
  fill.position.set(-4, 1, -2);
  scene.add(sun, fill);
}

// Um modelo de serviço.
// Entrada: chega desmontado e se monta.
// Repouso: gira devagar, inclina seguindo o cursor e acompanha a rolagem.
// Hover (no touch: na faixa central da tela): para de girar, vai para uma vista
// quase isométrica, abre a vista explodida e pinta o elemento-chave de amarelo.
export function mountModel(host: HTMLElement, slug: string, theme: ModelTheme): (() => void) | undefined {
  const built = buildServiceModel(slug, theme);
  if (!built) return;
  const model = built.pivot;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = window.matchMedia("(hover: none)").matches;

  const scene = new Scene();
  addLights(scene);
  scene.add(model);

  // Enquadramento: o modelo gira em Y, então o volume ocupado é um cilindro.
  // Mede montado e na vista explodida e usa a união, para nada sair do quadro.
  let radius = 0, yMin = Infinity, yMax = -Infinity;
  const v = new Vector3();
  for (const e of [1, 0]) {
    built.setState(0, e);
    model.updateMatrixWorld(true);
    model.traverse((o) => {
      if (!(o as Mesh).isMesh) return;
      const pos = (o as Mesh).geometry.attributes.position;
      for (let i = 0; i < pos.count; i += 3) {
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        radius = Math.max(radius, Math.hypot(v.x, v.z));
        yMin = Math.min(yMin, v.y);
        yMax = Math.max(yMax, v.y);
      }
    });
  }
  const center = new Vector3(0, (yMin + yMax) / 2, 0);
  const samples: Vector3[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    for (const y of [yMin, yMax]) samples.push(new Vector3(Math.cos(a) * radius, y - center.y, Math.sin(a) * radius));
  }

  const camera = new PerspectiveCamera(28, 1, 0.1, 200);
  const baseDir = new Vector3(1.1, 0.62, 1.45).normalize();
  const isoDir = new Vector3(1, 0.816, 1).normalize(); // ~35° de elevação
  const worldUp = new Vector3(0, 1, 0);
  const dir = new Vector3(), right = new Vector3(), up = new Vector3();
  let placed = -1;

  const place = (t: number) => {
    if (t === placed) return;
    placed = t;
    dir.copy(baseDir).lerp(isoDir, t).normalize();
    camera.fov = 28 - 19 * t; // FOV baixo = quase ortográfica
    const tanV = Math.tan(MathUtils.degToRad(camera.fov) / 2) * 0.86;
    const tanH = tanV * camera.aspect;
    right.crossVectors(worldUp, dir).normalize();
    up.crossVectors(dir, right);
    let dist = 0;
    for (const p of samples) {
      const depth = p.dot(dir);
      dist = Math.max(dist, Math.abs(p.dot(right)) / tanH + depth, Math.abs(p.dot(up)) / tanV + depth);
    }
    camera.position.copy(dir).multiplyScalar(dist).add(center);
    camera.lookAt(center);
    camera.near = Math.max(0.05, dist / 50);
    camera.far = dist * 4;
    camera.updateProjectionMatrix();
  };

  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  const QUARTER = Math.PI / 2;
  let hover = false;
  let spin = 0;
  let wind = 0; // impulso da rolagem
  let state = 0;
  let intro = reduceMotion ? 1 : 0;

  const apply = () => {
    const e = easeInOut(state);
    const i = easeOut(intro);
    model.rotation.set(tilt.x, spin + tilt.y - (1 - i) * 1.1, 0);
    built.setState(e, Math.max(e, 1 - i));
    place(e);
  };
  apply();

  const stage = attach(host, {
    scene,
    camera,
    resize(w, h) {
      camera.aspect = w / h;
      placed = -1;
      apply();
    },
    frame(dt) {
      const k = reduceMotion ? 1 : Math.min(1, dt * 4.5);
      const goal = hover ? 1 : 0;
      intro = Math.min(1, intro + dt / 1.3);
      state += (goal - state) * k;
      if (Math.abs(state - goal) < 0.002) state = goal;

      if (hover) {
        const target = Math.round(spin / QUARTER) * QUARTER; // eixos a 45° da câmera
        spin += (target - spin) * k;
        wind = 0;
      } else if (!reduceMotion) {
        wind += (MathUtils.clamp(scroll.delta * 0.05, -1.4, 1.4) - wind) * Math.min(1, dt * 6);
        spin += dt * (0.22 + wind);
      }
      const follow = 1 - state * 0.75;
      const tk = reduceMotion ? 1 : Math.min(1, dt * 5);
      tilt.x += (pointer.x * follow - tilt.x) * tk;
      tilt.y += (pointer.y * follow - tilt.y) * tk;
      apply();
      return !(reduceMotion && state === goal);
    },
  });
  if (!stage) {
    built.dispose();
    return;
  }

  // área que reage ao cursor: o card inteiro na grade, a coluna do modelo no hero
  const zone = host.closest<HTMLElement>("[data-model-hover]");
  const ac = new AbortController();
  let centerIO: IntersectionObserver | undefined;
  if (zone && touch) {
    centerIO = new IntersectionObserver(([e]) => { hover = e.isIntersecting; stage.kick(); }, { rootMargin: "-38% 0px -38% 0px" });
    centerIO.observe(zone);
  } else if (zone) {
    const on = { signal: ac.signal };
    const enter = () => { hover = true; stage.kick(); };
    const leave = () => { hover = false; pointer.x = pointer.y = 0; stage.kick(); };
    zone.addEventListener("pointermove", (e) => {
      const r = zone.getBoundingClientRect();
      pointer.y = ((e.clientX - r.left) / r.width - 0.5) * 0.9;
      pointer.x = ((e.clientY - r.top) / r.height - 0.5) * 0.3;
      stage.kick();
    }, on);
    zone.addEventListener("pointerenter", enter, on);
    zone.addEventListener("pointerleave", leave, on);
    zone.addEventListener("focus", enter, on);
    zone.addEventListener("blur", leave, on);
  }

  return () => {
    ac.abort();
    centerIO?.disconnect();
    stage.dispose();
    built.dispose();
  };
}
