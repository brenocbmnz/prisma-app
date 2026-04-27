import { useNavigate } from 'react-router-dom';
import './AuthLandingPage.css';
import frogPoster from '/design/Green Cute Pride Month Poster.png';

export function AuthLandingPage() {
  const navigate = useNavigate();

  return (
    <main className="auth-landing">
      <section className="auth-landing__illustration">
        <img src={frogPoster} alt="Ilustração de um sapo segurando um coração com as cores do orgulho." />
      </section>

      <section className="auth-landing__content">
        <div className="auth-landing__branding">
          <span className="auth-landing__badge">Placeholder</span>
          <span className="auth-landing__badge">Maps</span>
        </div>

        <h1 className="auth-landing__title">Ache o seu espaço</h1>
        <p className="auth-landing__subtitle">
          Junte-se a várias pessoas para tornar o mundo mais inclusivo e seguro.
        </p>

        <div className="auth-landing__actions">
          <button type="button" className="auth-landing__primary" onClick={() => navigate('/criar-conta')}>
            Inscrever-se
          </button>
          <button type="button" className="auth-landing__secondary" onClick={() => navigate('/entrar')}>
            Já tem uma conta? Entre aqui
          </button>
        </div>
      </section>
    </main>
  );
}
