// Carregamento das cenas 3D: só quando o elemento chega perto da tela e depois que
// a página terminou de carregar, para nunca disputar rede e CPU com o conteúdo.
// Com economia de dados ligada, o 3D não é baixado.
export function whenNear(host: HTMLElement, mount: () => Promise<(() => void) | undefined>): () => void {
  let disposed = false;
  let cleanup: (() => void) | undefined;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData) return () => {};

  const run = async () => {
    if (disposed) return;
    const c = await mount();
    if (disposed) c?.();
    else cleanup = c;
  };
  const idle = () => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 1200 });
    else setTimeout(run, 120);
  };
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  }, { rootMargin: "500px 0px" });
  io.observe(host);

  return () => {
    disposed = true;
    io.disconnect();
    cleanup?.();
  };
}
