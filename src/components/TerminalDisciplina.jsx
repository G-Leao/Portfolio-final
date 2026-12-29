import { useState } from "react";

const assinar = (autor, frases) => frases.map((f) => [f, autor]);
const FRASES = [
  ...assinar("David Goggins", [
    "Don't stop when you're tired. Stop when you're done.", "Stay hard.", "Be uncommon amongst uncommon people.", "Nobody cares. Work harder.", "Most of us are living at about 40% of our capability.",
    "Tudo na vida é um jogo mental! Sempre que somos tragados pelos dramas da vida, tanto os grandes quanto os pequenos, esquecemos que, por pior que a dor se torne, tudo que é ruim tem um fim.",
    "Porque, quando somos humildes o suficiente para entendermos que nunca saberemos tudo, toda lição que aprendemos só nos torna mais ávidos por aprender mais, e isso nos coloca em um caminho que garante que vamos crescer até morrer.",
    "O crescimento contínuo surge apenas quando estamos dispostos a ser humildes. #NeverFinished #TrainedHumility",
  ]),
  ...assinar("Major Cadar", ["Teimosia e coragem.", "Quem é bom de desculpa não precisa ser bom em nada."]),
  ...assinar("Arda Saatçi", ["Cada passo, não importa quão pequeno ou lento, encurta a distância até o objetivo."]),
  ...assinar("Togi", ["Factually, I could."]),
  ...assinar("Renato Garcia", ["Seja rico daquilo que o dinheiro não compra."]),
  // Sem assinatura até confirmar a fonte. Para assinar, mova para o autor acima.
  ...assinar("", [
    "You are in danger of living a life so comfortable and soft.", "The only way to grow is to suffer.",
    "Teimosia é continuar quando todo mundo já desistiu.", "Suba sua montanha, filho. Puxe essa corda até o topo e só pare quando chegar lá.", "A disciplina vence a vontade.", "Não existe conquista sem sacrifício.", "A missão só termina quando é cumprida.", "A fraqueza não pode decidir o seu destino.",
    "Never forget where you started.", "Stay humble, but never stop dreaming.", "Believe in yourself, even when nobody else does.", "Your story is yours to write.", "Turn your dreams into goals and your goals into reality.",
    "Your limits are often just excuses in disguise.", "Be stronger than your excuses.", "Consistency is a decision, not a feeling.", "Every day is another opportunity to prove yourself.", "Do it for the person you're becoming.",
    "The only limit is the one you accept.", "Keep going when it gets uncomfortable.", "Dream big. Work harder.", "Your body can do more than your mind believes.", "One more step. One more day. One more victory.", "Pain is temporary. Regret lasts longer.",
    "A constância constrói aquilo que a motivação não consegue.", "Faça o que precisa ser feito, mesmo sem vontade.", "O resultado é consequência da dedicação diária.",
  ]),
  // Almeida, edição antiga (domínio público)
  ["Esforça-te, e tem bom ânimo; não pasmes, nem te espantes: porque o Senhor teu Deus é contigo, por onde quer que andares.", "Josué 1:9"],
  ["Posso todas as coisas em Cristo que me fortalece.", "Filipenses 4:13"],
  ["Os que esperam no Senhor renovarão as forças, subirão com asas como águias; correrão, e não se cansarão; caminharão, e não se fatigarão.", "Isaías 40:31"],
  ["O Senhor é o meu pastor, nada me faltará.", "Salmos 23:1"],
  ["Confia do Senhor as tuas obras, e teus pensamentos serão estabelecidos.", "Provérbios 16:3"],
];

export default function TerminalDisciplina({ aberto, aoFechar, en }) {
  const [i, setI] = useState(0);
  if (!aberto) return null;
  const [frase, autor] = FRASES[i];
  const passar = (d) => setI((n) => (n + d + FRASES.length) % FRASES.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={en ? "Discipline terminal" : "Terminal Disciplina"}
      className="disc"
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") aoFechar();
        if (e.key === "ArrowRight") passar(1);
        if (e.key === "ArrowLeft") passar(-1);
      }}
    >
      <header>
        <span>leao@disciplina:~$</span>
        <button type="button" onClick={aoFechar}>{en ? "Exit" : "Sair"}</button>
      </header>
      <button type="button" autoFocus className="disc-frase" onClick={() => passar(1)}>
        <q key={i}>{frase}</q>
        {autor && <cite>{autor}</cite>}
      </button>
      <footer>
        <button type="button" onClick={() => passar(-1)}>{en ? "Previous" : "Anterior"}</button>
        <span>{i + 1}/{FRASES.length}</span>
        <button type="button" onClick={() => passar(1)}>{en ? "Next" : "Próxima"}</button>
      </footer>
    </div>
  );
}
