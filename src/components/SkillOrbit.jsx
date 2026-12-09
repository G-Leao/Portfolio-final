import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useReducedMotion, useInView, animate } from "framer-motion";
import { ArrowUpRight, Info, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CATEGORIES, SKILLS, EVIDENCE, TIERS, PROJECTS } from "@/data/profile";

const RING = { consolidated: 20, practice: 34, learning: 46 }; // % do container
const DEPTH = { consolidated: 44, practice: 22, learning: 0 }; // translateZ (px)
const TIER_COLOR = { consolidated: "#22d3ee", practice: "#818cf8", learning: "#fbbf24" };
const CAT_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
const EASE = [0.23, 1, 0.32, 1];

const projectSkills = (pid) => SKILLS.filter((s) => s.evidence.includes(pid)).map((s) => s.id);
const relatedSkills = (id) => {
  const mine = SKILL_BY_ID[id].evidence.filter((e) => PROJECTS.includes(e));
  if (!mine.length) return [];
  return SKILLS.filter((s) => s.id !== id && s.evidence.some((e) => mine.includes(e))).map((s) => s.id);
};

function computeLayout() {
  const total = CATEGORIES.reduce((a, c) => a + c.weight, 0);
  const pos = {};
  const sectors = [];
  let start = -90;
  CATEGORIES.forEach((c) => {
    const span = (c.weight / total) * 360;
    sectors.push({ id: c.id, start, span });
    TIERS.forEach((tier) => {
      const items = SKILLS.filter((s) => s.cat === c.id && s.tier === tier);
      items.forEach((s, i) => {
        const a = ((start + (span * (i + 0.5)) / items.length) * Math.PI) / 180;
        pos[s.id] = { x: 50 + RING[tier] * Math.cos(a), y: 50 + RING[tier] * Math.sin(a) };
      });
    });
    start += span;
  });
  return { pos, sectors };
}

function useMediaQuery(q) {
  const [m, setM] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const h = () => setM(mq.matches);
    h();
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, [q]);
  return m;
}

function Counter({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView || reduce) return setV(value);
    const c = animate(0, value, { duration: 0.9, ease: EASE, onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, value, reduce]);
  return <span ref={ref}>{v}%</span>;
}

// Indicador circular com marcas de escala e brilho na cor do nível
function LevelRing({ level, size = 92, stroke = 6, tier = "consolidated" }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const col = TIER_COLOR[tier];
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r - stroke - 2} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="2" strokeDasharray="1 4.2" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <motion.circle
          key={level}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={col}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          style={{ filter: `drop-shadow(0 0 5px ${col}99)` }}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (level / 100) * c }}
          transition={{ duration: 0.9, ease: EASE }}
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
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider"
      style={{ borderColor: `${TIER_COLOR[tier]}40`, color: TIER_COLOR[tier], background: `${TIER_COLOR[tier]}12` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: TIER_COLOR[tier] }} />
      {t(`skills.tiers.${tier}.label`)}
    </span>
  );
}

function EvidenceChip({ id, onProject, active }) {
  const e = EVIDENCE[id];
  const isCourse = e.kind === "course";
  const cls = `inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono transition-colors ${
    isCourse
      ? "border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-200/80"
      : `border-cyan-400/25 bg-cyan-400/[0.07] text-cyan-200/90 ${active ? "ring-1 ring-cyan-300/60" : "hover:bg-cyan-400/15"}`
  }`;
  const inner = (
    <>
      {e.label}
      {e.detail && <span className="text-slate-500">· {e.detail}</span>}
    </>
  );
  return isCourse ? (
    <span className={cls}>{inner}</span>
  ) : (
    <button type="button" onClick={() => onProject(id)} className={cls} aria-pressed={active}>
      {inner}
    </button>
  );
}

