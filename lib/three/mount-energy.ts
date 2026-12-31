import { MathUtils, PerspectiveCamera, Scene, Vector3 } from "three";
import { attach } from "./stage";
import { addLights } from "./mount-model";
import { buildEnergyDiorama } from "./service-models";

// Caminho da energia: usina, rede, subestação, indústria e eletroposto ligados por um cabo.
// mode "scroll": a energia avança conforme a seção rola (home).
// mode "loop": percorre o caminho sozinha (hero de /servicos).
// Em telas largas a cena inteira cabe no quadro; nas estreitas a câmera
// acompanha a energia. onStation avisa qual etapa está acesa.
export function mountEnergy(host: HTMLElement, mode: "scroll" | "loop", onStation?: (index: number) => void): (() => void) | undefined {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const diorama = buildEnergyDiorama();
  const scene = new Scene();
  addLights(scene);
  scene.add(diorama.root);

  const camera = new PerspectiveCamera(16, 1, 1, 200);
  const dir = new Vector3(0.3, 0.4, 1).normalize();
  const target = new Vector3();
  const midX = (diorama.minX + diorama.maxX) / 2;
  let dist = 40;
  let follow = 0; // 0 = cena inteira parada, 1 = câmera acompanha

  let reach = reduceMotion ? 1 : 0;
  let goal = reach;
  let clock = 0;
  let station = -1;
  const pointer = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };

  // cantos da cena, para enquadrar tudo em telas largas
  const corners: Vector3[] = [];
  for (const x of [diorama.minX, diorama.maxX]) for (const y of [0, 2.4]) for (const z of [-1.25, 1.25]) corners.push(new Vector3(x, y, z));
  const probe = new Vector3();
  let centerX = midX;
  let centerY = 0.95;

  const place = () => {
    const travel = MathUtils.lerp(diorama.minX + 1.6, diorama.maxX - 1.6, reach);
    target.set(MathUtils.lerp(centerX, travel, follow), MathUtils.lerp(centerY, 0.95, follow), 0);
    camera.position.copy(dir);
    camera.position.x += lean.x;
    camera.position.y += lean.y;
    camera.position.normalize().multiplyScalar(dist).add(target);
    camera.lookAt(target);
  };

  // aproxima até a cena ocupar o quadro, recentrando a cada passo
  const fit = () => {
    centerX = midX;
    centerY = 0.95;
    const lx = lean.x, ly = lean.y;
    lean.x = lean.y = 0;
    for (let i = 0; i < 14; i++) {
      place();
      camera.updateMatrixWorld();
      let l = 9, r = -9, t = -9, m = 9;
      for (const c of corners) {
        probe.copy(c).project(camera);
        l = Math.min(l, probe.x); r = Math.max(r, probe.x);
        m = Math.min(m, probe.y); t = Math.max(t, probe.y);
      }
      const halfH = dist * Math.tan(MathUtils.degToRad(camera.fov) / 2);
      centerX += ((l + r) / 2) * halfH * camera.aspect;
      centerY += ((t + m) / 2) * halfH;
      dist *= Math.max((r - l) / 2 / 0.93, (t - m) / 2 / 0.92);
    }
    lean.x = lx;
    lean.y = ly;
  };

  const report = () => {
    const at = diorama.stations.map((s) => (s.x - diorama.stations[0].x) / (diorama.stations[diorama.stations.length - 1].x - diorama.stations[0].x));
    let i = -1;
    at.forEach((t, n) => { if (reach >= t - 0.05 && (n > 0 || reach > 0.02)) i = n; });
    if (i !== station) onStation?.((station = i));
  };

  const readScroll = () => {
    const r = host.getBoundingClientRect();
    const vh = window.innerHeight;
    // começa com a cena entrando e termina quando ela está um pouco acima do centro
    goal = MathUtils.clamp((vh * 0.92 - r.top) / (vh * 0.62 + r.height * 0.3), 0, 1);
  };

  const stage = attach(host, {
    scene,
    camera,
    resize(w, h) {
      camera.aspect = w / h;
      camera.near = 1;
      camera.far = 400;
      camera.updateProjectionMatrix();
      follow = camera.aspect > 2 ? 0 : 1;
      const tan = Math.tan(MathUtils.degToRad(camera.fov) / 2);
      dist = follow ? Math.max(6.4 / (2 * tan * camera.aspect), 3.9 / (2 * tan)) : 40;
      if (!follow) fit();
      camera.near = dist / 5;
      camera.far = dist * 3;
      camera.updateProjectionMatrix();
      place();
      diorama.setFlow(reach, clock);
    },
    frame(dt) {
      if (reduceMotion) {
        report();
        return false;
      }
      clock += dt;
      if (mode === "scroll") {
        readScroll();
        reach += (goal - reach) * Math.min(1, dt * 3.2);
      } else {
        // ida suave, pausa no fim e volta ao começo
        const t = (clock % 16) / 16;
        const g = t < 0.72 ? MathUtils.smootherstep(t / 0.72, 0, 1) : t < 0.86 ? 1 : 1 - MathUtils.smootherstep((t - 0.86) / 0.14, 0, 1);
        reach += (g - reach) * Math.min(1, dt * 5);
      }
      const k = Math.min(1, dt * 3);
      lean.x += (pointer.x * 0.16 - lean.x) * k;
      lean.y += (pointer.y * -0.08 - lean.y) * k;
      place();
      diorama.setFlow(reach, clock);
      report();
      return true;
    },
  });
  if (!stage) {
    diorama.dispose();
    return;
  }

  const ac = new AbortController();
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    const zone = host.closest<HTMLElement>("section") ?? host;
    zone.addEventListener("pointermove", (e) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { signal: ac.signal, passive: true });
  }

  return () => {
    ac.abort();
    stage.dispose();
    diorama.dispose();
  };
}
