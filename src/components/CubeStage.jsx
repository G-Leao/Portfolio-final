import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Projects from "@/pages/Projects";
import Experience from "@/pages/Experience";
import Contact from "@/pages/Contact";
import logoImg from "@/assets/img/logoGustavo.png";
import "@/lib/ioPatch";
import { ScrollContainerContext } from "@/lib/ScrollContainer";
import { rx, ry, toCss } from "@/lib/cubeMath";

const PAGE_COMPONENTS = { home: Home, about: About, projects: Projects, experience: Experience, contact: Contact };
const ORDER = ["home", "about", "projects", "experience", "contact"];
const RING = ["home", "about", "projects", "experience"]; // prisma horizontal de 4 faces
const FACE_IDS = ["home", "about", "projects", "experience", "contact", "signature"];

// Posição de cada papel (face) no cubo. Dz = metade da profundidade; Dx/Dy = metade da largura/altura.
const ROLE_CSS = {
  front: "translateZ(var(--Dz))",
  back: "rotateY(180deg) translateZ(var(--Dz))",
  right: "rotateY(90deg) translateZ(var(--Dx))",
  left: "rotateY(-90deg) translateZ(var(--Dx))",
  top: "rotateX(90deg) translateZ(var(--Dy))",
  bottom: "rotateX(-90deg) translateZ(var(--Dy))",
};
const ROLE_N = { front: [0, 0, 1], back: [0, 0, -1], right: [1, 0, 0], left: [-1, 0, 0], top: [0, -1, 0], bottom: [0, 1, 0] };

// Plano da rotação: o cubo é dimensionado para cada giro, de modo que as faces tenham exatamente o
// tamanho da tela (largura × altura) e se encontrem aresta com aresta — sem recortes nem vãos.
function makePlan(from, to, W, H) {
  const rf = RING.indexOf(from);
  const rt = RING.indexOf(to);
  const roles = {};
  if (rf >= 0 && rt >= 0) {
    // horizontal: profundidade = largura
    const k = (rt - rf + 4) % 4;
    RING.forEach((id, i) => (roles[id] = ["front", "right", "back", "left"][(i - rf + 4) % 4]));
    roles.contact = "top";
    roles.signature = "bottom";
    return { from, to, roles, axis: "y", angle: k === 1 ? -90 : k === 3 ? 90 : -180, dz: W / 2, quarter: k === 2 ? 2 : 1 };
  }
  // vertical: Contato fica acima das demais seções; profundidade = altura
  const up = to === "contact";
  roles[from] = "front";
  roles[to] = up ? "top" : "bottom";
  roles.signature = up ? "bottom" : "top";
  return { from, to, roles, axis: "x", angle: up ? -90 : 90, dz: H / 2, quarter: 1 };
}
const EASE = [0.65, 0, 0.2, 1];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const h = (e) => setReduced(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return reduced;
}

// Container rolável de uma face. A rolagem agora é interna a cada face (o cubo ocupa a viewport).
function FaceScroller({ children, className = "", inert = false, scrollerRef }) {
  const own = useRef(null);
  const ref = scrollerRef || own;
  return (
    <ScrollContainerContext.Provider value={ref}>
      <div
        ref={ref}
        tabIndex={-1}
        data-scroller
        {...(inert ? { inert: "" } : {})}
        className={`cube-scroll ${className}`}
      >
        {children}
      </div>
    </ScrollContainerContext.Provider>
  );
}

function SignatureFace() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 opacity-80">
      <img src={logoImg} alt="" className="h-12 w-auto object-contain" style={{ filter: "drop-shadow(0 0 24px rgba(59,130,246,.35))" }} />
      <span className="text-[10px] font-mono tracking-[0.35em] text-slate-500">GUSTAVO LEÃO</span>
    </div>
  );
}

function blocksSwipe(target, stage) {
  for (let el = target; el && el !== stage; el = el.parentElement) {
    if (el.matches?.("[data-no-swipe],input,textarea,select,[contenteditable=true]")) return true;
    const cs = getComputedStyle(el);
    if ((cs.overflowX === "auto" || cs.overflowX === "scroll") && el.scrollWidth > el.clientWidth + 1) return true;
  }
  return false;
}

