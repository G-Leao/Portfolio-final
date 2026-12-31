import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Crown, Flame, Heart, Sparkles } from "lucide-react";
import { downloadResume } from "@/lib/downloadResume";
import { ARQUIVO, foto, tr } from "@/data/mestre";
import Cubos from "@/components/Cubos";
import TerminalDisciplina from "@/components/TerminalDisciplina";

const SENHA = "leao";
const KONAMI = "arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a";
const SEGREDOS = ["terminal", "disciplina", "retro", "treino", "distancia", "mestre"];
const semAcento = (valor) => valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const movimentoReduzido = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Pontos de uma cabeça de leão: juba em estrela, rosto, orelhas, olhos e focinho.
function pontosDoLeao(total, cx, cy, raio) {
  const pontos = [];
  const empurrar = (x, y) => pontos.push({ x: cx + x * raio, y: cy + y * raio });
  const fatia = (fracao, gerar) => {
    const n = Math.max(1, Math.round(total * fracao));
    for (let i = 0; i < n; i += 1) gerar(i / n);
  };
  // Juba: anel com pontas, mais denso na borda externa.
  fatia(0.46, () => {
    const a = Math.random() * Math.PI * 2;
    const ponta = 1 + 0.16 * Math.sin(a * 12);
    const r = ponta * (0.8 + 0.2 * Math.pow(Math.random(), 0.5));
    empurrar(Math.cos(a) * r, Math.sin(a) * r);
  });
  // Rosto: contorno oval com preenchimento leve.
  fatia(0.3, (f) => {
    if (f < 0.62) {
      const a = Math.random() * Math.PI * 2;
      empurrar(Math.cos(a) * 0.54, Math.sin(a) * 0.6);
    } else {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 0.92;
      empurrar(Math.cos(a) * 0.54 * r, Math.sin(a) * 0.6 * r);
    }
  });
  // Orelhas.
  fatia(0.08, () => {
    const lado = Math.random() < 0.5 ? -1 : 1;
    const a = Math.random() * Math.PI * 2;
    empurrar(lado * 0.46 + Math.cos(a) * 0.15, -0.56 + Math.sin(a) * 0.15);
  });
  // Olhos.
  fatia(0.06, () => {
    const lado = Math.random() < 0.5 ? -1 : 1;
    empurrar(lado * 0.21 + (Math.random() - 0.5) * 0.07, -0.1 + (Math.random() - 0.5) * 0.05);
  });
  // Focinho e boca.
  fatia(0.1, (f) => {
    if (f < 0.55) {
      const t = Math.random();
      const lado = Math.random() < 0.5 ? -1 : 1;
      empurrar(lado * 0.13 * t, 0.16 + 0.16 * t);
    } else if (f < 0.8) {
      empurrar((Math.random() - 0.5) * 0.26, 0.16 + (Math.random() - 0.5) * 0.03);
    } else {
      empurrar((Math.random() - 0.5) * 0.03, 0.32 + Math.random() * 0.14);
    }
  });
  return pontos;
}

