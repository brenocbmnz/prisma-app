import './HomePage.css';

export function HomePage() {
  return (
    <section className="page">
      <header className="page__header">
        <div>
          <span className="page__suptitle">Placeholder Maps</span>
          <h1 className="page__title">Olá, Usuário 👋</h1>
          <p className="page__subtitle">Esperamos que você tenha um bom dia carregado de diversidade.</p>
        </div>
      </header>
      <div className="card card--gradient hero-card">
        <div>
          <h2>Explore o Mapa Kindred</h2>
          <p>Encontre espaços seguros perto de você.</p>
        </div>
        <button type="button" className="pill-button pill-button--ghost">Começar</button>
      </div>
    </section>
  );
}