export default function CubeStage({ activePage, onNavigate, warm }) {
  const reduced = usePrefersReducedMotion();
  const stageRef = useRef(null);
  const cubeRef = useRef(null);
  const shadeRefs = useRef({});
  const faceScrollers = useRef({});
  const anim = useRef(null);
  const settled = useRef(activePage); // face em repouso (ou destino da rotação em curso)
  const running = useRef(false);
  const queued = useRef(null);
  const warmRef = useRef(null);

  const [dims, setDims] = useState({ W: 1280, H: 720 });
  const [rest, setRest] = useState(activePage); // face visível em repouso
  const [plan, setPlan] = useState(null); // rotação em curso
  const [mounted, setMounted] = useState([activePage]);
  const [warmFace, setWarmFace] = useState(null);

  const { W, H } = dims;
  const compact = W < 768;
  const lite = typeof navigator !== "undefined" && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4);
  const dimsRef = useRef(dims);
  dimsRef.current = dims;

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setDims({ W: el.clientWidth, H: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [reduced]);

  // Pré-aquecimento: ao passar o mouse/tocar num item do menu, a página de destino é montada
  // (invisível) para que sua animação de entrada já esteja em andamento quando o cubo girar.
  useEffect(() => {
    if (!warm?.id || reduced || warm.id === settled.current) return;
    warmRef.current = warm.id;
    setWarmFace(warm.id);
    const id = setTimeout(() => {
      if (warmRef.current === warm.id) {
        warmRef.current = null;
        setWarmFace(null);
      }
    }, 6000);
    return () => clearTimeout(id);
  }, [warm, reduced]);

  const paint = useCallback((p, M, pl) => {
    const cube = cubeRef.current;
    if (!cube) return;
    const { W: w, H: h } = dimsRef.current;
    const dolly = lite ? 0 : pl.dz * 2 * (w < 768 ? 0.07 : 0.11) * Math.sin(Math.PI * p);
    cube.style.transform = `translateZ(${-pl.dz - dolly}px) ${toCss(M)}`;
    Object.entries(pl.roles).forEach(([id, role]) => {
      const el = shadeRefs.current[id];
      if (!el) return;
      const n = ROLE_N[role];
      const z = M[2][0] * n[0] + M[2][1] * n[1] + M[2][2] * n[2];
      el.style.opacity = String(Math.max(0, Math.min(0.6, (1 - z) * 0.44)));
    });
    void h;
  }, [lite]);

  const start = useCallback((to) => {
    const from = settled.current;
    if (to === from) return;
    const { W: w, H: h } = dimsRef.current;
    const pl = makePlan(from, to, w, h);
    const wasWarm = warmRef.current === to;
    warmRef.current = null;
    running.current = true;
    settled.current = to;
    setMounted((m) => Array.from(new Set([...m, from, to])));
    setPlan(pl);

    const base = w < 768 ? 0.8 : lite ? 0.75 : 1.2;
    const duration = base * (pl.quarter === 2 ? 1.3 : 1);
    const lead = wasWarm ? 0 : w < 768 ? 90 : 150; // dá à página um instante para iniciar sua entrada
    const mat = (p) => (pl.axis === "y" ? ry(pl.angle * p) : rx(pl.angle * p));

    paint(0, mat(0), pl);
    let raf1, raf2, leadTimer;
    const cancel = () => { cancelAnimationFrame(raf1); cancelAnimationFrame(raf2); clearTimeout(leadTimer); anim.current?.stop(); };
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        leadTimer = setTimeout(() => {
          anim.current = animate(0, 1, {
            duration,
            ease: EASE,
            onUpdate: (p) => paint(p, mat(p), pl),
            onComplete: () => {
              running.current = false;
              setRest(to);
              setPlan(null);
              setMounted([to]);
              setWarmFace(null);
              requestAnimationFrame(() => faceScrollers.current[to]?.focus?.({ preventScroll: true }));
              const q = queued.current;
              queued.current = null;
              if (q && q !== to) setTimeout(() => start(q), 0);
            },
          });
        }, lead);
      });
    });
    anim.cancel = cancel;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lite, paint]);

  // Troca de seção = rotação do cubo até a face de destino (toques durante o giro entram numa fila)
  useEffect(() => {
    if (reduced) return;
    if (activePage === settled.current) {
      queued.current = null;
      return;
    }
    if (running.current) queued.current = activePage;
    else start(activePage);
  }, [activePage, reduced, start]);

  // Em repouso o cubo não tem transform: texto nítido, position:fixed funciona, sem camadas 3D ativas
  useLayoutEffect(() => {
    if (!plan && cubeRef.current) cubeRef.current.style.transform = "";
    if (!plan) Object.values(shadeRefs.current).forEach((el) => el && (el.style.opacity = "0"));
  }, [plan]);

  useEffect(() => () => { anim.current?.stop(); anim.cancel?.(); }, []);

  // Gestos: deslizar horizontalmente troca de seção, sem interferir na rolagem vertical nem em áreas com gesto próprio
  const touch = useRef(null);
  const onTouchStart = (e) => {
    if (e.touches.length !== 1 || blocksSwipe(e.target, stageRef.current)) {
      touch.current = null;
      return;
    }
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY, time: Date.now() };
  };
  const onTouchEnd = (e) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    const fast = Date.now() - s.time < 650;
    if (Math.abs(dx) < (fast ? 64 : 110) || Math.abs(dx) < Math.abs(dy) * 1.8) return;
    const i = ORDER.indexOf(activePage);
    const next = ORDER[i + (dx < 0 ? 1 : -1)];
    if (next) onNavigate(next);
  };

  const stageProps = {
    ref: stageRef,
    onTouchStart,
    onTouchEnd,
    className: "cube-stage fixed inset-0 overflow-hidden",
  };

  // Movimento reduzido: sem rotação 3D, apenas fade entre as seções
  if (reduced) {
    const Page = PAGE_COMPONENTS[activePage];
    return (
      <div {...stageProps}>
        <AnimatePresence mode="wait">
          <motion.div key={activePage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0">
            <FaceScroller className="cube-scroll--flat">
              <Page onNavigate={onNavigate} activePage={activePage} />
            </FaceScroller>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  const dz = plan ? plan.dz : 0;
  const persp = Math.max(1, dz * 2) * (compact ? 2.1 : 1.35);

  return (
    <div
      {...stageProps}
      data-moving={!!plan}
      style={{ "--Dz": `${dz}px`, "--Dx": `${W / 2}px`, "--Dy": `${H / 2}px`, "--persp": `${persp}px`, touchAction: "pan-y pinch-zoom" }}
    >
      <div ref={cubeRef} className="cube-root">
        {FACE_IDS.map((id) => {
          const Page = PAGE_COMPONENTS[id];
          const role = plan?.roles[id];
          const isCurrent = plan ? id === plan.to : id === rest;
          const hasPage = Page && (mounted.includes(id) || warmFace === id);
          return (
            <div
              key={id}
              className="cube-face"
              data-active={!plan && id === rest}
              data-warm={!plan && id !== rest && warmFace === id}
              data-role={role}
              aria-hidden={!isCurrent}
              style={{ "--ft": role ? ROLE_CSS[role] : "none" }}
            >
              <div className="cube-face-frame" />
              <div className="cube-inner">
                {hasPage ? (
                  <FaceScroller
                    inert={!isCurrent}
                    scrollerRef={{ get current() { return faceScrollers.current[id] || null; }, set current(v) { faceScrollers.current[id] = v; } }}
                  >
                    <Page onNavigate={onNavigate} activePage={activePage} />
                  </FaceScroller>
                ) : id === "signature" ? (
                  <SignatureFace />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-[10px] font-mono tracking-[0.35em] text-slate-600">{id.toUpperCase()}</div>
                )}
              </div>
              <div ref={(el) => (shadeRefs.current[id] = el)} className="cube-face-shade" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
