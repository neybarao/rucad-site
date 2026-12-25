import { BufferAttribute, BufferGeometry, CustomBlending, Group, OneFactor, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector3 } from "three";
import { MARK_PATHS } from "@/lib/brand-mark";
import { attach } from "./stage";

// Símbolo da Rucad em partículas, com volume: as partículas são sorteadas dentro
// das formas do SVG da marca e ganham profundidade de tubo. Todo o movimento
// (entrada, ondulação, pulso e reação ao cursor) roda no shader.

const VIEW_W = 41;
const VIEW_H = 49;
const TUBE = 2.5; // meia espessura do traço do símbolo

type Sample = { x: number; y: number; depth: number; edge: number };

// Rasteriza o símbolo e sorteia pontos com peso maior perto das bordas
// (distância até a borda por transformada de distância): contorno denso e
// brilhante, miolo mais esparso.
function samplePoints(count: number, only?: number): Sample[] {
  const S = 8; // resolução por unidade do viewBox
  const w = VIEW_W * S, h = VIEW_H * S;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return [];
  g.scale(S, S);
  MARK_PATHS.forEach((d, i) => { if (only === undefined || only === i) g.fill(new Path2D(d)); });
  const data = g.getImageData(0, 0, w, h).data;

  // chamfer 3-4 até o pixel vazio mais próximo
  const dist = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) dist[i] = data[i * 4 + 3] > 128 ? 1e9 : 0;
  const relax = (i: number, j: number, cost: number) => { if (dist[j] + cost < dist[i]) dist[i] = dist[j] + cost; };
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    relax(i, i - 1, 3); relax(i, i - w, 3); relax(i, i - w - 1, 4); relax(i, i - w + 1, 4);
  }
  for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
    const i = y * w + x;
    relax(i, i + 1, 3); relax(i, i + w, 3); relax(i, i + w + 1, 4); relax(i, i + w - 1, 4);
  }

  const idx: number[] = [];
  const cum: number[] = [];
  let total = 0;
  for (let i = 0; i < w * h; i++) {
    if (!dist[i] || dist[i] > 1e8) continue;
    total += 0.1 + Math.exp(-dist[i] / 3 / 2.4);
    idx.push(i);
    cum.push(total);
  }

  const out: Sample[] = [];
  for (let k = 0; k < count; k++) {
    const r = Math.random() * total;
    let lo = 0, hi = cum.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid; }
    const i = idx[lo];
    const d = Math.min(dist[i] / 3 / S, TUBE); // em unidades do viewBox
    out.push({
      x: ((i % w) + Math.random()) / S - VIEW_W / 2,
      y: VIEW_H / 2 - (Math.floor(i / w) + Math.random()) / S,
      depth: Math.sqrt(2 * TUBE * d - d * d) * (Math.random() < 0.5 ? -1 : 1),
      edge: Math.exp((-d * S) / 3),
    });
  }
  return out;
}

const vertexShader = `
attribute vec3 aStart; attribute vec4 aSeed; attribute float aEdge;
uniform float uTime; uniform float uIntro; uniform float uPx; uniform vec3 uPointer; uniform float uPush; uniform float uStill;
varying float vA;
void main(){
  vec3 p = position;
  float t = uTime * uStill;
  p.xy += vec2(cos(t * aSeed.y + aSeed.x), sin(t * aSeed.y * 1.3 + aSeed.x)) * aSeed.z * 0.13;
  p.x += sin(t * 1.9 - position.y * 0.53 + position.x * 0.22) * (0.5 + aEdge) * 0.2;
  p.y += cos(t * 1.6 + position.x * 0.58 + position.y * 0.14) * (0.5 + aEdge) * 0.2;
  float delay = aSeed.x / 6.2831 * 0.35;
  float k = clamp((uIntro - delay) / 0.65, 0.0, 1.0);
  k = 1.0 - pow(1.0 - k, 3.0);
  p = mix(aStart, p, k);
  vec2 away = p.xy - uPointer.xy;
  float d = length(away);
  float f = smoothstep(7.5, 0.0, d) * uPush;
  p.xy += away / max(d, 0.001) * f * 3.6;
  p.z += f * 5.0 * sign(position.z + 0.001);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float wave = 0.5 + 0.5 * sin(t * 2.4 - length(position.xy) * 0.22 + aSeed.x * 0.35);
  float twinkle = max(0.0, sin(t * aSeed.y * 3.1 + aSeed.x * 7.0) - 0.92) * 9.0;
  float front = 0.62 + 0.38 * smoothstep(-3.0, 3.0, (modelMatrix * vec4(p, 1.0)).z);
  vA = min(1.0, ((0.3 + 0.75 * aEdge) * (0.6 + 0.6 * wave) + twinkle) * front * (0.3 + 0.7 * k));
  gl_PointSize = max(1.5, aSeed.w * (0.9 + 0.3 * wave + 0.4 * twinkle) * uPx / -mv.z);
}`;

