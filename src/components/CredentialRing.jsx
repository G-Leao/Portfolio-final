import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, GraduationCap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CREDENTIALS, GROUP_COLORS } from "@/data/profile";

function CredentialCard({ c, t, active }) {
  const color = GROUP_COLORS[c.group];
  return (
    <div
      className="flex h-full w-full flex-col justify-between rounded-2xl border bg-slate-950/90 p-4 text-left"
      style={{
        borderColor: active ? `${color}66` : "rgba(255,255,255,0.08)",
        boxShadow: active ? `0 0 32px ${color}22` : "none",
      }}
    >
      <div>
        <div className="mb-2 flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-[0.18em]" style={{ color }}>
          <GraduationCap className="h-3 w-3" />
          {c.issuer}
        </div>
        <div className="text-[13px] font-semibold leading-snug text-slate-100">{c.title}</div>
      </div>
      {c.hours ? (
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-[10px] font-mono text-slate-500">
            <span>{c.hours} h</span>
            <span style={{ color }} title={t("credentials.score")} aria-label={`${t("credentials.score")} ${String(c.score).replace(".", ",")}%`}>
              {String(c.score).replace(".", ",")}%
            </span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full" style={{ width: `${c.score}%`, background: color }} />
          </div>
        </div>
      ) : (
        <div className="mt-3 text-[10px] font-mono text-slate-600">{t("credentials.completed")}</div>
      )}
    </div>
  );
}

export default function CredentialRing() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const n = CREDENTIALS.length;
  const step = 360 / n;
  const [angle, setAngle] = useState(0); // rotação do anel (graus)
  const [paused, setPaused] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const drag = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const h = () => setNarrow(mq.matches);
    h();
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);

  const cardW = narrow ? 180 : 232;
  const cardH = narrow ? 150 : 160;
  const radius = Math.round(cardW / 2 / Math.tan(Math.PI / n)) + 14;

  // rotação lenta enquanto o visitante não interage
  useEffect(() => {
    if (reduce || paused) return;
    const id = setInterval(() => setAngle((a) => a - step), 4200);
    return () => clearInterval(id);
  }, [reduce, paused, step]);

  const activeIndex = ((Math.round(-angle / step) % n) + n) % n;
  const go = useCallback((dir) => setAngle((a) => a - dir * step), [step]);
  const goTo = (i) => {
    // menor caminho até o card clicado
    let diff = i - activeIndex;
    if (diff > n / 2) diff -= n;
    if (diff < -n / 2) diff += n;
    setAngle((a) => a - diff * step);
  };

  const onPointerDown = (e) => {
    drag.current = { x: e.clientX, moved: false };
    setPaused(true);
  };
  const onPointerUp = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    drag.current = null;
  };

  // Reduced motion: lista simples, sem 3D
  if (reduce) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CREDENTIALS.map((c) => (
          <div key={c.id} className="h-36">
            <CredentialCard c={c} t={t} active />
          </div>
        ))}
      </div>
    );
  }

  const active = CREDENTIALS[activeIndex];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      data-no-swipe
      role="region"
      aria-roledescription="carousel"
      aria-label={t("credentials.ariaLabel")}
      tabIndex={0}
      className="rounded-2xl focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400/40"
    >
      <div
        className="relative mx-auto flex select-none items-center justify-center overflow-hidden touch-pan-y"
        style={{ height: cardH + 90, perspective: 1100 }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerLeave={() => (drag.current = null)}
      >
        <motion.div
          className="relative"
          style={{ width: cardW, height: cardH, transformStyle: "preserve-3d" }}
          animate={{ rotateY: angle, rotateX: -6 }}
          transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
        >
          {CREDENTIALS.map((c, i) => {
            const isActive = i === activeIndex;
            return (
              <button
                key={c.id}
                onClick={() => goTo(i)}
                aria-label={`${c.issuer} — ${c.title}`}
                aria-current={isActive}
                className="absolute inset-0 cursor-pointer focus:outline-none"
                style={{
                  transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  opacity: isActive ? 1 : 0.55,
                  transition: "opacity 0.6s",
                }}
              >
                <CredentialCard c={c} t={t} active={isActive} />
              </button>
            );
          })}
        </motion.div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          onClick={() => { setPaused(true); go(-1); }}
          aria-label={t("credentials.prev")}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-slate-400 transition-colors hover:border-cyan-400/40 hover:text-cyan-300"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-1.5" aria-hidden>
          {CREDENTIALS.map((c, i) => (
            <span
              key={c.id}
              className="h-1.5 rounded-full transition-all duration-500"
              style={{
                width: i === activeIndex ? 18 : 6,
                background: i === activeIndex ? GROUP_COLORS[active.group] : "rgba(255,255,255,0.15)",
              }}
            />
          ))}
        </div>
        <button
          onClick={() => { setPaused(true); go(1); }}
          aria-label={t("credentials.next")}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-slate-400 transition-colors hover:border-cyan-400/40 hover:text-cyan-300"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{`${active.issuer} — ${active.title}`}</p>
    </div>
  );
}
