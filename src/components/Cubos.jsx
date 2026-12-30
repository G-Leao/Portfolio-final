// Cubos 3D em lugar fixo, girando. Com `grade`, quadrados da grade de 64px se mexem.
const POSICOES = [[6, 14, 56], [84, 10, 38], [91, 56, 68], [10, 70, 40], [46, 84, 30], [68, 30, 24]];

export default function Cubos({ grade = false }) {
  return (
    <div className={grade ? "cubos cubos-fundo" : "cubos"} aria-hidden="true">
      {grade &&
        Array.from({ length: 36 }, (_, n) => (
          <span key={n} className="celula" style={{ left: ((n * 7) % 30) * 64, top: ((n * 5) % 14) * 64, animationDelay: `-${(n * 0.7) % 6}s` }} />
        ))}
      {POSICOES.map(([x, y, t], n) => (
        <div key={n} className="cubo" style={{ left: `${x}%`, top: `${y}%`, "--t": `${t}px`, animationDuration: `${9 + n * 2}s` }}>
          {Array.from({ length: 6 }, (_, f) => <i key={f} />)}
        </div>
      ))}
    </div>
  );
}
