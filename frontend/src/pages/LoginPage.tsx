import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, type Resolver } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Eye, EyeOff, Facebook, Mail, ShieldCheck } from 'lucide-react';
import './AuthFormPage.css';
import { autenticarUsuario } from '../services/userApi';
import { saveUser } from '../utils/userStorage';

const schema = z.object({
  email: z.string().email('Informe um e-mail válido.'),
  senha: z.string().min(1, 'Informe sua senha.')
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const navigate = useNavigate();
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as Resolver<FormValues>,
    defaultValues: {
      email: '',
      senha: ''
    }
  });

  const mensagensErro = useMemo(() => {
    return Object.values(errors)
      .map((erro) => erro?.message)
      .filter(Boolean)
      .join(' • ');
  }, [errors]);

  const onSubmit = handleSubmit(async (values) => {
    setErroEnvio(null);
    setSucesso(null);

    try {
      const usuario = await autenticarUsuario({
        email: values.email.trim(),
        senha: values.senha
      });

      saveUser(usuario);
      setSucesso(`Bem-vinde de volta, ${usuario.nome}!`);

      setTimeout(() => {
        navigate('/app', { replace: true });
      }, 600);
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Não foi possível entrar agora.';
      setErroEnvio(mensagem);
    }
  });

  return (
    <main className="auth-screen">
      <div className="auth-screen__container">
        <header className="auth-screen__header">
          <button
            type="button"
            className="auth-screen__back"
            onClick={() => navigate('/')}
            aria-label="Voltar para a tela inicial"
          >
            <ArrowLeft size={20} /> Voltar
          </button>
          <div>
            <h1 className="auth-screen__title">Bem-vindo de volta!</h1>
            <p className="auth-screen__subtitle">
              Entre com suas credenciais para continuar explorando espaços seguros.
            </p>
          </div>
        </header>

        <section className="auth-screen__social">
          <button type="button" className="auth-screen__social-button auth-screen__social-button--facebook">
            <Facebook size={20} /> Continuar com Facebook
          </button>
          <button type="button" className="auth-screen__social-button auth-screen__social-button--google">
            <Mail size={20} /> Continuar com Google
          </button>
        </section>

        <p className="auth-screen__divider">ou entre com seu e-mail</p>

        {mensagensErro ? <p className="auth-screen__error">{mensagensErro}</p> : null}
        {erroEnvio ? <p className="auth-screen__error">{erroEnvio}</p> : null}
        {sucesso ? (
          <p className="auth-screen__success">
            <ShieldCheck size={18} /> {sucesso}
          </p>
        ) : null}

        <form onSubmit={onSubmit}>
          <label>
            Endereço de e-mail
            <input type="email" placeholder="nome@email.com" {...register('email')} />
          </label>

          <label className="auth-screen__password-field">
            Senha
            <input type={mostrarSenha ? 'text' : 'password'} placeholder="Sua senha" {...register('senha')} />
            <button
              type="button"
              className="auth-screen__password-toggle"
              onClick={() => setMostrarSenha((prev) => !prev)}
              aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </label>

          <div className="auth-screen__links-row">
            <button
              type="button"
              className="auth-screen__text-button"
              onClick={() => setErroEnvio('Recuperação de senha ainda não disponível.')}
              aria-label="Fluxo de recuperação em desenvolvimento"
            >
              Esqueceu a senha?
            </button>
          </div>

          <button type="submit" className="auth-screen__submit" disabled={isSubmitting}>
            Entrar
          </button>
        </form>

        <p className="auth-screen__link">
          Ainda não tem conta? <Link to="/criar-conta">Inscreva-se</Link>
        </p>
      </div>
    </main>
  );
}
