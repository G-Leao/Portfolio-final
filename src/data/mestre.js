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
    ["Filosofia|Philosophy", [
      ["Disciplina supera motivação.|Discipline beats motivation.", ""],
    ]],
    ["Princípios e valores|Principles and values", [
      ["Evoluir sempre, na vida e no trabalho.|Always grow, in life and work.", ""],
      ["Responder pelas minhas escolhas.|Own my choices.", ""],
      ["Não desistir só porque ficou difícil.|Don't quit just because it got hard.", ""],
      ["Valorizar quem caminha comigo.|Value those who walk with me.", ""],
      ["Construir minha independência e meu futuro.|Build my independence and future.", ""],
      ["Humildade para continuar aprendendo.|Stay humble and keep learning.", ""],
      ["Fazer o que precisa, mesmo sem motivação.|Do what must be done, motivated or not.", ""],
    ]],
    ["Frases que me representam|Words I live by", [
      ["Disciplina supera motivação|Discipline beats motivation", ""],
      ["Não preciso ser melhor que ninguém. Preciso ser melhor do que fui ontem.|I only need to be better than I was yesterday.", ""],
      ["O desconforto faz parte do crescimento.|Discomfort is part of growth.", ""],
      ["Construa uma vida da qual você tenha orgulho.|Build a life you're proud of.", ""],
    ]],
  ] },
  { id: "influences", grupos: [
    ["Inspirações|Inspirations", [
      ["David Goggins", "Disciplina, resiliência e superar os próprios limites.|Discipline, resilience and pushing past limits.", "goggins", "Don't stop when you're tired. Stop when you're done."],
      ["Major Cadar", "", "cadar", '“Teimosia e coragem.” “Quem é bom de desculpa não precisa ser bom em nada.”'],
      ["Arda Saatçi", "Atleta de ultrarresistência.|Ultra-endurance athlete.", "arda", 'Cada passo, não importa quão pequeno ou lento, encurta a distância até o objetivo.'],
      ["Togi", "", "togi", "Factually, I could."],
      ["Renato Garcia", "", "renato", "Seja rico daquilo que o dinheiro não compra."],
      ["Alfredo Neto, CEO Ironberg Brasil", "", "alfredo", "Ninguém chega longe sozinho; tenha a coragem de colocar do seu lado gente melhor que você, porque quem anda com os melhores acaba crescendo junto."],
      ["Joshiro Maruyama", "2× campeão mundial (2019, 2021)|2× World Champion (2019, 2021)", "maruyama"],
      ["Shohei Ono", "2× campeão olímpico (2016, 2021) e 3× campeão mundial (2013, 2015, 2019)|2× Olympic Champion (2016, 2021) and 3× World Champion (2013, 2015, 2019)", "ono"],
      ["Cristiano Ronaldo", "Superou dificuldades desde cedo, tornando-se referência mundial através da disciplina, ambição, dedicação e busca incansável pela excelência.|He overcame hardship from an early age, becoming a worldwide reference through discipline, ambition, dedication and a relentless pursuit of excellence.", "cristiano"],
      ["Christian Bale", "Começou a atuar ainda criança e construiu uma carreira reconhecida mundialmente pela dedicação, disciplina e capacidade de transformação em seus personagens.|He started acting as a child and built a career recognized worldwide for his dedication, discipline and ability to transform into his characters.", "bale"],
      ["Jensen Ackles", "Ator conhecido por sua versatilidade, dedicação à atuação e interpretação marcante de Dean Winchester.|Actor known for his versatility, dedication to acting and his striking portrayal of Dean Winchester.", "ackles"],
      ["Batman", "Símbolo de disciplina, inteligência, resiliência e determinação. Transformou suas limitações em força através de treinamento, estratégia e preparação incansável.|A symbol of discipline, intelligence, resilience and determination. He turned his limitations into strength through training, strategy and relentless preparation.", "batman"],
    ]],
  ] },
  { id: "achievements", grupos: [
    ["Conquistas|Wins", [
      ["Faixa marrom no judô|Judo brown belt", "", "judo"],
      ["21 km de corrida|21 km run", "", "21km"],
    ]],
    ["Evolução esportiva|Athletic progress", [
      ["Judô até a faixa marrom.|Judo up to brown belt.", ""],
      ["Corridas e mais resistência física.|Races and more endurance.", ""],
      ["5 km em cerca de 25 minutos.|5 km in about 25 minutes.", ""],
      ["Barras e peso corporal como complemento.|Pull-ups and bodyweight training.", ""],
    ]],
    ["Vitórias pessoais|Personal wins", [
      ["Conciliar trabalho, faculdade e evolução pessoal.|Balancing work, college and personal growth.", ""],
      ["Evoluir na programação com outras responsabilidades.|Growing as a programmer alongside other duties.", ""],
      ["Transformar ideias em aplicações que funcionam.|Turning ideas into working apps.", ""],
      ["Seguir buscando evolução nas dificuldades.|Keeping at it through hard times.", ""],
    ]],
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
    ["Dificuldades superadas|Hardships overcome", [
      ["Conciliar trabalho, faculdade e objetivos.|Balancing work, college and goals.", ""],
      ["Enfrentar problemas técnicos nos projetos.|Facing technical problems in projects.", ""],
      ["Aprender o novo mesmo quando parece complicado.|Learning new tech even when it feels hard.", ""],
    ]],
    ["Momentos de superação|Breakthroughs", [
      ["Chegar à faixa marrom no judô.|Reaching judo brown belt.", ""],
      ["Completar desafios de longa distância.|Finishing long-distance challenges.", ""],
      ["Persistir nos meus próprios projetos.|Sticking with my own projects.", ""],
    ]],
    ["Lições|Lessons", [
      ["Evolução exige constância.|Growth takes consistency.", ""],
      ["Nem todo progresso aparece de imediato.|Not all progress shows right away.", ""],
      ["Disciplina vale mais que esperar motivação.|Discipline over waiting for motivation.", ""],
      ["Errar faz parte de aprender.|Mistakes are part of learning.", ""],
      ["O grande se constrói com pequenas ações repetidas.|Big goals are built from small repeated actions.", ""],
    ]],
  ] },
  { id: "projects", grupos: [
    ["Minha evolução|My evolution", [
      ["IRON.LOG", "Disciplina virando sistema, com backend em Java.|Discipline as a system, with a Java backend."],
      ["PUBLI-BUS", "Gestão full stack com banco de dados e autenticação.|Full stack management with database and auth."],
      ["CRM de Vendas", "Full stack com Prisma, autenticação e análises.|Full stack with Prisma, auth and analytics."],
      ["Code Review AI", "Análise de código com IA e login do GitHub.|AI code review with GitHub login."],
      ["Advocacia", "Site no ar para um escritório real.|Live site for a real law firm."],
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
