import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { User } from '../types/user';
import { getStoredUser, saveUser } from '../utils/userStorage';
import './ProfilePage.css';

function formatarData(dataIso: string) {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'long'
    }).format(new Date(dataIso));
  } catch {
    return dataIso;
  }
}

export function ProfilePage() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState<User | null>(() => getStoredUser());
  const [alerta, setAlerta] = useState<string | null>(null);

  useEffect(() => {
    saveUser(usuario);
  }, [usuario]);

  const avatarConteudo = useMemo(() => {
    if (usuario?.avatarUrl) {
      return <img src={usuario.avatarUrl} alt={usuario.nome} />;
    }

    if (usuario?.nome) {
      return <span>{usuario.nome.charAt(0).toUpperCase()}</span>;
    }

    return <span>🌈</span>;
  }, [usuario]);

  const handleEncerrarSessao = () => {
    setUsuario(null);
    setAlerta('Sessão encerrada neste dispositivo. Você pode criar ou entrar em outra conta.');
  };

  return (
    <section className="profile-page page">
      <header className="profile-page__header">
        <div className="profile-page__avatar" aria-hidden="true">
          {avatarConteudo}
        </div>
        <div className="profile-page__headline">
          <h1 className="page__title">{usuario ? `Olá, ${usuario.nome}` : 'Crie sua conta Prism'}</h1>
          <p className="page__subtitle">
            {usuario
              ? usuario.email
              : 'Salve lugares seguros, acompanhe avaliações da comunidade e personalize suas recomendações.'}
          </p>
          {usuario?.pronome ? <span className="profile-page__pronome">Pronome: {usuario.pronome}</span> : null}
        </div>
      </header>

      {alerta ? (
        <div className="profile-page__alert" role="status">
          {alerta}
          <button type="button" onClick={() => setAlerta(null)} aria-label="Dispensar alerta">
            ✕
          </button>
        </div>
      ) : null}

      {usuario ? (
        <article className="profile-page__card profile-page__card--account">
          <header>
            <h2>Minha conta</h2>
            <span>ID: {usuario._id}</span>
          </header>
          <ul>
            <li>
              <strong>E-mail:</strong> {usuario.email}
            </li>
            {usuario.pronome ? (
              <li>
                <strong>Pronome:</strong> {usuario.pronome}
              </li>
            ) : null}
            <li>
              <strong>Criado em:</strong> {formatarData(usuario.criadoEm)}
            </li>
          </ul>
          <div className="profile-page__actions">
            <button type="button" className="btn-secondary" onClick={handleEncerrarSessao}>
              Encerrar sessão local
            </button>
          </div>
        </article>
      ) : (
        <article className="profile-page__card profile-page__card--highlight">
          <h2>Comece criando sua conta</h2>
          <p>
            Com uma conta Prism você pode favoritar espaços seguros, deixar avaliações e ajudar outras pessoas da
            comunidade LGBTQIAP+ a encontrarem locais acolhedores.
          </p>
          <div className="profile-page__actions">
            <button type="button" className="btn-primary" onClick={() => navigate('/criar-conta')}>
              Criar conta agora
            </button>
            <button type="button" className="btn-secondary" onClick={() => navigate('/entrar')}>
              Já tenho conta
            </button>
          </div>
        </article>
      )}

      <article className="profile-page__card">
        <h2>Benefícios da conta Prism</h2>
        <ul className="profile-page__benefits">
          <li>
            <span role="img" aria-label="Estrela">
              ⭐
            </span>
            Avalie lugares seguros e destaque os recursos inclusivos que encontrou.
          </li>
          <li>
            <span role="img" aria-label="Coração">
              💜
            </span>
            Salve seus espaços preferidos e receba recomendações personalizadas.
          </li>
          <li>
            <span role="img" aria-label="Mapa">
              🗺️
            </span>
            Acompanhe novas indicações da comunidade nas regiões que você mais frequenta.
          </li>
        </ul>
      </article>
    </section>
  );
}