// Partículas azuis que formam o leão ao liberar e explodem ao sair do Modo Mestre.
function ParticulasLeao({ modo, aoTerminar }) {
  const canvasRef = useRef(null);
  const fimRef = useRef(aoTerminar);
  fimRef.current = aoTerminar;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const largura = window.innerWidth;
    const altura = window.innerHeight;
    canvas.width = largura * dpr;
    canvas.height = altura * dpr;
    ctx.scale(dpr, dpr);
    const movel = largura < 768;
    const total = movel ? 420 : 760;
    const raio = Math.min(largura, altura) * 0.32;
    const alvos = pontosDoLeao(total, largura / 2, altura / 2, raio);
    const cores = ["#38bdf8", "#22d3ee", "#60a5fa", "#93c5fd", "#e0f2fe"];
    const particulas = alvos.map((alvo, i) => ({
      alvo,
      x: modo === "formar" ? Math.random() * largura : alvo.x,
      y: modo === "formar" ? Math.random() * altura : alvo.y,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.5) * 14 - 3,
      tamanho: 1 + Math.random() * 2.2,
      cor: cores[i % cores.length],
      atraso: Math.random() * 0.25,
    }));
    const duracao = modo === "formar" ? 2400 : 700;
    const inicio = performance.now();
    let quadro;
    const desenhar = (agora) => {
      const decorrido = agora - inicio;
      const progresso = Math.min(decorrido / duracao, 1);
      ctx.clearRect(0, 0, largura, altura);
      for (const p of particulas) {
        let alpha = 1;
        if (modo === "formar") {
          const local = Math.min(Math.max((progresso - p.atraso) / (1 - p.atraso), 0), 1);
          const suave = 1 - Math.pow(1 - local, 3);
          const tremor = local >= 1 ? Math.sin(agora / 280 + p.alvo.x) * 1.4 : 0;
          p.x += (p.alvo.x + tremor - p.x) * (0.04 + suave * 0.12);
          p.y += (p.alvo.y - p.y) * (0.04 + suave * 0.12);
          alpha = Math.min(local * 2, 1) * (progresso > 0.86 ? 1 - (progresso - 0.86) / 0.14 : 1);
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.22;
          alpha = 1 - progresso;
        }
        ctx.globalAlpha = Math.max(alpha, 0) * 0.95;
        ctx.fillStyle = p.cor;
        ctx.shadowColor = p.cor;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tamanho, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (progresso < 1) {
        quadro = requestAnimationFrame(desenhar);
      } else {
        fimRef.current?.();
      }
    };
    quadro = requestAnimationFrame(desenhar);
    return () => cancelAnimationFrame(quadro);
  }, [modo]);

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 z-[130] h-full w-full pointer-events-none" />;
}

