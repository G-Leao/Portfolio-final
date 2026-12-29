import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { downloadResume } from "@/lib/downloadResume";

const SENHA = "leao";
const KONAMI = "arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a";

const semAcento = (valor) =>
  valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function EasterEgg({ onNavigate }) {
  const { t } = useTranslation();
  const [aberto, setAberto] = useState(false);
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

  const mostrarAviso = useCallback((mensagem) => {
    setAviso(mensagem);
    window.clearTimeout(avisoTimer.current);
    avisoTimer.current = window.setTimeout(() => setAviso(""), 3200);
  }, []);

  const abrir = useCallback(() => {
    focoAnterior.current = document.activeElement;
    setLinhas([t("easterEgg.welcome")]);
    setAberto(true);
  }, [t]);

  const fechar = useCallback(() => {
    setAberto(false);
    const destino =
      focoAnterior.current && focoAnterior.current !== document.body
        ? focoAnterior.current
        : gatilho.current;
    window.requestAnimationFrame(() => destino?.focus?.());
  }, []);

  const alternarRetro = useCallback(() => {
    setRetro((valor) => {
      mostrarAviso(
        valor ? t("easterEgg.retroOff") : t("easterEgg.retroOn")
      );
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
    document.documentElement.classList.toggle("retro", retro);
    return () => document.documentElement.classList.remove("retro");
  }, [retro]);

  useEffect(() => {
    fim.current?.scrollIntoView({ block: "nearest" });
  }, [linhas]);

  useEffect(() => () => window.clearTimeout(avisoTimer.current), []);

  // Celular: 5 toques seguidos no nome, no canto.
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
    if (e.key === "Escape") {
      fechar();
      return;
    }
    if (e.key !== "Tab" || !dialogo.current) return;
    const focaveis = dialogo.current.querySelectorAll(
      'button, input, [href], [tabindex]:not([tabindex="-1"])'
    );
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

  const executar = (e) => {
    e.preventDefault();
    const cmd = semAcento(texto.trim().toLowerCase());
    setTexto("");
    if (!cmd) return;
    if (cmd === "clear" || cmd === "limpar") return setLinhas([]);
    if (cmd === "exit" || cmd === "sair") return fechar();

    let saida = t("easterEgg.unknown");
    if (cmd === "help" || cmd === "ajuda") saida = t("easterEgg.help");
    if (cmd === "stack") saida = t("easterEgg.stack");
    if (cmd === "corrida" || cmd === "run") saida = t("easterEgg.run");
    if (cmd === "projetos" || cmd === "projects") {
      saida = t("easterEgg.openingProjects");
      onNavigate("projects");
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
    if (cmd === "curriculo" || cmd === "resume" || cmd === "cv") {
      downloadResume();
      saida = t("easterEgg.downloadingResume");
    }
    if (cmd === "retro") {
      alternarRetro();
      saida = t("easterEgg.retroToggled");
    }
    setLinhas((l) => [...l, `> ${cmd}`, saida]);
  };

  return (
    <>
      <button
        ref={gatilho}
        type="button"
        onClick={tocar}
        aria-label={t("easterEgg.triggerLabel")}
        title={t("easterEgg.hint")}
        className="fixed bottom-16 md:bottom-2 left-2 md:left-4 z-40 px-3 py-3 text-left text-[10px] font-mono tracking-[0.3em] text-slate-600 select-none touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 rounded"
      >
        <span className="typewriter-text block">Gustavo Leão © 2026</span>
        <span className="mt-1 block text-[8px] normal-case tracking-[0.12em] text-slate-700">
          {t("easterEgg.hint")}
        </span>
      </button>

      {aviso && (
        <div
          role="status"
          className="fixed bottom-32 md:bottom-20 left-1/2 z-[110] -translate-x-1/2 rounded-full border border-cyan-400/30 bg-[#020617]/90 px-4 py-2 font-mono text-xs text-cyan-200 shadow-2xl"
        >
          {aviso}
        </div>
      )}

      {aberto && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) fechar();
          }}
        >
          <div
            ref={dialogo}
            role="dialog"
            aria-modal="true"
            aria-labelledby="terminal-secreto-titulo"
            onKeyDown={prenderFoco}
            className="w-full max-w-lg rounded-2xl border border-cyan-400/30 bg-[#020617] p-4 font-mono text-sm text-cyan-200 shadow-2xl shadow-cyan-500/20"
          >
            <div className="flex justify-between mb-3 text-slate-500">
              <span id="terminal-secreto-titulo">leao@portfolio</span>
              <button
                type="button"
                onClick={fechar}
                className="rounded px-2 py-1 hover:text-cyan-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
              >
                {t("easterEgg.close")}
              </button>
            </div>
            <div className="h-56 overflow-y-auto whitespace-pre-wrap space-y-1" aria-live="polite">
              {linhas.map((l, i) => <p key={i}>{l}</p>)}
              <div ref={fim} />
            </div>
            <form onSubmit={executar} className="flex gap-2 border-t border-white/10 pt-3">
              <span aria-hidden="true">&gt;</span>
              <input
                autoFocus
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                className="flex-1 bg-transparent outline-none text-base"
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
