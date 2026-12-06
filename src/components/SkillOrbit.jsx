import { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  useInView,
  animate,
} from "framer-motion";
import { Info } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CATEGORIES, SKILLS, EVIDENCE, TIERS } from "@/data/profile";

const RING = { consolidated: 20, practice: 34, learning: 46 }; // % do container
const DEPTH = { consolidated: 44, practice: 22, learning: 0 }; // translateZ (px)
const TIER_COLOR = { consolidated: "#22d3ee", practice: "#818cf8", learning: "#fbbf24" };
const CAT_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

// Posição de cada nó: setor angular por categoria, anel por nível de domínio
function computeLayout() {
  const total = CATEGORIES.reduce((a, c) => a + c.weight, 0);
  const pos = {};
  let start = -90;
  const sectors = [];
  CATEGORIES.forEach((c) => {
    const span = (c.weight / total) * 360;
    sectors.push({ id: c.id, start, span });
    TIERS.forEach((tier) => {
      const items = SKILLS.filter((s) => s.cat === c.id && s.tier === tier);
      items.forEach((s, i) => {
        const a = ((start + (span * (i + 0.5)) / items.length) * Math.PI) / 180;
        pos[s.id] = {
          x: 50 + RING[tier] * Math.cos(a),
          y: 50 + RING[tier] * Math.sin(a),
        };
      });
    });
    start += span;
  });
  return { pos, sectors };
}

function Counter({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView || reduce) return setV(value);
    const c = animate(0, value, { duration: 0.9, ease: [0.23, 1, 0.32, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, value, reduce]);
  return <span ref={ref}>{v}%</span>;
}

function LevelRing({ level, size = 92, stroke = 6, gradientId = "orbitGradient" }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <motion.circle
          key={level}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (level / 100) * c }}
          transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-mono font-semibold text-slate-100 tabular-nums">
          <Counter key={level} value={level} />
        </span>
      </div>
    </div>
  );
}

function TierChip({ tier, t }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider"
      style={{ borderColor: `${TIER_COLOR[tier]}40`, color: TIER_COLOR[tier], background: `${TIER_COLOR[tier]}12` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: TIER_COLOR[tier] }} />
      {t(`skills.tiers.${tier}.label`)}
    </span>
  );
}

