import { SRGBColorSpace, WebGLRenderer, type PerspectiveCamera, type Scene } from "three";

// Palco 3D compartilhado.
// Um único WebGLRenderer atende todos os modelos da página: cada um desenha no
// renderer e copia o resultado para o seu próprio canvas 2D. Assim há um só
// contexto WebGL e os shaders são compilados uma vez, em vez de um por card.
// O loop é um só e dorme quando nada está visível ou se mexendo.

export type StageView = {
  scene: Scene;
  camera: PerspectiveCamera;
  /** chamado quando o tamanho do host (px CSS) ou a densidade de pixels muda */
  resize: (width: number, height: number, ratio: number) => void;
  /** avança a animação; devolve false quando não há mais nada mudando */
  frame: (dt: number, time: number) => boolean;
};

export type StageHandle = { kick: () => void; dispose: () => void };

type Entry = {
  view: StageView;
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  visible: boolean;
  awake: boolean;
};

const entries = new Set<Entry>();
let renderer: WebGLRenderer | null = null;
let raf = 0;
let last = 0;
let quality = 1; // cai em máquinas lentas
const MIN_QUALITY = 0.7;
let slow = 0;
let bufW = 0;
let bufH = 0;

/** Rolagem do último quadro, em px: os modelos usam para girar junto. */
export const scroll = { delta: 0, y: 0 };

function getRenderer(): WebGLRenderer | null {
  if (renderer) return renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  } catch {
    return null; // sem WebGL: a página fica só com o fundo
  }
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(1); // o tamanho já é calculado em pixels reais
  return renderer;
}

const pixelRatio = () => Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 2.5 : 2) * quality;

function draw(e: Entry) {
  const r = renderer;
  if (!r || !e.w || !e.h) return;
  const ratio = pixelRatio();
  const w = Math.max(1, Math.round(e.w * ratio));
  const h = Math.max(1, Math.round(e.h * ratio));
  if (w > bufW || h > bufH) {
    bufW = Math.max(bufW, w);
    bufH = Math.max(bufH, h);
    r.setSize(bufW, bufH, false);
  }
  if (e.canvas.width !== w || e.canvas.height !== h) {
    e.canvas.width = w;
    e.canvas.height = h;
  }
  r.setViewport(0, 0, w, h);
  r.setScissor(0, 0, w, h);
  r.setScissorTest(true);
  r.render(e.view.scene, e.view.camera);
  e.ctx.clearRect(0, 0, w, h);
  e.ctx.drawImage(r.domElement, 0, bufH - h, w, h, 0, 0, w, h);
}

function loop(now: number) {
  raf = 0;
  const raw = (now - last) / 1000;
  const dt = Math.min(raw, 0.05);
  last = now;
  const y = window.scrollY;
  scroll.delta = y - scroll.y;
  scroll.y = y;

  // Máquina lenta de verdade (abaixo de ~22 quadros/s): reduz um pouco a resolução.
  // 30 quadros/s não conta: é o teto que o iPhone impõe no modo de pouca energia
  // e em páginas embutidas, e baixar a resolução ali só borra o modelo.
  if (raw < 0.5) {
    slow = raw > 0.045 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 45 && quality > MIN_QUALITY) {
      quality = Math.max(MIN_QUALITY, quality - 0.15);
      slow = 0;
      for (const e of entries) if (e.w && e.h) e.view.resize(e.w, e.h, pixelRatio());
    }
  }

  let again = false;
  for (const e of entries) {
    if (!e.visible || !e.awake || !e.host.classList.contains("is-ready")) continue;
    e.awake = e.view.frame(dt, now / 1000);
    draw(e);
    again ||= e.awake;
  }
  if (again && !document.hidden) raf = requestAnimationFrame(loop);
}

function start() {
  if (raf || document.hidden) return;
  last = performance.now();
  scroll.y = window.scrollY;
  raf = requestAnimationFrame(loop);
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && entries.size) start();
  });
}

export function attach(host: HTMLElement, view: StageView): StageHandle | null {
  if (!getRenderer()) return null;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  host.appendChild(canvas);

  const e: Entry = { view, host, canvas, ctx, w: 0, h: 0, visible: false, awake: true };
  entries.add(e);

  const measure = () => {
    e.w = host.clientWidth;
    e.h = host.clientHeight;
    if (e.w && e.h) view.resize(e.w, e.h, pixelRatio());
  };
  measure();

  // compila os shaders sem travar a página; só então desenha e aparece
  let ready = false;
  getRenderer()?.compileAsync(view.scene, view.camera).then(() => {
    if (!entries.has(e)) return;
    ready = true;
    draw(e);
    host.classList.add("is-ready");
    kick();
  });

  const kick = () => {
    e.awake = true;
    if (e.visible && ready) start();
  };
  const ro = new ResizeObserver(() => { measure(); kick(); });
  ro.observe(host);
  const io = new IntersectionObserver(([entry]) => {
    e.visible = entry.isIntersecting;
    if (e.visible) kick();
  });
  io.observe(host);

  return {
    kick,
    dispose() {
      entries.delete(e);
      ro.disconnect();
      io.disconnect();
      canvas.remove();
      host.classList.remove("is-ready");
    },
  };
}
