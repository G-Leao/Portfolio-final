import {
  SiJavascript,
  SiTypescript,
  SiOpenjdk,
  SiC,
  SiCplusplus,
  SiReact,
  SiHtml5,
  SiCss,
  SiTailwindcss,
  SiVite,
  SiLucide,
  SiWebgl,
  SiOpengl,
  SiNodedotjs,
  SiExpress,
  SiPostgresql,
  SiPrisma,
  SiGit,
  SiGithub,
  SiFigma,
  SiVercel,
  SiPython,
  SiFastapi,
  SiSpringboot,
  SiGooglegemini,
  SiFlyway,
  SiDocker,
  SiGithubactions,
  SiPytest,
  SiReactquery,
  SiSpringsecurity,
} from "react-icons/si";
import { Smartphone, Network, Database, Code2, Layers, Workflow, Terminal } from "lucide-react";

/**
 * FONTE DOS DADOS: currículo e projetos reais. Nada aqui é inventado.
 * Níveis são qualitativos (tier), sem percentuais de autoavaliação:
 *  - consolidated → base sólida, uso recorrente em vários projetos
 *  - practice     → já usado em projetos reais, ganhando profundidade
 *  - learning     → em estudo ativo ou uso inicial/acadêmico
 * `evidence` lista os projetos e cursos onde a tecnologia foi aplicada.
 */

export const CATEGORIES = [
  { id: "languages", color: "#fbbf24", weight: 5 },
  { id: "frontend", color: "#22d3ee", weight: 10 },
  { id: "backend", color: "#34d399", weight: 4 },
  { id: "data", color: "#818cf8", weight: 6 },
  { id: "tools", color: "#f472b6", weight: 5 },
];

// Tiers: consolidated = base sólida em uso recorrente; practice = usado em projetos; learning = em aprendizado/formação
export const TIERS = ["consolidated", "practice", "learning"];

// Projetos e cursos que servem de evidência (todos presentes no CV)
export const EVIDENCE = {
  ironlog: { kind: "project", label: "IRON.LOG" },
  codereview: { kind: "project", label: "Code Review AI" },
  crm: { kind: "project", label: "CRM de Vendas" },
  lumen: { kind: "project", label: "Lumen" },
  mercurio: { kind: "project", label: "Mercúrio" },
  watchhub: { kind: "project", label: "Watch-Hub" },
  portfolio: { kind: "project", label: "Portfólio" },
  publibus: { kind: "project", label: "PUBLI-BUS" },
  finanly: { kind: "project", label: "Finan.ly" },
  equinos: { kind: "project", label: "Equinos" },
  sistemapro: { kind: "project", label: "Sistema-PRO" },
  ifrsReact: { kind: "course", label: "IFRS · React", detail: "40 h · 100%" },
  ifrsNode: { kind: "course", label: "IFRS · Node.js", detail: "40 h · 97,5%" },
  ifrsHtml: { kind: "course", label: "IFRS · HTML5", detail: "40 h · 97,5%" },
  dioReact: { kind: "course", label: "DIO · AI React Front End" },
  aluraMobile: { kind: "course", label: "Alura · Mobile First" },
  aluraHtml: { kind: "course", label: "Alura · HTML/CSS" },
  uni: { kind: "course", label: "UniCesumar" },
};

// Projetos do currículo (descrições em i18n: skills.projects.<id>)
export const PROJECTS = ["publibus", "finanly", "crm", "equinos", "ironlog", "lumen", "sistemapro", "codereview", "mercurio", "watchhub", "portfolio"];