export default function EasterEgg({ onNavigate }) {
  const { t, i18n } = useTranslation();
  const [aberto, setAberto] = useState(false);
  const [treino, setTreino] = useState(false);
  const [disciplina, setDisciplina] = useState(false);
  const [retro, setRetro] = useState(false);
  const [linhas, setLinhas] = useState([]);
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");
  const [segredos, setSegredos] = useState([]);
  const [mestreAberto, setMestreAberto] = useState(false);
  const [mestreSaindo, setMestreSaindo] = useState(false);
  const [particulas, setParticulas] = useState(null);
  const [aba, setAba] = useState("identity");
  const digitado = useRef("");
  const teclas = useRef([]);
  const toques = useRef({ n: 0, t: 0 });
  const fim = useRef(null);
  const dialogo = useRef(null);
  const dialogoMestre = useRef(null);
  const gatilho = useRef(null);
  const focoAnterior = useRef(null);
  const avisoTimer = useRef(null);
  const segredosRef = useRef(segredos);
  const [desperto, setDesperto] = useState(false);
  const segurar = useRef(null);
  const emIngles = i18n.language?.startsWith("en");
  const focoAutomatico = typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
  const mestreLiberado = segredos.length >= SEGREDOS.length;

  // A caça vive só nesta visita: atualizar a página zera o progresso.
  // Remove também o registro salvo por versões anteriores.
  useEffect(() => {
    try {
      window.localStorage.removeItem("leao-segredos-v2");
    } catch {
      // Sem acesso ao armazenamento, nada fica salvo do mesmo jeito.
    }
  }, []);

  const mostrarAviso = useCallback((mensagem) => {
    setAviso(mensagem);
    window.clearTimeout(avisoTimer.current);
    avisoTimer.current = window.setTimeout(() => setAviso(""), 3400);
  }, []);

  const abrirMestre = useCallback(() => {
    setAberto(false);
    setMestreSaindo(false);
    setMestreAberto(true);
  }, []);

  const celebrar = useCallback(() => {
    if (movimentoReduzido()) {
      abrirMestre();
      return;
    }
    setParticulas("formar");
  }, [abrirMestre]);

  // Registra um segredo da caça nesta visita, sem salvar. Retorna quantos faltam.
  const registrarSegredo = useCallback(
    (id) => {
      if (segredosRef.current.includes(id)) return SEGREDOS.length - segredosRef.current.length;
      document.documentElement.classList.add("bug");
      window.setTimeout(() => document.documentElement.classList.remove("bug"), 1000);
      const novos = [...segredosRef.current, id];
      segredosRef.current = novos;
      setSegredos(novos);
      if (novos.length >= SEGREDOS.length) {
        mostrarAviso(t("easterEgg.masterUnlocked", { n: novos.length, total: SEGREDOS.length }));
        window.setTimeout(celebrar, 350);
      } else {
        mostrarAviso(t("easterEgg.secretFound", { n: novos.length, total: SEGREDOS.length }));
      }
      return SEGREDOS.length - novos.length;
    },
    [celebrar, mostrarAviso, t]
  );

  const abrir = useCallback(() => {
    focoAnterior.current = document.activeElement;
    setDesperto(true);
    registrarSegredo("terminal");
    setLinhas([
      t("easterEgg.welcome"),
      t("easterEgg.secretsProgress", { n: segredosRef.current.length, total: SEGREDOS.length }),
    ]);
    setAberto(true);
  }, [registrarSegredo, t]);

  const fechar = useCallback(() => {
    setAberto(false);
    const destino = focoAnterior.current && focoAnterior.current !== document.body ? focoAnterior.current : gatilho.current;
    window.requestAnimationFrame(() => destino?.focus?.());
  }, []);

  const fecharMestre = useCallback(() => {
    if (movimentoReduzido()) {
      setMestreAberto(false);
      return;
    }
    setMestreSaindo(true);
    setParticulas("explodir");
    window.setTimeout(() => {
      setMestreAberto(false);
      setMestreSaindo(false);
    }, 480);
  }, []);

  const alternarDisciplina = useCallback(() => {
    setDisciplina((valor) => {
      mostrarAviso(valor ? t("easterEgg.disciplineOff") : t("easterEgg.disciplineOn"));
      return !valor;
    });
  }, [mostrarAviso, t]);

  const alternarRetro = useCallback(() => {
    setRetro((valor) => {
      if (!valor) registrarSegredo("retro");
      mostrarAviso(valor ? t("easterEgg.retroOff") : t("easterEgg.retroOn"));
      return !valor;
    });
  }, [mostrarAviso, registrarSegredo, t]);

  useEffect(() => {
    const naLogo = () => {
      registrarSegredo("disciplina");
    };
    window.addEventListener("leao:logo", naLogo);
    return () => window.removeEventListener("leao:logo", naLogo);
  }, [registrarSegredo]);

  useEffect(() => {
    document.documentElement.classList.toggle("desperto", desperto);
    return () => document.documentElement.classList.remove("desperto");
  }, [desperto]);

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

  const prenderFoco = (e, ref, aoFechar) => {
    e.stopPropagation();
    if (e.key === "Escape") return aoFechar();
    if (e.key !== "Tab" || !ref.current) return;
    const focaveis = ref.current.querySelectorAll('button, input, [href], [tabindex]:not([tabindex="-1"])');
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

  const textoSegredos = () => {
    const nomes = {
      terminal: t("easterEgg.secretTerminal"),
      disciplina: t("easterEgg.secretDiscipline"),
      retro: t("easterEgg.secretRetro"),
      mestre: t("easterEgg.secretMaster"),
      treino: emIngles ? "Training room" : "Sala de treino",
      distancia: emIngles ? "Long distance" : "Longa distância",
    };
    const lista = SEGREDOS.map((id) => `${segredosRef.current.includes(id) ? "[x]" : "[ ]"} ${nomes[id]}`).join("\n");
    return `${t("easterEgg.secretsProgress", { n: segredosRef.current.length, total: SEGREDOS.length })}\n${lista}`;
  };

  const executarComando = (bruto) => {
    const cmd = semAcento(bruto.trim().toLowerCase()).replace(/\s+/g, " ");
    if (!cmd) return;
    if (cmd === "clear" || cmd === "limpar") return setLinhas([]);
    if (cmd === "exit" || cmd === "sair") return fechar();

    let saida = t("easterEgg.unknown");
    if (cmd === "help" || cmd === "ajuda") saida = t("easterEgg.help");
    if (["segredos", "secrets", "caca", "hunt"].includes(cmd)) saida = textoSegredos();
    if (["esquecer", "forget", "reset"].includes(cmd)) {
      segredosRef.current = [];
      setSegredos([]);
      saida = t("easterEgg.secretsReset");
    }
    if (["21km", "21k", "21 km"].includes(cmd)) {
      registrarSegredo("distancia");
      saida = emIngles ? "21 km: one step at a time. Secret found." : "21 km: um passo de cada vez. Segredo encontrado.";
    }
    if (["mestre", "master"].includes(cmd)) {
      const jaCompleta = segredosRef.current.length >= SEGREDOS.length;
      const faltam = segredosRef.current.filter((x) => x !== "mestre").length >= SEGREDOS.length - 1 ? registrarSegredo("mestre") : 1;
      if (faltam === 0) {
        // Se a caça já estava completa, abre direto. Se completou agora,
        // a celebração das partículas abre o painel ao terminar.
        saida = t("easterEgg.masterOpening");
        if (jaCompleta) window.setTimeout(abrirMestre, movimentoReduzido() ? 0 : 300);
      } else {
        saida = `${t("easterEgg.masterLocked", { n: segredosRef.current.length, total: SEGREDOS.length })}\n${textoSegredos()}`;
      }
    }
    if (["inspiracoes", "inspiracao", "inspirations", "inspiration"].includes(cmd)) {
      saida = t("easterEgg.inspirations");
    }
    if (["goggins", "stay hard", "stayhard"].includes(cmd)) {
      saida = t("easterEgg.goggins");
    }
    if (cmd === "disciplina" || cmd === "discipline") {
      setAberto(false);
      setTreino(true);
      registrarSegredo("treino");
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
    if (cmd === "retro") saida = emIngles ? "No shortcuts. Old gamers know the way." : "Sem atalho. Gamer antigo sabe o caminho.";
    if (cmd === "pistas" || cmd === "hints") {
      saida = emIngles
        ? "1. You're already here.\n2. A logo hides energy (Experience).\n3. Up, up, down, down... On a phone, hold my name.\n4. Some word opens a training room.\\n5. My longest run is also a command.\\n6. Find five, then call the master."
        : "1. Você já está nele.\n2. Uma logo guarda energia (Experiência).\n3. Cima, cima, baixo, baixo... No celular, segure meu nome.\n4. Uma palavra abre a sala de treino.\\n5. Minha maior corrida também é um comando.\\n6. Ache cinco e chame o mestre.";
    }
    if (cmd === "desafio" || cmd === "challenge") {
      const lista = emIngles
        ? ["20 pull-ups, in as many sets as needed.", "Run 5 km today.", "Ship one commit before bed.", "Study 30 minutes without your phone."]
        : ["20 barras, em quantas séries precisar.", "Corra 5 km hoje.", "Suba um commit antes de dormir.", "Estude 30 minutos sem o celular."];
      saida = lista[Math.floor(Math.random() * lista.length)];
    }
    setLinhas((l) => [...l, `> ${cmd}`, saida]);
  };

  const executar = (e) => {
    e.preventDefault();
    executarComando(texto);
    setTexto("");
  };


  const comandosRapidos = (emIngles ? ["help", "normal", "hints", "secrets", "challenge", "exit"] : ["ajuda", "normal", "pistas", "segredos", "desafio", "sair"])
    .map((c) => ({ rotulo: c, comando: c }));

  return (
    <>
      <button
        ref={gatilho}
        type="button"
        onClick={tocar}
        onPointerDown={() => { segurar.current = window.setTimeout(alternarRetro, 1500); }}
        onPointerUp={() => window.clearTimeout(segurar.current)}
        onPointerLeave={() => window.clearTimeout(segurar.current)}
        onPointerCancel={() => window.clearTimeout(segurar.current)}
        onContextMenu={(e) => e.preventDefault()}
        aria-label={t("easterEgg.triggerLabel")}
        title={t("easterEgg.hint")}
        className={`fixed bottom-16 md:bottom-2 left-2 md:left-4 z-40 px-3 py-3 text-left text-[10px] font-mono tracking-[0.3em] select-none touch-manipulation focus:outline-none focus-visible:ring-2 rounded ${disciplina ? "text-amber-500 focus-visible:ring-amber-400/70" : "text-slate-600 focus-visible:ring-cyan-400/70"}`}
      >
        <span className="typewriter-text block">Gustavo Leão © 2026</span>
        <span className={`mt-1 block text-[8px] normal-case tracking-[0.12em] ${disciplina ? "text-amber-700" : "text-slate-700"}`}>
          {t("easterEgg.hint")}
        </span>
        {segredos.length > 0 && (
          <span className="mt-1 flex items-center gap-1 text-[8px] normal-case tracking-[0.12em] text-sky-400">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {t("easterEgg.secretsCounter", { n: segredos.length, total: SEGREDOS.length })}
          </span>
        )}
      </button>

      {disciplina && !aberto && !mestreAberto && (
        <button
          type="button"
          onClick={abrir}
          className="fixed right-3 top-3 md:right-6 md:top-20 z-[60] flex items-center gap-2 rounded-full border border-amber-400/50 bg-black/85 px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300 shadow-2xl shadow-orange-500/20 backdrop-blur focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          {t("easterEgg.disciplineBadge")}
        </button>
      )}

      {mestreLiberado && !aberto && !mestreAberto && (
        <button
          type="button"
          onClick={abrirMestre}
          className="master-badge fixed right-3 top-14 md:right-6 md:top-32 z-[60] flex items-center gap-2 px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] focus:outline-none focus-visible:ring-2"
        >
          <Crown className="h-3.5 w-3.5" aria-hidden="true" />
          {t("easterEgg.masterBadge")}
        </button>
      )}

      {aviso && (
        <div role="status" className={`fixed bottom-32 md:bottom-20 left-1/2 z-[140] -translate-x-1/2 rounded-full border px-4 py-2 font-mono text-xs shadow-2xl ${disciplina ? "border-amber-400/40 bg-black/90 text-amber-200" : "border-cyan-400/30 bg-[#020617]/90 text-cyan-200"}`}>
          {aviso}
        </div>
      )}

      {particulas && (
        <ParticulasLeao
          modo={particulas}
          aoTerminar={() => {
            const modo = particulas;
            setParticulas(null);
            if (modo === "formar") abrirMestre();
          }}
        />
      )}

      {mestreLiberado && !mestreAberto && !aberto && <Cubos grade />}
      <TerminalDisciplina
        aberto={treino}
        aoFechar={() => {
          setTreino(false);
          window.requestAnimationFrame(() => gatilho.current?.focus?.());
        }}
        en={emIngles}
      />

      {aberto && (
        <div className="fixed inset-0 z-[100] bg-[#020617]" onMouseDown={(e) => { if (e.target === e.currentTarget) fechar(); }}>
          <div
            ref={dialogo}
            role="dialog"
            aria-modal="true"
            aria-labelledby="terminal-secreto-titulo"
            onKeyDown={(e) => prenderFoco(e, dialogo, fechar)}
            className={`terminal-cheio font-mono text-sm ${disciplina ? "text-amber-100" : "text-cyan-200"}`}
          >
            <Cubos />
            <div className={`mb-3 flex items-center justify-between gap-3 ${disciplina ? "text-amber-500" : "text-slate-500"}`}>
              <span id="terminal-secreto-titulo" className="flex items-center gap-2">
                <Flame className="h-4 w-4" aria-hidden="true" />
                {disciplina ? "leao@portfolio:~/disciplina" : "leao@portfolio"}
              </span>
              <span className="flex items-center gap-2">
                <span className="flex items-center gap-1 rounded-full border border-sky-400/40 px-2 py-0.5 text-[10px] text-sky-300" aria-label={t("easterEgg.secretsProgress", { n: segredos.length, total: SEGREDOS.length })}>
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {t("easterEgg.secretsCounter", { n: segredos.length, total: SEGREDOS.length })}
                </span>
                <button type="button" onClick={fechar} className={`rounded px-2 py-1 focus:outline-none focus-visible:ring-2 ${disciplina ? "hover:text-amber-100 focus-visible:ring-amber-400/70" : "hover:text-cyan-200 focus-visible:ring-cyan-400/70"}`}>
                  {t("easterEgg.close")}
                </button>
              </span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap space-y-2 pr-1" aria-live="polite">
              {linhas.map((l, i) => <p key={i}>{l}</p>)}
              <div ref={fim} />
            </div>

            <div className="flex gap-2 overflow-x-auto shrink-0 border-t border-white/10 pt-3" aria-label={t("easterEgg.quickLabel")}>
              {comandosRapidos.map((item) => (
                <button
                  key={item.comando}
                  type="button"
                  onClick={() => executarComando(item.comando)}
                  className={`shrink-0 rounded-full border px-4 py-3 text-xs transition focus:outline-none focus-visible:ring-2 ${disciplina ? "border-amber-400/35 text-amber-200 hover:bg-amber-400/10 focus-visible:ring-amber-300" : "border-cyan-400/30 text-cyan-200 hover:bg-cyan-400/10 focus-visible:ring-cyan-300"}`}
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

      {mestreAberto && (
        <div className="master-backdrop fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) fecharMestre(); }}>
          <div
            ref={dialogoMestre}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modo-mestre-titulo"
            onKeyDown={(e) => prenderFoco(e, dialogoMestre, fecharMestre)}
            className={`master-panel max-h-[92dvh] w-full max-w-2xl overflow-y-auto p-5 sm:p-7 ${mestreSaindo ? "master-glitch-out" : "master-glitch-in"}`}
          >
            <div className="master-panel-head">
              <span className="master-kicker">
                <Crown className="h-4 w-4" aria-hidden="true" />
                {t("easterEgg.masterKicker", { n: segredos.length, total: SEGREDOS.length })}
              </span>
              <button type="button" autoFocus={!focoAutomatico} onClick={fecharMestre} className="master-close focus:outline-none focus-visible:ring-2">
                {t("easterEgg.close")}
              </button>
            </div>
            <h2 id="modo-mestre-titulo" className="master-title">Hidden Archive</h2>
            <div className="master-tabs">
              {ARQUIVO.map((x) => (
                <button key={x.id} type="button" aria-pressed={aba === x.id} onClick={() => setAba(x.id)} className="master-tab">
                  {x.id === "fabiane" ? "Special person" : x.id === "judo" ? "Judô" : x.id[0].toUpperCase() + x.id.slice(1)}
                </button>
              ))}
            </div>
            <div key={aba} className="archive-page">
              {aba === "influences" && (
                <figure className="archive-god">
                  <h3>Deus</h3>
                  <blockquote>“Porque eu, o Senhor, teu Deus, te tomo pela tua mão direita e te digo: não temas, que eu te ajudo.”</blockquote>
                  <figcaption>Isaías 41:13</figcaption>
                </figure>
              )}
              {aba === "fabiane" ? (
                <figure className="archive-special">
                  {foto("fabiane") ? <img src={foto("fabiane")} alt="Fabiane" /> : <span aria-hidden="true" />}
                  <Heart className="h-7 w-7 text-blue-400" fill="none" aria-hidden="true" />
                  <figcaption>Fabiane</figcaption>
                </figure>
              ) : (
                ARQUIVO.find((x) => x.id === aba)?.grupos.map(([titulo, itens]) => (
                  <section key={titulo}>
                    <h3 className="master-card-title">{tr(titulo, emIngles)}</h3>
                    {itens.length === 0 ? (
                      <p className="archive-sealed">{emIngles ? "Sealed file. Coming soon." : "Arquivo selado. Em breve."}</p>
                    ) : (
                      <div className="master-grid">
                        {itens.map(([nome, txt, id, cita]) => (
                          <article key={nome} className="master-card">
                            {id && foto(id) && <img src={foto(id)} alt={tr(nome, emIngles)} loading="eager" decoding="async" width="554" height="416" className={`master-photo${id?.startsWith("judo-") ? " master-photo-judo" : ""}`} />}
                            <h4 className="master-card-title">{tr(nome, emIngles)}</h4>
                            {txt && <p className="master-card-body">{tr(txt, emIngles)}</p>}
                            {cita && <p className="master-card-body archive-quote">{cita}</p>}
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
