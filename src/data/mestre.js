// Conteúdo do Modo Mestre. Fotos: salve em src/assets/mestre/ com o nome do id
// (ex.: judo.jpg, 21km.jpg, goggins.jpg). Elas aparecem sozinhas.
const fotos = import.meta.glob("../assets/mestre/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" });
export const foto = (id) =>
  Object.entries(fotos).find(([p]) => p.split("/").pop().split(".")[0] === id)?.[1];

export const ABAS = [
  {
    id: "vitorias", pt: "Vitórias", en: "Wins",
    itens: [
      { id: "judo", nome: "Faixa marrom no judô", nomeEn: "Judo brown belt", txt: "Disciplina construída no tatame.", en: "Discipline built on the mat." },
      { id: "21km", nome: "Corrida de 21 km", nomeEn: "21 km run", txt: "Meia maratona: um passo de cada vez.", en: "Half marathon: one step at a time." },
    ],
  },
  {
    id: "inspiracoes", pt: "Inspirações", en: "Inspirations",
    itens: [
      { id: "cadar", nome: "Major Cadar", txt: "Uma das pessoas que me inspiram.", en: "One of the people who inspire me." },
      { id: "goggins", nome: "David Goggins", txt: "Ex-Navy SEAL e ultramaratonista.", en: "Former Navy SEAL and ultramarathoner." },
      { id: "arda", nome: "Arda Saatçi", txt: "Atleta de ultrarresistência.", en: "Ultra-endurance athlete." },
    ],
  },
  // Preencha: { id: "livro1", nome: "Título", txt: "Por que me marcou.", en: "Why it matters." }
  // A aba só aparece quando houver pelo menos um livro.
  { id: "livros", pt: "Livros", en: "Books", itens: [] },
];