export const SKILLS = [
  // ── Linguagens
  { id: "js", name: "JavaScript (ES6+)", short: "JavaScript", cat: "languages", tier: "consolidated", Icon: SiJavascript, color: "#F7DF1E", evidence: ["lumen", "mercurio", "sistemapro", "watchhub", "crm", "portfolio", "codereview"] },
  { id: "ts", name: "TypeScript", short: "TypeScript", cat: "languages", tier: "practice", Icon: SiTypescript, color: "#3178C6", evidence: ["finanly", "publibus", "crm", "ironlog", "equinos"] },
  { id: "java", name: "Java", short: "Java", cat: "languages", tier: "learning", Icon: SiOpenjdk, color: "#f89820", evidence: ["uni", "ironlog"] },
  { id: "python", name: "Python", short: "Python", cat: "languages", tier: "practice", Icon: SiPython, color: "#3776AB", evidence: ["codereview"] },
  { id: "c", name: "C", short: "C", cat: "languages", tier: "learning", Icon: SiC, color: "#A8B9CC", evidence: ["uni"] },
  { id: "cpp", name: "C++", short: "C++", cat: "languages", tier: "learning", Icon: SiCplusplus, color: "#00599C", evidence: ["uni"] },

  // ── Front-end
  { id: "react", name: "React", short: "React", cat: "frontend", tier: "consolidated", Icon: SiReact, color: "#61DAFB", evidence: ["ifrsReact", "dioReact", "watchhub", "crm", "portfolio", "ironlog"] },
  { id: "html", name: "HTML5", short: "HTML5", cat: "frontend", tier: "consolidated", Icon: SiHtml5, color: "#E34F26", evidence: ["ifrsHtml", "aluraHtml", "lumen", "mercurio", "codereview"] },
  { id: "css", name: "CSS3", short: "CSS3", cat: "frontend", tier: "consolidated", Icon: SiCss, color: "#1572B6", evidence: ["aluraHtml", "lumen", "mercurio", "watchhub", "portfolio", "ironlog", "codereview"] },
  { id: "responsive", name: "Responsividade / Mobile First", short: "Responsividade", cat: "frontend", tier: "consolidated", Icon: Smartphone, color: "#38bdf8", evidence: ["aluraMobile", "ifrsHtml", "watchhub", "portfolio"] },
  { id: "tailwind", name: "Tailwind CSS", short: "Tailwind", cat: "frontend", tier: "practice", Icon: SiTailwindcss, color: "#38BDF8", evidence: ["finanly", "publibus", "equinos", "portfolio"] },
  { id: "vite", name: "Vite", short: "Vite", cat: "frontend", tier: "practice", Icon: SiVite, color: "#8B8FF7", evidence: ["crm", "portfolio", "ironlog"] },
  { id: "lucide", name: "Lucide React", short: "Lucide", cat: "frontend", tier: "practice", Icon: SiLucide, color: "#f87171", evidence: [] },
  { id: "tanstack", name: "TanStack Query", short: "TanStack Query", cat: "frontend", tier: "practice", Icon: SiReactquery, color: "#FF4154", evidence: ["ironlog"] },
  { id: "canvas", name: "Canvas 2D", short: "Canvas 2D", cat: "frontend", tier: "practice", Icon: Layers, color: "#fb923c", evidence: ["lumen"] },
  { id: "webgl", name: "WebGL2", short: "WebGL2", cat: "frontend", tier: "practice", Icon: SiWebgl, color: "#e11d48", evidence: ["lumen"] },
  { id: "glsl", name: "GLSL", short: "GLSL", cat: "frontend", tier: "practice", Icon: SiOpengl, color: "#5586A4", evidence: ["lumen"] },

  // ── Back-end
  { id: "node", name: "Node.js", short: "Node.js", cat: "backend", tier: "practice", Icon: SiNodedotjs, color: "#5FA04E", evidence: ["ifrsNode", "publibus", "finanly", "crm", "equinos"] },
  { id: "express", name: "Express.js", short: "Express", cat: "backend", tier: "practice", Icon: SiExpress, color: "#E5E7EB", evidence: ["publibus", "finanly", "crm", "equinos"] },
  { id: "springboot", name: "Spring Boot", short: "Spring Boot", cat: "backend", tier: "practice", Icon: SiSpringboot, color: "#6DB33F", evidence: ["ironlog", "uni"] },
  { id: "fastapi", name: "FastAPI", short: "FastAPI", cat: "backend", tier: "practice", Icon: SiFastapi, color: "#009688", evidence: ["codereview"] },
  { id: "auth", name: "Autenticação e sessões (Spring Security)", short: "Autenticação", cat: "backend", tier: "practice", Icon: SiSpringsecurity, color: "#6DB33F", evidence: ["ironlog"] },
  { id: "gemini", name: "Google Gemini (IA aplicada)", short: "Gemini", cat: "backend", tier: "practice", Icon: SiGooglegemini, color: "#8E75B2", evidence: ["codereview"] },
  { id: "rest", name: "APIs RESTful", short: "APIs REST", cat: "backend", tier: "practice", Icon: Network, color: "#34d399", evidence: ["ifrsNode", "publibus", "finanly", "crm", "ironlog", "codereview"] },

  // ── Dados
  { id: "pg", name: "PostgreSQL", short: "PostgreSQL", cat: "data", tier: "practice", Icon: SiPostgresql, color: "#4B8BBE", evidence: ["publibus", "finanly", "crm", "equinos", "uni", "ironlog"] },
  { id: "prisma", name: "Prisma ORM", short: "Prisma", cat: "data", tier: "practice", Icon: SiPrisma, color: "#5A67D8", evidence: ["publibus", "finanly", "crm", "equinos"] },
  { id: "modeling", name: "Modelagem e migrations", short: "Modelagem", cat: "data", tier: "practice", Icon: Database, color: "#a5b4fc", evidence: ["crm"] },
  { id: "flyway", name: "Flyway (migrations)", short: "Flyway", cat: "data", tier: "practice", Icon: SiFlyway, color: "#CC0200", evidence: ["ironlog"] },
  { id: "apiint", name: "Integração com APIs", short: "Integração APIs", cat: "data", tier: "practice", Icon: Workflow, color: "#a5b4fc", evidence: ["crm", "watchhub", "codereview"] },
  { id: "datamanip", name: "Manipulação de dados", short: "Manip. de dados", cat: "data", tier: "practice", Icon: Code2, color: "#a5b4fc", evidence: ["crm"] },

  // ── Ferramentas
  { id: "git", name: "Git", short: "Git", cat: "tools", tier: "practice", Icon: SiGit, color: "#F05033", evidence: [] },
  { id: "github", name: "GitHub", short: "GitHub", cat: "tools", tier: "practice", Icon: SiGithub, color: "#E5E7EB", evidence: [] },
  { id: "vscode", name: "VS Code", short: "VS Code", cat: "tools", tier: "practice", Icon: Terminal, color: "#38bdf8", evidence: [] },
  { id: "docker", name: "Docker Compose", short: "Docker", cat: "tools", tier: "practice", Icon: SiDocker, color: "#2496ED", evidence: ["ironlog"] },
  { id: "ghactions", name: "GitHub Actions (CI)", short: "GitHub Actions", cat: "tools", tier: "practice", Icon: SiGithubactions, color: "#2088FF", evidence: ["ironlog"] },
  { id: "testing", name: "Testes automatizados (Pytest / JUnit)", short: "Testes", cat: "tools", tier: "practice", Icon: SiPytest, color: "#0A9EDC", evidence: ["ironlog", "codereview"] },
  { id: "vercel", name: "Vercel (deploy)", short: "Vercel", cat: "tools", tier: "practice", Icon: SiVercel, color: "#E5E7EB", evidence: ["portfolio"] },
  { id: "figma", name: "Figma (básico)", short: "Figma", cat: "tools", tier: "learning", Icon: SiFigma, color: "#F24E1E", evidence: [] },
];