function DetailPanel({ skill, t, onProject, activeProject, onPick }) {
  const cat = CAT_BY_ID[skill.cat];
  const Icon = skill.Icon;
  const nProj = skill.evidence.filter((e) => PROJECTS.includes(e)).length;
  const nCourse = skill.evidence.length - nProj;
  const related = relatedSkills(skill.id).slice(0, 8);
  return (
    <motion.div
      key={skill.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="rounded-2xl border border-white/[0.08] bg-slate-950/80 p-4 sm:p-6 shadow-[0_10px_30px_rgba(0,0,0,0.25)]"
      style={{ boxShadow: `0 10px 30px rgba(0,0,0,.25), inset 0 1px 0 ${skill.color}22` }}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]" style={{ boxShadow: `0 0 24px ${skill.color}22` }}>
          <Icon className="h-6 w-6" style={{ color: skill.color }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-mono tracking-[0.2em] uppercase" style={{ color: cat.color }}>
            {t(`skills.categories.${skill.cat}`)}
          </div>
          <h4 className="font-heading text-xl font-semibold leading-tight text-slate-100">{skill.name}</h4>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <TierChip tier={skill.tier} t={t} />
            <span className="text-xs font-mono text-slate-500">{t("skills.usedIn", { p: nProj, c: nCourse })}</span>
          </div>
        </div>
        {skill.level != null && <LevelRing level={skill.level} size={76} stroke={5} tier={skill.tier} />}
      </div>

      <p className="mt-4 text-[13px] leading-relaxed text-slate-400">{t(`skills.tiers.${skill.tier}.desc`)}</p>
      {skill.level == null && <p className="mt-2 text-xs font-mono text-slate-500">{t("skills.noPercent")}</p>}

      <div className="mt-5">
        <div className="mb-2 text-[11px] font-mono tracking-[0.2em] text-slate-500 uppercase">{t("skills.evidence")}</div>
        {skill.evidence.length === 0 ? (
          <p className="text-[13px] text-slate-500">{t("skills.evidenceNone")}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skill.evidence.map((id) => (
              <EvidenceChip key={id} id={id} onProject={onProject} active={activeProject === id} />
            ))}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 text-[11px] font-mono tracking-[0.2em] text-slate-500 uppercase">{t("skills.related")}</div>
          <div className="flex flex-wrap gap-2">
            {related.map((id) => {
              const s = SKILL_BY_ID[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onPick(id)}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-slate-300 transition-colors hover:border-white/25"
                >
                  <s.Icon className="h-3 w-3" style={{ color: s.color }} />
                  {s.short}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ───────────── Projetos ↔ tecnologias
function ProjectLinks({ t, activeProject, onProject, onNavigate }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-3">
        <div className="text-[11px] font-mono tracking-[0.2em] text-slate-500 uppercase">{t("skills.projectsTitle")}</div>
        {activeProject && (
          <button type="button" onClick={() => onProject(null)} className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-white/10 px-3 text-xs text-slate-300 hover:border-white/25">
            <X className="h-3 w-3" />
            {t("skills.clearFilter")}
          </button>
        )}
      </div>
      <p className="mb-3 text-[13px] text-slate-500">{t("skills.projectsHint")}</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {PROJECTS.map((pid) => {
          const techs = projectSkills(pid).map((id) => SKILL_BY_ID[id]);
          const active = activeProject === pid;
          return (
            <div
              key={pid}
              className={`flex flex-col rounded-2xl border p-4 transition-all duration-300 ${
                active ? "border-cyan-400/50 bg-cyan-400/[0.06] shadow-[0_0_30px_rgba(34,211,238,0.12)]" : "border-white/[0.07] bg-slate-950/70 hover:-translate-y-0.5 hover:border-white/20"
              }`}
            >
              <button type="button" onClick={() => onProject(active ? null : pid)} aria-pressed={active} className="min-h-[44px] text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-base font-semibold text-slate-100">{EVIDENCE[pid].label}</span>
                  <span className="font-mono text-[11px] text-slate-500">{techs.length} {t("skills.tech")}</span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">{t(`skills.projects.${pid}`)}</p>
              </button>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {techs.map((s) => (
                  <span key={s.id} className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]" title={s.name}>
                    <s.Icon className="h-3.5 w-3.5" style={{ color: s.color }} />
                  </span>
                ))}
              </div>
              {onNavigate && (
                <button type="button" onClick={() => onNavigate("projects")} className="mt-3 inline-flex min-h-[40px] items-center gap-1 self-start text-xs font-mono text-cyan-300/80 hover:text-cyan-200">
                  {t("skills.viewProjects")} <ArrowUpRight className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ───────────── Panorama de evolução (derivado dos níveis; nenhum número novo)
function Panorama({ t }) {
  return (
    <div>
      <div className="mb-1 text-[11px] font-mono tracking-[0.2em] text-slate-500 uppercase">{t("skills.panorama")}</div>
      <p className="mb-3 text-[13px] text-slate-500">{t("skills.panoramaHint")}</p>
      <div className="space-y-3">
        {CATEGORIES.map((c) => {
          const items = SKILLS.filter((s) => s.cat === c.id);
          return (
            <div key={c.id}>
              <div className="mb-1.5 flex items-baseline justify-between">
                <span className="text-[13px]" style={{ color: c.color }}>{t(`skills.categories.${c.id}`)}</span>
                <span className="font-mono text-xs text-slate-500">{items.length}</span>
              </div>
              <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
                {TIERS.map((tier) => {
                  const n = items.filter((s) => s.tier === tier).length;
                  return n ? (
                    <motion.div
                      key={tier}
                      initial={{ flexGrow: 0 }}
                      whileInView={{ flexGrow: n }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: EASE }}
                      style={{ background: TIER_COLOR[tier], opacity: 0.85 }}
                      title={`${t(`skills.tiers.${tier}.label`)}: ${n}`}
                    />
                  ) : null;
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Indicators({ t, cat, selectedId, dimSet, onPick, mobile }) {
  const list = SKILLS.filter((s) => s.level != null && (cat === "all" || s.cat === cat));
  return (
    <div>
      <div className="mb-3 text-[11px] font-mono tracking-[0.2em] text-slate-500 uppercase">{t("skills.indicators")}</div>
      {mobile ? (
        <div className="space-y-1.5">
          {list.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onPick(s.id)}
              className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-3 text-left transition-colors ${
                s.id === selectedId ? "border-cyan-400/40 bg-slate-900/80" : "border-white/[0.07] bg-slate-950/70"
              }`}
              style={{ opacity: dimSet && !dimSet.has(s.id) ? 0.35 : 1 }}
            >
              <s.Icon className="h-4 w-4 shrink-0" style={{ color: s.color }} />
              <span className="w-[104px] shrink-0 text-[13px] text-slate-200">{s.short}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.span
                  className="block h-full rounded-full"
                  style={{ background: TIER_COLOR[s.tier], boxShadow: `0 0 10px ${TIER_COLOR[s.tier]}88` }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${s.level}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: EASE }}
                />
              </span>
              <span className="w-10 text-right font-mono text-xs text-slate-300">{s.level}%</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {list.map((s, i) => (
            <motion.button
              key={s.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: dimSet && !dimSet.has(s.id) ? 0.35 : 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.5, ease: EASE }}
              onClick={() => onPick(s.id)}
              className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-all duration-500 hover:-translate-y-1.5 hover:border-cyan-400/30 hover:shadow-[0_18px_40px_rgba(34,211,238,0.12)] ${
                s.id === selectedId ? "border-cyan-400/40 bg-slate-900/80" : "border-white/[0.07] bg-slate-950/70"
              }`}
            >
              <LevelRing level={s.level} size={72} stroke={5} tier={s.tier} />
              <span className="text-xs leading-tight text-slate-300">{s.short}</span>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}

// ───────────── Desktop/tablet: órbita 3D
function OrbitView({ t, selected, selectedId, setSelectedId, cat, dimSet, activeProject }) {
  const reduce = useReducedMotion();
  const [tilt, setTilt] = useState(false);
  const stageRef = useRef(null);
  const { pos, sectors } = useMemo(computeLayout, []);

  useEffect(() => {
    setTilt(!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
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
  const onLeave = () => { mx.set(0); my.set(0); };

  const related = useMemo(() => new Set(relatedSkills(selectedId)), [selectedId]);
  const projectMembers = useMemo(() => (activeProject ? projectSkills(activeProject) : []), [activeProject]);
  const linkTargets = activeProject ? projectMembers : [...related];
  const linkFrom = activeProject ? { x: 50, y: 50 } : pos[selectedId];

  return (
    <div>
      <div ref={stageRef} onMouseMove={onMove} onMouseLeave={onLeave} className="relative mx-auto aspect-square w-full max-w-[540px]" style={{ perspective: 900 }}>
        <motion.div className="absolute inset-0" style={{ transformStyle: "preserve-3d", rotateX: tilt ? rotateX : 0, rotateY: tilt ? rotateY : 0 }}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
            {TIERS.map((tier) => (
              <circle key={tier} cx="50" cy="50" r={RING[tier]} fill="none" stroke={TIER_COLOR[tier]} strokeOpacity="0.16" strokeWidth="0.25" strokeDasharray={tier === "learning" ? "1 1.2" : tier === "practice" ? "2.5 1.2" : "0"} />
            ))}
            {sectors.map((s) => {
              const a = (s.start * Math.PI) / 180;
              return <line key={s.id} x1={50 + 12 * Math.cos(a)} y1={50 + 12 * Math.sin(a)} x2={50 + 49 * Math.cos(a)} y2={50 + 49 * Math.sin(a)} stroke="white" strokeOpacity="0.06" strokeWidth="0.25" />;
            })}
            {sectors.map((s) => {
              const a0 = ((s.start + 2) * Math.PI) / 180;
              const a1 = ((s.start + s.span - 2) * Math.PI) / 180;
              const r = 49.2;
              return (
                <path key={`arc-${s.id}`} d={`M ${50 + r * Math.cos(a0)} ${50 + r * Math.sin(a0)} A ${r} ${r} 0 ${s.span - 4 > 180 ? 1 : 0} 1 ${50 + r * Math.cos(a1)} ${50 + r * Math.sin(a1)}`} fill="none" stroke={CAT_BY_ID[s.id].color} strokeOpacity={cat === "all" || cat === s.id ? 0.55 : 0.12} strokeWidth="0.6" strokeLinecap="round" />
              );
            })}
            {/* conexões: tecnologias que aparecem juntas nos mesmos projetos */}
            {linkTargets.map((id) => {
              if (!pos[id] || !linkFrom || id === selectedId) return null;
              return (
                <motion.line
                  key={`${activeProject || selectedId}-${id}`}
                  x1={linkFrom.x}
                  y1={linkFrom.y}
                  x2={pos[id].x}
                  y2={pos[id].y}
                  stroke={activeProject ? "#22d3ee" : SKILL_BY_ID[selectedId].color}
                  strokeOpacity="0.55"
                  strokeWidth="0.35"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: EASE }}
                />
              );
            })}
          </svg>

          <div
            className="absolute left-1/2 top-1/2 flex h-[26%] w-[26%] flex-col items-center justify-center rounded-full border border-white/10 bg-slate-950/80 text-center"
            style={{ boxShadow: `0 0 40px ${selected.color}2a`, transform: `translate(-50%,-50%) translateZ(${tilt ? 60 : 0}px)` }}
          >
            <span className="px-1 text-[10px] font-semibold leading-tight text-slate-100 sm:text-xs">
              {activeProject ? EVIDENCE[activeProject].label : selected.short}
            </span>
            <span className="mt-0.5 font-mono text-[11px]" style={{ color: TIER_COLOR[selected.tier] }}>
              {activeProject
                ? `${projectMembers.length} ${t("skills.tech")}`
                : selected.level != null
                  ? `${selected.level}%`
                  : t(`skills.tiers.${selected.tier}.short`)}
            </span>
          </div>

          {TIERS.map((tier) => (
            <div key={tier} className="absolute inset-0" style={{ transform: `translateZ(${tilt ? DEPTH[tier] : 0}px)`, transformStyle: "preserve-3d", pointerEvents: "none" }}>
              {SKILLS.filter((s) => s.tier === tier).map((s) => {
                const p = pos[s.id];
                const Icon = s.Icon;
                const dim = (cat !== "all" && s.cat !== cat) || (dimSet && !dimSet.has(s.id));
                const isSel = s.id === selectedId;
                const isRel = !activeProject && related.has(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    onFocus={() => setSelectedId(s.id)}
                    aria-label={`${s.name} — ${t(`skills.tiers.${s.tier}.label`)}`}
                    aria-pressed={isSel}
                    className="group absolute flex h-9 w-9 items-center justify-center rounded-full border bg-slate-950 transition-all duration-300 hover:brightness-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                    style={{
                      left: `${p.x}%`, top: `${p.y}%`, transform: "translate(-50%,-50%)", pointerEvents: "auto",
                      opacity: dim ? 0.2 : 1,
                      borderColor: isSel ? s.color : isRel ? `${s.color}aa` : `${CAT_BY_ID[s.cat].color}55`,
                      boxShadow: isSel ? `0 0 18px ${s.color}88, 0 0 0 3px ${s.color}22` : isRel ? `0 0 12px ${s.color}44` : "none",
                      scale: isSel ? 1.18 : 1,
                    }}
                  >
                    {isSel && <span className="absolute inset-0 animate-ping rounded-full opacity-30" style={{ border: `1px solid ${s.color}` }} />}
                    <Icon className="h-4 w-4" style={{ color: s.color }} />
                    <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-slate-950/95 px-2 py-0.5 text-[11px] text-slate-200 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      {s.short}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </motion.div>
      </div>

      <div className="mx-auto mt-6 grid max-w-[540px] gap-2 sm:grid-cols-3">
        {TIERS.map((tier) => (
          <div key={tier} className="rounded-xl border border-white/[0.07] bg-slate-950/60 px-3 py-2.5">
            <div className="flex items-center justify-between">
              <TierChip tier={tier} t={t} />
              <span className="font-mono text-xs text-slate-500">{SKILLS.filter((s) => s.tier === tier).length}</span>
            </div>
            <p className="mt-1.5 text-xs leading-snug text-slate-500">{t(`skills.tiers.${tier}.ring`)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ───────────── Mobile: faixas por nível, toque para expandir detalhes na própria faixa
function LaneView({ t, cat, selectedId, setSelectedId, dimSet, detail }) {
  const detailRef = useRef(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    detailRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selectedId]);

  return (
    <div className="space-y-7">
      <p className="text-[13px] text-slate-500">{t("skills.tapHint")}</p>
      {TIERS.map((tier) => {
        const items = SKILLS.filter((s) => s.tier === tier && (cat === "all" || s.cat === cat));
        if (!items.length) return null;
        const selIdx = items.findIndex((s) => s.id === selectedId);
        const rowEnd = selIdx >= 0 ? Math.min(items.length - 1, (Math.floor(selIdx / 3) + 1) * 3 - 1) : -1;
        const cells = [];
        items.forEach((s, i) => {
          const isSel = s.id === selectedId;
          const dim = dimSet && !dimSet.has(s.id);
          cells.push(
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedId(s.id)}
              aria-pressed={isSel}
              className="flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2 transition-all duration-300 active:scale-95"
              style={{
                opacity: dim ? 0.3 : 1,
                borderColor: isSel ? s.color : "rgba(255,255,255,0.08)",
                background: isSel ? `${s.color}14` : "rgba(2,6,23,0.7)",
                boxShadow: isSel ? `0 0 18px ${s.color}33` : "none",
              }}
            >
              <s.Icon className="h-6 w-6" style={{ color: s.color }} />
              <span className="text-center text-xs leading-tight text-slate-200">{s.short}</span>
              {s.level != null && <span className="font-mono text-[11px]" style={{ color: TIER_COLOR[tier] }}>{s.level}%</span>}
            </button>,
          );
          if (i === rowEnd) {
            cells.push(
              <div key="detail" ref={detailRef} className="col-span-3 scroll-mt-20">
                {detail}
              </div>,
            );
          }
        });
        return (
          <section key={tier}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <TierChip tier={tier} t={t} />
              <span className="font-mono text-xs text-slate-500">{items.length}</span>
            </div>
            <p className="mb-3 text-[13px] leading-snug text-slate-500">{t(`skills.tiers.${tier}.desc`)}</p>
            <div className="grid grid-cols-3 gap-2">{cells}</div>
          </section>
        );
      })}
    </div>
  );
}

export default function SkillOrbit({ onNavigate }) {
  const { t } = useTranslation();
  const mobile = useMediaQuery("(max-width: 639px)");
  const [cat, setCat] = useState("all");
  const [selectedId, setSelectedId] = useState("react");
  const [activeProject, setActiveProject] = useState(null);

  const selected = SKILL_BY_ID[selectedId];
  const dimSet = useMemo(() => (activeProject ? new Set(projectSkills(activeProject)) : null), [activeProject]);

  const pick = (id) => {
    setSelectedId(id);
    const s = SKILL_BY_ID[id];
    if (cat !== "all" && s.cat !== cat) setCat(s.cat);
  };

  const detail = (
    <AnimatePresence mode="wait">
      <DetailPanel key={selectedId} skill={selected} t={t} onProject={(id) => setActiveProject((p) => (p === id ? null : id))} activeProject={activeProject} onPick={pick} />
    </AnimatePresence>
  );

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label={t("skills.filterLabel")}>
        {[{ id: "all" }, ...CATEGORIES].map((c) => {
          const active = cat === c.id;
          const color = c.color || "#22d3ee";
          return (
            <button
              key={c.id}
              role="tab"
              aria-selected={active}
              onClick={() => {
                setCat(c.id);
                if (c.id !== "all" && SKILL_BY_ID[selectedId].cat !== c.id) setSelectedId(SKILLS.find((s) => s.cat === c.id).id);
              }}
              className="min-h-[40px] rounded-full border px-4 py-2 text-xs font-mono tracking-wide transition-all duration-300"
              style={active ? { borderColor: `${color}66`, color, background: `${color}14` } : { borderColor: "rgba(255,255,255,0.08)", color: "#94a3b8" }}
            >
              {c.id === "all" ? t("skills.all") : t(`skills.categories.${c.id}`)}
            </button>
          );
        })}
      </div>

      {activeProject && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-cyan-400/30 bg-cyan-400/[0.06] px-4 py-2.5 text-[13px] text-cyan-100">
          <span>
            {EVIDENCE[activeProject].label} · {projectSkills(activeProject).length} {t("skills.tech")}
          </span>
          <button type="button" onClick={() => setActiveProject(null)} className="inline-flex min-h-[36px] items-center gap-1 text-xs text-cyan-200/80">
            <X className="h-3.5 w-3.5" />
            {t("skills.clearFilter")}
          </button>
        </div>
      )}

      {mobile ? (
        <div className="space-y-10">
          <LaneView t={t} cat={cat} selectedId={selectedId} setSelectedId={pick} dimSet={dimSet} detail={detail} />
          <Indicators t={t} cat={cat} selectedId={selectedId} dimSet={dimSet} onPick={pick} mobile />
          <Panorama t={t} />
          <ProjectLinks t={t} activeProject={activeProject} onProject={setActiveProject} onNavigate={onNavigate} />
        </div>
      ) : (
        <div className="space-y-12">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,540px)_1fr] lg:gap-12">
            <OrbitView t={t} selected={selected} selectedId={selectedId} setSelectedId={pick} cat={cat} dimSet={dimSet} activeProject={activeProject} />
            <div className="space-y-8">
              {detail}
              <Indicators t={t} cat={cat} selectedId={selectedId} dimSet={dimSet} onPick={pick} />
            </div>
          </div>
          <div className="grid gap-10 xl:grid-cols-[1fr_340px]">
            <ProjectLinks t={t} activeProject={activeProject} onProject={setActiveProject} onNavigate={onNavigate} />
            <Panorama t={t} />
          </div>
        </div>
      )}

      <p className="mt-8 flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 text-xs leading-relaxed text-slate-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" />
        {t("skills.disclaimer")}
      </p>
    </div>
  );
}
