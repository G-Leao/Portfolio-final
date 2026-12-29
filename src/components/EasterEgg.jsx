import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Flame } from "lucide-react";
import { downloadResume } from "@/lib/downloadResume";

const SENHA = "leao";
const KONAMI = "arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a";
const semAcento = (valor) => valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function EasterEgg({ onNavigate }) {
  const { t, i18n } = useTranslation();
  const [aberto, setAberto] = useState(false);
  const [disciplina, setDisciplina] = useState(false);
  const [retro, setRetro] = useState(false);
  const [linhas, setLinhas] = useState([]);
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");
  const digitado = useRef("");
  const teclas = useRef([]);
  const toques = useRef({ n: 0, t: 0 });
  const fim = useRef(null);
  const dialogo = useRef(null);
  const gatilho = useRef(null);
  const focoAnterior = useRef(null);
  const avisoTimer = useRef(null);
  const emIngles = i18n.language?.startsWith("en");
  const focoAutomatico = typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

  const mostrarAviso = useCallback((mensagem) => {
    setAviso(mensagem);
    window.clearTimeout(avisoTimer.current);
    avisoTimer.current = window.setTimeout(() => setAviso(""), 3200);
  }, []);

  const abrir = useCallback(() => {
    focoAnterior.current = document.activeElement;
    setDisciplina(true);
    setLinhas([t("easterEgg.welcome")]);
    setAberto(true);
  }, [t]);

  const fechar = useCallback(() => {
    setAberto(false);
    const destino = focoAnterior.current && focoAnterior.current !== document.body ? focoAnterior.current : gatilho.current;
    window.requestAnimationFrame(() => destino?.focus?.());
  }, []);

  const alternarDisciplina = useCallback(() => {
    setDisciplina((valor) => {
      mostrarAviso(valor ? t("easterEgg.disciplineOff") : t("easterEgg.disciplineOn"));
      return !valor;
    });
  }, [mostrarAviso, t]);

  const alternarRetro = useCallback(() => {
    setRetro((valor) => {
      mostrarAviso(valor ? t("easterEgg.retroOff") : t("easterEgg.retroOn"));
      return !valor;
    });
  }, [mostrarAviso, t]);

  useEffect(() => {
    const onKey = (e) => {
      const alvo = e.target;
      if (!e.key || e.ctrlKey || e.metaKey || e.altKey) return;
      if (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName)) return;
      const k = e.key.toLowerCase();
      teclas.current = [...teclas.current, k].slice(-10);
      if (teclas.current.join() === KONAMI) {
        teclas.current = [];
        alternarRetro();
      }
      if (k.length === 1) {
        digitado.current = semAcento(digitado.current + k).slice(-SENHA.length);
        if (digitado.current === SENHA) {
          e.preventDefault();
          digitado.current = "";
          abrir();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abrir, alternarRetro]);

  useEffect(() => {
    document.documentElement.classList.toggle("discipline", disciplina);
    return () => document.documentElement.classList.remove("discipline");
  }, [disciplina]);

  useEffect(() => {
    document.documentElement.classList.toggle("retro", retro);
    return () => document.documentElement.classList.remove("retro");
  }, [retro]);

  useEffect(() => {
    fim.current?.scrollIntoView({ block: "nearest" });
  }, [linhas]);

  useEffect(() => () => window.clearTimeout(avisoTimer.current), []);

  const tocar = () => {
    const agora = Date.now();
    const q = toques.current;
    q.n = agora - q.t < 600 ? q.n + 1 : 1;
    q.t = agora;
    if (q.n === 5) {
      q.n = 0;
      abrir();
    }
  };

  const prenderFoco = (e) => {
    e.stopPropagation();
    if (e.key === "Escape") return fechar();
    if (e.key !== "Tab" || !dialogo.current) return;
    const focaveis = dialogo.current.querySelectorAll('button, input, [href], [tabindex]:not([tabindex="-1"])');
    if (!focaveis.length) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro.focus();
    }
  };

  const executarComando = (bruto) => {
    const cmd = semAcento(bruto.trim().toLowerCase()).replace(/\s+/g, " ");
    if (!cmd) return;
    if (cmd === "clear" || cmd === "limpar") return setLinhas([]);
    if (cmd === "exit" || cmd === "sair") return fechar();

    let saida = t("easterEgg.unknown");
    if (cmd === "help" || cmd === "ajuda") saida = t("easterEgg.help");
    if (["inspiracoes", "inspiracao", "inspirations", "inspiration"].includes(cmd)) {
      setDisciplina(true);
      saida = t("easterEgg.inspirations");
    }
    if (["goggins", "stay hard", "stayhard"].includes(cmd)) {
      setDisciplina(true);
      saida = t("easterEgg.goggins");
    }
    if (cmd === "disciplina" || cmd === "discipline") {
      setDisciplina(true);
      saida = t("easterEgg.discipline");
    }
    if (["normal", "padrao", "default"].includes(cmd)) {
      setDisciplina(false);
      saida = t("easterEgg.normal");
    }
    if (cmd === "tema" || cmd === "theme") {
      alternarDisciplina();
      saida = t("easterEgg.themeToggled");
    }
    if (cmd === "stack") saida = t("easterEgg.stack");
    if (cmd === "corrida" || cmd === "run") saida = t("easterEgg.run");
    if (cmd === "projetos" || cmd === "projects") {
      saida = t("easterEgg.openingProjects");
      onNavigate("projects");
      fechar();
    }
    if (cmd === "experiencia" || cmd === "experience") {
      saida = t("easterEgg.openingExperience");
      onNavigate("experience");
      fechar();
    }
    if (cmd === "sobre" || cmd === "about") {
      saida = t("easterEgg.openingAbout");
      onNavigate("about");
      fechar();
    }
    if (cmd === "contato" || cmd === "contact") {
      saida = t("easterEgg.openingContact");
      onNavigate("contact");
      fechar();
    }
    if (cmd === "contratar" || cmd === "hire") {
      window.open("https://www.linkedin.com/in/gustavo-leaodev/", "_blank", "noopener");
      saida = t("easterEgg.openingLinkedin");
    }
    if (cmd === "github") {
      window.open("https://github.com/G-Leao", "_blank", "noopener");
      saida = t("easterEgg.openingGithub");
    }
    if (["curriculo", "resume", "cv"].includes(cmd)) {
      downloadResume();
      saida = t("easterEgg.downloadingResume");
    }
    if (cmd === "retro") {
      alternarRetro();
      saida = t("easterEgg.retroToggled");
    }
    setLinhas((l) => [...l, `> ${cmd}`, saida]);
  };

  const executar = (e) => {
    e.preventDefault();
    executarComando(texto);
    setTexto("");
  };

  const ordemDoModo = [
    { numero: "01", titulo: t("easterEgg.inspirationsTitle"), descricao: t("easterEgg.inspirationsDesc"), comando: emIngles ? "inspirations" : "inspiracoes" },
    { numero: "02", titulo: t("easterEgg.disciplineTitle"), descricao: t("easterEgg.disciplineDesc"), comando: emIngles ? "discipline" : "disciplina" },
    { numero: "03", titulo: t("easterEgg.projectsTitle"), descricao: t("easterEgg.projectsDesc"), comando: emIngles ? "projects" : "projetos" },
    { numero: "04", titulo: t("easterEgg.contactTitle"), descricao: t("easterEgg.contactDesc"), comando: emIngles ? "contact" : "contato" },
  ];

  const comandosRapidos = [
    { rotulo: t("easterEgg.quickInspirations"), comando: emIngles ? "inspirations" : "inspiracoes" },
    { rotulo: "Goggins", comando: "goggins" },
    { rotulo: t("easterEgg.quickDiscipline"), comando: emIngles ? "discipline" : "disciplina" },
    { rotulo: t("easterEgg.quickProjects"), comando: emIngles ? "projects" : "projetos" },
    { rotulo: t("easterEgg.quickNormal"), comando: "normal" },
    { rotulo: t("easterEgg.quickRetro"), comando: "retro" },
  ];

  return (
    <>
      <button
        ref={gatilho}
        type="button"
        onClick={tocar}
        aria-label={t("easterEgg.triggerLabel")}
        title={t("easterEgg.hint")}
        className={`fixed bottom-16 md:bottom-2 left-2 md:left-4 z-40 px-3 py-3 text-left text-[10px] font-mono tracking-[0.3em] select-none touch-manipulation focus:outline-none focus-visible:ring-2 rounded ${disciplina ? "text-amber-500 focus-visible:ring-amber-400/70" : "text-slate-600 focus-visible:ring-cyan-400/70"}`}
      >
        <span className="typewriter-text block">Gustavo Leão © 2026</span>
        <span className={`mt-1 block text-[8px] normal-case tracking-[0.12em] ${disciplina ? "text-amber-700" : "text-slate-700"}`}>
          {t("easterEgg.hint")}
        </span>
      </button>

      {disciplina && !aberto && (
        <button
          type="button"
          onClick={abrir}
          className="fixed right-3 top-3 md:right-6 md:top-20 z-[60] flex items-center gap-2 rounded-full border border-amber-400/50 bg-black/85 px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300 shadow-2xl shadow-orange-500/20 backdrop-blur focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          {t("easterEgg.disciplineBadge")}
        </button>
      )}

      {aviso && (
        <div role="status" className={`fixed bottom-32 md:bottom-20 left-1/2 z-[110] -translate-x-1/2 rounded-full border px-4 py-2 font-mono text-xs shadow-2xl ${disciplina ? "border-amber-400/40 bg-black/90 text-amber-200" : "border-cyan-400/30 bg-[#020617]/90 text-cyan-200"}`}>
          {aviso}
        </div>
      )}

      {aberto && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) fechar(); }}>
          <div
            ref={dialogo}
            role="dialog"
            aria-modal="true"
            aria-labelledby="terminal-secreto-titulo"
            onKeyDown={prenderFoco}
            className={`max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-4 font-mono text-sm shadow-2xl ${disciplina ? "border-amber-400/50 bg-[#0a0500] text-amber-100 shadow-orange-500/25" : "border-cyan-400/30 bg-[#020617] text-cyan-200 shadow-cyan-500/20"}`}
          >
            <div className={`mb-3 flex items-center justify-between gap-3 ${disciplina ? "text-amber-500" : "text-slate-500"}`}>
              <span id="terminal-secreto-titulo" className="flex items-center gap-2">
                <Flame className="h-4 w-4" aria-hidden="true" />
                {disciplina ? "leao@portfolio:~/disciplina" : "leao@portfolio"}
              </span>
              <button type="button" onClick={fechar} className={`rounded px-2 py-1 focus:outline-none focus-visible:ring-2 ${disciplina ? "hover:text-amber-100 focus-visible:ring-amber-400/70" : "hover:text-cyan-200 focus-visible:ring-cyan-400/70"}`}>
                {t("easterEgg.close")}
              </button>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2" aria-label={t("easterEgg.orderLabel")}>
              {ordemDoModo.map((item) => (
                <button
                  key={item.numero}
                  type="button"
                  onClick={() => executarComando(item.comando)}
                  className={`rounded-xl border p-3 text-left transition focus:outline-none focus-visible:ring-2 ${disciplina ? "border-amber-400/25 bg-amber-400/[0.06] hover:border-amber-300/60 focus-visible:ring-amber-300" : "border-cyan-400/20 bg-cyan-400/[0.05] hover:border-cyan-300/50 focus-visible:ring-cyan-300"}`}
                >
                  <span className={disciplina ? "text-[10px] text-orange-400" : "text-[10px] text-cyan-400"}>{item.numero}</span>
                  <span className="mt-1 block font-bold uppercase tracking-wide">{item.titulo}</span>
                  <span className={`mt-1 block text-xs leading-relaxed ${disciplina ? "text-amber-200/70" : "text-slate-400"}`}>{item.descricao}</span>
                </button>
              ))}
            </div>

            <div className="h-52 overflow-y-auto whitespace-pre-wrap space-y-2 pr-1 sm:h-64" aria-live="polite">
              {linhas.map((l, i) => <p key={i}>{l}</p>)}
              <div ref={fim} />
            </div>

            <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3" aria-label={t("easterEgg.quickLabel")}>
              {comandosRapidos.map((item) => (
                <button
                  key={item.comando}
                  type="button"
                  onClick={() => executarComando(item.comando)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition focus:outline-none focus-visible:ring-2 ${disciplina ? "border-amber-400/35 text-amber-200 hover:bg-amber-400/10 focus-visible:ring-amber-300" : "border-cyan-400/30 text-cyan-200 hover:bg-cyan-400/10 focus-visible:ring-cyan-300"}`}
                >
                  {item.rotulo}
                </button>
              ))}
            </div>

            <form onSubmit={executar} className="mt-3 flex gap-2 border-t border-white/10 pt-3">
              <span aria-hidden="true">&gt;</span>
              <input
                autoFocus={focoAutomatico}
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                className="flex-1 bg-transparent text-base outline-none"
                aria-label={t("easterEgg.commandLabel")}
                autoCapitalize="off"
                autoComplete="off"
              />
            </form>
          </div>
        </div>
      )}
    </>
  );
}