// Anel 3D de certificações — tudo do CV
export const CREDENTIALS = [
  { id: "ifrs-react", issuer: "IFRS · Aprenda Mais", title: "React: Single Page Applications Dinâmicas", hours: 40, score: 100, group: "ifrs" },
  { id: "ifrs-node", issuer: "IFRS · Aprenda Mais", title: "Node.js: Introdução ao Desenvolvimento de APIs Modernas", hours: 40, score: 97.5, group: "ifrs" },
  { id: "ifrs-html", issuer: "IFRS · Aprenda Mais", title: "HTML5: Fundamentos para Páginas Web Modernas", hours: 40, score: 97.5, group: "ifrs" },
  { id: "dio-react", issuer: "Santander Bootcamp (DIO)", title: "AI React Front End", group: "dio" },
  { id: "dio-ai", issuer: "Santander Bootcamp (DIO)", title: "Fundamentos da IA Moderna", group: "dio" },
  { id: "alura-mobile", issuer: "Alura", title: "Responsividade com Mobile First", group: "alura" },
  { id: "alura-html", issuer: "Alura", title: "Praticando HTML/CSS", group: "alura" },
];

export const GROUP_COLORS = { ifrs: "#34d399", dio: "#f472b6", alura: "#38bdf8" };

export const RECOGNITIONS = [
  { id: "r1", period: "1º bimestre de 2026", issued: "26/05/2026" },
  { id: "r2", period: "2º bimestre do 1º semestre de 2026", issued: "23/07/2026" },
];

export const DISCIPLINES = [
  "Lógica de Programação",
  "Programação Orientada a Objetos",
  "Estruturas de Dados",
  "Engenharia de Requisitos",
  "Banco de Dados",
  "Algoritmos",
  "Desenvolvimento de Aplicações Web",
];