function DetailPanel({ skill, t }) {
  const cat = CAT_BY_ID[skill.cat];
  const Icon = skill.Icon;
  return (
    <motion.div
      key={skill.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      className="rounded-2xl border border-white/[0.08] bg-slate-950/70 p-5 md:p-6 shadow-[0_10px_30px_rgba(0,0,0,0.25)]"
    >
      <div className="flex items-start gap-4">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]"
          style={{ boxShadow: `0 0 24px ${skill.color}22` }}
        >
          <Icon className="h-6 w-6" style={{ color: skill.color }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-mono tracking-[0.25em] uppercase" style={{ color: cat.color }}>
            {t(`skills.categories.${skill.cat}`)}
          </div>
          <h4 className="font-heading text-xl font-semibold text-slate-100 leading-tight">{skill.name}</h4>
          <div className="mt-2">
            <TierChip tier={skill.tier} t={t} />
          </div>
        </div>
        {skill.level != null && <LevelRing level={skill.level} size={76} stroke={5} />}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-400">{t(`skills.tiers.${skill.tier}.desc`)}</p>
      {skill.level == null && (
        <p className="mt-2 text-[11px] font-mono text-slate-500">{t("skills.noPercent")}</p>
      )}

      <div className="mt-5">
        <div className="mb-2 text-[10px] font-mono tracking-[0.25em] text-slate-500 uppercase">
          {t("skills.evidence")}
        </div>
        {skill.evidence.length === 0 ? (
          <p className="text-xs text-slate-500">{t("skills.evidenceNone")}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skill.evidence.map((id) => {
              const e = EVIDENCE[id];
              const isCourse = e.kind === "course";
              return (
                <span
                  key={id}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono ${
                    isCourse
                      ? "border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-200/80"
                      : "border-cyan-400/20 bg-cyan-400/[0.06] text-cyan-200/80"
                  }`}
                >
                  {e.label}
                  {e.detail && <span className="text-slate-500">· {e.detail}</span>}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function SkillOrbit() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const [cat, setCat] = useState("all");
  const [selectedId, setSelectedId] = useState("react");
  const [tilt, setTilt] = useState(false);
  const stageRef = useRef(null);
  const { pos, sectors } = useMemo(computeLayout, []);

  useEffect(() => {
    setTilt(!reduce && !window.matchMedia("(pointer: coarse)").matches);
  }, [reduce]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 18 });
  const sy = useSpring(my, { stiffness: 90, damping: 18 });
  const rotateX = useTransform(sy, [-0.5, 0.5], [12, -12]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-14, 14]);

  const onMove = (e) => {
    if (!tilt || !stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const selected = SKILL_BY_ID[selectedId];
  const indicators = SKILLS.filter((s) => s.level != null && (cat === "all" || s.cat === cat));
  const counts = TIERS.map((tier) => ({ tier, n: SKILLS.filter((s) => s.tier === tier).length }));

  return (
    <div>
      {/* gradiente dos indicadores circulares */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <linearGradient id="orbitGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
      </svg>

      {/* Filtro por categoria */}
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label={t("skills.filterLabel")}>
        {[{ id: "all" }, ...CATEGORIES].map((c) => {
          const active = cat === c.id;
          const color = c.color || "#22d3ee";
          return (
            <button
              key={c.id}
              role="tab"
              aria-selected={active}
              onClick={() => setCat(c.id)}
              className="rounded-full border px-3.5 py-1.5 text-[11px] font-mono tracking-wide transition-all duration-300"
              style={
                active
                  ? { borderColor: `${color}66`, color, background: `${color}14` }
                  : { borderColor: "rgba(255,255,255,0.08)", color: "#94a3b8" }
              }
            >
              {c.id === "all" ? t("skills.all") : t(`skills.categories.${c.id}`)}
            </button>
          );
        })}
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,540px)_1fr] lg:gap-12">
        {/* ÓRBITA 3D */}
        <div>
          <div
            ref={stageRef}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
            className="relative mx-auto aspect-square w-full max-w-[540px]"
            style={{ perspective: 900 }}
          >
            <motion.div
              className="absolute inset-0"
              style={{
                transformStyle: "preserve-3d",
                rotateX: tilt ? rotateX : 0,
                rotateY: tilt ? rotateY : 0,
              }}
            >
              {/* base: anéis + divisórias de setor */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
                {TIERS.map((tier) => (
                  <circle
                    key={tier}
                    cx="50"
                    cy="50"
                    r={RING[tier]}
                    fill="none"
                    stroke={TIER_COLOR[tier]}
                    strokeOpacity="0.16"
                    strokeWidth="0.25"
                    strokeDasharray={tier === "learning" ? "1 1.2" : tier === "practice" ? "2.5 1.2" : "0"}
                  />
                ))}
                {sectors.map((s) => {
                  const a = (s.start * Math.PI) / 180;
                  return (
                    <line
                      key={s.id}
                      x1={50 + 12 * Math.cos(a)}
                      y1={50 + 12 * Math.sin(a)}
                      x2={50 + 49 * Math.cos(a)}
                      y2={50 + 49 * Math.sin(a)}
                      stroke="white"
                      strokeOpacity="0.06"
                      strokeWidth="0.25"
                    />
                  );
                })}
                {/* arco colorido de cada categoria no anel externo */}
                {sectors.map((s) => {
                  const a0 = ((s.start + 2) * Math.PI) / 180;
                  const a1 = ((s.start + s.span - 2) * Math.PI) / 180;
                  const r = 49.2;
                  const large = s.span - 4 > 180 ? 1 : 0;
                  return (
                    <path
                      key={`arc-${s.id}`}
                      d={`M ${50 + r * Math.cos(a0)} ${50 + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${50 + r * Math.cos(a1)} ${50 + r * Math.sin(a1)}`}
                      fill="none"
                      stroke={CAT_BY_ID[s.id].color}
                      strokeOpacity={cat === "all" || cat === s.id ? 0.55 : 0.12}
                      strokeWidth="0.6"
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>

              {/* centro */}
              <div
                className="absolute left-1/2 top-1/2 flex h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-white/10 bg-slate-950/80 text-center"
                style={{ boxShadow: `0 0 40px ${selected.color}1f`, transform: "translate(-50%,-50%) translateZ(60px)" }}
              >
                <span className="px-1 text-[9px] sm:text-[11px] font-semibold leading-tight text-slate-100">
                  {selected.short}
                </span>
                <span className="mt-0.5 text-[9px] sm:text-[10px] font-mono" style={{ color: TIER_COLOR[selected.tier] }}>
                  {selected.level != null ? `${selected.level}%` : t(`skills.tiers.${selected.tier}.short`)}
                </span>
              </div>

              {/* camadas por nível de domínio, em profundidades diferentes */}
              {TIERS.map((tier) => (
                <div
                  key={tier}
                  className="absolute inset-0"
                  style={{ transform: `translateZ(${tilt ? DEPTH[tier] : 0}px)`, transformStyle: "preserve-3d", pointerEvents: "none" }}
                >
                  {SKILLS.filter((s) => s.tier === tier).map((s) => {
                    const p = pos[s.id];
                    const Icon = s.Icon;
                    const dim = cat !== "all" && s.cat !== cat;
                    const isSel = s.id === selectedId;
                    return (
                      <button
                        key={s.id}
                        onClick={() => setSelectedId(s.id)}
                        onFocus={() => setSelectedId(s.id)}
                        aria-label={`${s.name} — ${t(`skills.tiers.${s.tier}.label`)}`}
                        aria-pressed={isSel}
                        className="absolute flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full border bg-slate-950 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                        style={{
                          left: `${p.x}%`,
                          top: `${p.y}%`,
                          transform: "translate(-50%,-50%)",
                          pointerEvents: "auto",
                          opacity: dim ? 0.22 : 1,
                          borderColor: isSel ? s.color : `${CAT_BY_ID[s.cat].color}55`,
                          boxShadow: isSel ? `0 0 18px ${s.color}88, 0 0 0 3px ${s.color}22` : "none",
                          scale: isSel ? 1.18 : 1,
                        }}
                      >
                        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" style={{ color: s.color }} />
                      </button>
                    );
                  })}
                </div>
              ))}
            </motion.div>
          </div>

          {/* legenda dos anéis */}
          <div className="mx-auto mt-6 grid max-w-[540px] gap-2 sm:grid-cols-3">
            {counts.map(({ tier, n }) => (
              <div key={tier} className="rounded-xl border border-white/[0.07] bg-slate-950/60 px-3 py-2.5">
                <div className="flex items-center justify-between">
                  <TierChip tier={tier} t={t} />
                  <span className="font-mono text-[10px] text-slate-500">{n}</span>
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-slate-500">{t(`skills.tiers.${tier}.ring`)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* DETALHE + INDICADORES */}
        <div className="space-y-6">
          <DetailPanel skill={selected} t={t} />

          <div>
            <div className="mb-3 text-[10px] font-mono tracking-[0.25em] text-slate-500 uppercase">
              {t("skills.indicators")}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {indicators.map((s, i) => (
                <motion.button
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                  onClick={() => setSelectedId(s.id)}
                  className={`group flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-all duration-500 hover:-translate-y-1.5 hover:border-cyan-400/30 hover:shadow-[0_18px_40px_rgba(34,211,238,0.12)] ${
                    s.id === selectedId ? "border-cyan-400/40 bg-slate-900/80" : "border-white/[0.07] bg-slate-950/70"
                  }`}
                >
                  <LevelRing level={s.level} size={72} stroke={5} />
                  <span className="text-[11px] leading-tight text-slate-300">{s.short}</span>
                </motion.button>
              ))}
            </div>
          </div>

          <p className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 text-[11px] leading-relaxed text-slate-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" />
            {t("skills.disclaimer")}
          </p>
        </div>
      </div>
    </div>
  );
}
