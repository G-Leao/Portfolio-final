// Durante a rotação 3D, o IntersectionObserver do navegador não consegue calcular a interseção de
// elementos dentro de faces rotacionadas em perspectiva (reporta "fora da tela"). Isso deixaria as
// animações whileInView/useInView das páginas escondidas até o fim do giro.
// Aqui, enquanto o cubo gira, elementos que estariam na primeira "tela" da face (posição de layout,
// ignorando transform) são reportados como visíveis. Em repouso, o comportamento é o nativo.
if (typeof window !== "undefined" && "IntersectionObserver" in window && !window.__cubeIOPatched) {
  window.__cubeIOPatched = true;
  const Native = window.IntersectionObserver;

  const layoutTop = (el, scroller) => {
    let y = 0;
    for (let e = el; e && e !== scroller; e = e.offsetParent) y += e.offsetTop;
    return y;
  };

  const fix = (entry) => {
    if (entry.isIntersecting) return entry;
    const stage = document.querySelector(".cube-stage");
    if (!stage || stage.dataset.moving !== "true") return entry;
    const el = entry.target;
    const scroller = el.closest?.(".cube-scroll");
    if (!scroller || !el.closest(".cube-face")) return entry;
    if (layoutTop(el, scroller) >= scroller.clientHeight * 0.92) return entry;
    return {
      target: el,
      time: entry.time,
      isIntersecting: true,
      intersectionRatio: 1,
      boundingClientRect: entry.boundingClientRect,
      intersectionRect: entry.boundingClientRect,
      rootBounds: entry.rootBounds,
    };
  };

  window.IntersectionObserver = class extends Native {
    constructor(callback, options) {
      super((entries, observer) => callback(entries.map(fix), observer), options);
    }
  };
}