const fragmentShader = `
varying float vA;
void main(){
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float core = smoothstep(0.6, 0.25, r);
  float halo = pow(max(0.0, 1.0 - r), 2.0) * 0.45;
  float a = (core + halo) * vA;
  gl_FragColor = vec4(mix(vec3(0.66, 0.82, 1.0), vec3(1.0), core) * a, a);
}`;

export function mountSymbol(host: HTMLElement): (() => void) | undefined {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COUNT = window.innerWidth < 700 ? 6500 : 15000;
  // o raio central é a forma mais fina: recebe partículas extras
  const pts = [...samplePoints(COUNT), ...samplePoints(Math.round(COUNT * 0.14), 2)];
  if (!pts.length) return;

  const n = pts.length;
  const position = new Float32Array(n * 3), start = new Float32Array(n * 3), seed = new Float32Array(n * 4), edge = new Float32Array(n);
  pts.forEach((p, i) => {
    position.set([p.x, p.y, p.depth], i * 3);
    const a = Math.random() * Math.PI * 2, r = 26 + Math.random() * 30;
    start.set([Math.cos(a) * r, Math.sin(a) * r, (Math.random() - 0.5) * 40], i * 3);
    const size = (Math.random() < 0.05 ? 1.2 + Math.random() * 0.6 : 0.5 + Math.random() * 0.4) * (0.8 + p.edge * 0.45);
    seed.set([Math.random() * Math.PI * 2, 0.9 + Math.random() * 1.8, 0.5 + Math.random() * 1.8, size * 0.42], i * 4);
    edge[i] = p.edge;
  });
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(position, 3));
  geo.setAttribute("aStart", new BufferAttribute(start, 3));
  geo.setAttribute("aSeed", new BufferAttribute(seed, 4));
  geo.setAttribute("aEdge", new BufferAttribute(edge, 1));

  const uniforms = {
    uTime: { value: 0 },
    uIntro: { value: reduceMotion ? 1 : 0 },
    uPx: { value: 1 },
    uPointer: { value: new Vector3() },
    uPush: { value: 0 },
    uStill: { value: reduceMotion ? 0 : 1 },
  };
  const mat = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader,
    transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor,
  });
  const points = new Points(geo, mat);
  points.frustumCulled = false;
  const pivot = new Group();
  pivot.add(points);
  const scene = new Scene();
  scene.add(pivot);
  const camera = new PerspectiveCamera(26, 1, 1, 400);

  const cursor = { x: 0, y: 0, over: false };
  let half = 1; // meia altura visível, em unidades do símbolo

  const stage = attach(host, {
    scene,
    camera,
    resize(w, h, ratio) {
      camera.aspect = w / h;
      const tan = Math.tan((camera.fov * Math.PI) / 360);
      half = Math.max(VIEW_H * 0.56, (VIEW_W * 0.58) / camera.aspect);
      camera.position.z = half / tan;
      camera.updateProjectionMatrix();
      uniforms.uPx.value = ((h * ratio) / 2 / tan) * (w < 500 ? 1.6 : 1.15); // símbolo pequeno: grão maior, para o contorno continuar luminoso
    },
    frame(dt, time) {
      if (reduceMotion) return false;
      uniforms.uTime.value += dt;
      uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt / 2.2);
      uniforms.uPush.value += ((cursor.over ? 1 : 0) - uniforms.uPush.value) * Math.min(1, dt * 5);
      const k = Math.min(1, dt * 4);
      const p = uniforms.uPointer.value;
      p.x += (cursor.x * half * camera.aspect - p.x) * Math.min(1, dt * 10);
      p.y += (cursor.y * half - p.y) * Math.min(1, dt * 10);
      const goalY = Math.sin(time * 0.45) * 0.34 + (cursor.over ? cursor.x * 0.3 : 0);
      const goalX = Math.sin(time * 0.33) * 0.07 - (cursor.over ? cursor.y * 0.16 : 0);
      pivot.rotation.y += (goalY - pivot.rotation.y) * k;
      pivot.rotation.x += (goalX - pivot.rotation.x) * k;
      return true;
    },
  });
  const free = () => { geo.dispose(); mat.dispose(); };
  if (!stage) { free(); return; }

  const ac = new AbortController();
  const zone = host.closest<HTMLElement>("[data-model-hover]") ?? host;
  zone.addEventListener("pointermove", (e) => {
    const r = host.getBoundingClientRect();
    cursor.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    cursor.y = 1 - ((e.clientY - r.top) / r.height) * 2;
    cursor.over = true;
  }, { signal: ac.signal, passive: true });
  zone.addEventListener("pointerleave", () => { cursor.over = false; }, { signal: ac.signal });

  return () => { ac.abort(); stage.dispose(); free(); };
}
