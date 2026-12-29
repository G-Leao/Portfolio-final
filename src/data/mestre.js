import { FOTO_FABIANE } from "./fabiane-foto.js";
import { FOTOS_INSPIRACOES } from "./inspiracoes-fotos.js";
import { FOTOS_JUDO } from "./judo-fotos.js";

// Hidden Archive. Cada item: [título, texto, idFoto?]; título e texto podem ser "pt|en".
// Fotos em src/assets/mestre/<idFoto>.jpg. Grupo vazio aparece como "arquivo selado".
const fotos = import.meta.glob("../assets/mestre/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" });
export const foto = (id) =>
  Object.entries(fotos).find(([p]) => p.split("/").pop().split(".")[0] === id)?.[1] ??
  (id === "fabiane" ? FOTO_FABIANE : FOTOS_INSPIRACOES[id] ?? FOTOS_JUDO[id]);
export const tr = (s = "", en) => s.split("|")[en ? 1 : 0] ?? s;

export const ARQUIVO = [
  { id: "identity", grupos: [
    ["Filosofia|Philosophy", [["Disciplina supera motivação|Discipline beats motivation", ""]]],
    ["Princípios e valores|Principles and values", []],
    ["Frases que me representam|Words I live by", []],
  ] },
  { id: "influences", grupos: [
    ["Inspirações|Inspirations", [
      ["David Goggins", "Ex-Navy SEAL e ultramaratonista.|Former Navy SEAL and ultramarathoner.", "goggins"],
      ["Major Cadar", "", "cadar"],
      ["Arda Saatçi", "Atleta de ultrarresistência.|Ultra-endurance athlete.", "arda"],
    ]],
    ["Livros que li|Books I read", []],
    ["Quero ler|To read", []],
    ["Aprendizados marcantes|Key lessons", []],
  ] },
  { id: "achievements", grupos: [
    ["Conquistas|Wins", [
      ["Faixa marrom no judô|Judo brown belt", "", "judo"],
      ["21 km de corrida|21 km run", "", "21km"],
    ]],
    ["Evolução esportiva|Athletic progress", []],
    ["Vitórias pessoais|Personal wins", []],
  ] },
  { id: "judo", grupos: [
    ["Amigos|Friends", [
      ["Depois do treino|After training", "", "judo-amigos-treino"],
      ["A equipe|The team", "", "judo-amigos-equipe"],
      ["Faixas marrons|Brown belts", "", "judo-amigos-faixas"],
    ]],
    ["Família|Family", [
      ["Ao meu lado|By my side", "", "judo-familia-lado"],
      ["Minha base|My foundation", "", "judo-familia-base"],
    ]],
  ] },
  { id: "battles", grupos: [
    ["Dificuldades superadas|Hardships overcome", []],
    ["Momentos de superação|Breakthroughs", []],
    ["Lições|Lessons", []],
  ] },
  { id: "projects", grupos: [
    ["Minha evolução|My evolution", [
      ["Advocacia", "Site no ar para um escritório real.|Live site for a real law firm."],
      ["PUBLI-BUS", "Full stack: React, Express, Prisma e PostgreSQL.|Full stack: React, Express, Prisma and PostgreSQL."],
      ["Finan.ly", "Projeto de finanças publicado.|Published finance project."],
      ["Code Review AI", "Análise de código com IA e login do GitHub.|AI code review with GitHub login."],
      ["IRON.LOG", "Disciplina virando sistema: missões, XP e treinos.|Discipline as a system: missions, XP and training."],
    ]],
  ] },
  { id: "fabiane", especial: true, grupos: [] },
  { id: "future", grupos: [
    ["Próximas batalhas|Next battles", [
      ["Faixa preta no judô|Judo black belt", ""],
      ["5 km abaixo de 20 minutos|5 km under 20 minutes", ""],
      ["Carreira internacional em tecnologia|International tech career", ""],
      ["Empreender|Build my own business", ""],
    ]],
  ] },
];
