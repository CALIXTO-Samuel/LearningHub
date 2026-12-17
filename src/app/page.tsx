const areas = [
  {
    number: "01",
    title: "Organizar",
    description: "Planeje tarefas, avaliações e seu tempo de estudo.",
    status: "Em planejamento",
  },
  {
    number: "02",
    title: "Aprender",
    description: "Estude com explicações, materiais e orientação passo a passo.",
    status: "Em planejamento",
  },
  {
    number: "03",
    title: "Praticar",
    description: "Resolva atividades e desafios ajustados às habilidades.",
    status: "Em planejamento",
  },
  {
    number: "04",
    title: "Acompanhar",
    description: "Entenda seus avanços, dificuldades e próximos passos.",
    status: "Em planejamento",
  },
];

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="LearningHub início">
          <span className="brand-mark">L</span>
          <span>learning<span className="brand-light">hub</span></span>
        </a>
        <span className="topbar-note">AMBIENTE DE APRENDIZAGEM</span>
      </header>

      <section className="hero">
        <div className="eyebrow"><span className="eyebrow-dot" /> UM ESPAÇO, TODO O SEU APRENDIZADO</div>
        <h1>Aprender com<br /><span>direção e propósito.</span></h1>
        <p className="intro">
          Organize seus estudos, compreenda cada assunto, pratique no seu ritmo
          e acompanhe o que realmente está aprendendo.
        </p>
        <div className="hero-meta">
          <span>9º ano</span><i /> <span>Ensino Médio</span><i /> <span>Aprendizagem contínua</span>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">SUA JORNADA</p>
            <h2>Do planejamento ao domínio.</h2>
          </div>
          <span className="section-count">04 ÁREAS</span>
        </div>
        <div className="areas-grid">
          {areas.map((area) => (
            <article className="area-card" key={area.number}>
              <div className="area-top"><span>{area.number}</span><span className="area-arrow">↗</span></div>
              <h3>{area.title}</h3>
              <p>{area.description}</p>
              <div className="area-status"><span />{area.status}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="note">
        <div className="note-symbol">✳</div>
        <div>
          <h2>Um sistema que conecta as etapas.</h2>
          <p>O que você estuda, pratica e revisa alimenta um único histórico de aprendizagem. Assim, suas próximas atividades fazem sentido para o seu progresso.</p>
        </div>
      </section>

      <footer className="footer">
        <span>LEARNINGHUB</span>
        <span>VERSÃO 0.1.0 · FUNDAÇÃO DO PROJETO</span>
      </footer>
    </main>
  );
}
