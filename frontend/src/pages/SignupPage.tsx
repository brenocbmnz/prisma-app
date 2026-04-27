import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, type Resolver } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Eye, EyeOff, Facebook, Mail, ShieldCheck } from 'lucide-react';
import './AuthFormPage.css';
import { criarUsuario } from '../services/userApi';
import { saveUser } from '../utils/userStorage';

const schema = z
  .object({
    nome: z.string().min(2, 'Informe pelo menos 2 caracteres.'),
    email: z.string().email('Informe um e-mail válido.'),
    senha: z.string().min(8, 'Use pelo menos 8 caracteres.'),
    confirmarSenha: z.string().min(8, 'Repita a senha.'),
    aceitarPoliticas: z
      .boolean()
      .refine((valor) => valor === true, 'É necessário aceitar as políticas de privacidade.')
  })
  .refine((dados) => dados.senha === dados.confirmarSenha, {
    message: 'As senhas precisam ser iguais.',
    path: ['confirmarSenha']
  });

type FormValues = z.infer<typeof schema>;

export function SignupPage() {
  const navigate = useNavigate();
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as Resolver<FormValues>,
    defaultValues: {
      nome: '',
      email: '',
      senha: '',
      confirmarSenha: '',
      aceitarPoliticas: false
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
      const usuario = await criarUsuario({
        nome: values.nome,
        email: values.email,
        senha: values.senha
      });

      saveUser(usuario);
      setSucesso('Conta criada com sucesso! Vamos personalizar sua experiência.');
      reset({
        nome: '',
        email: '',
        senha: '',
        confirmarSenha: '',
        aceitarPoliticas: false
      });

      setTimeout(() => {
        navigate('/app', { replace: true });
      }, 800);
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Não foi possível criar sua conta agora.';
      setErroEnvio(mensagem);
    }
  });

  return (
    <main className="auth-screen">
      <div className="auth-screen__container">
        <header className="auth-screen__header">
          <button type="button" className="auth-screen__back" onClick={() => navigate('/')}
            aria-label="Voltar para a tela inicial">
            <ArrowLeft size={20} /> Voltar
          </button>
          <div>
            <h1 className="auth-screen__title">Crie sua conta</h1>
            <p className="auth-screen__subtitle">
              Em poucos passos você começa a salvar lugares seguros e compartilhar experiências com a comunidade.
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

        <p className="auth-screen__divider">ou usar seu e-mail</p>

        {mensagensErro ? <p className="auth-screen__error">{mensagensErro}</p> : null}
        {erroEnvio ? <p className="auth-screen__error">{erroEnvio}</p> : null}
        {sucesso ? (
          <p className="auth-screen__success">
            <ShieldCheck size={18} /> {sucesso}
          </p>
        ) : null}

        <form onSubmit={onSubmit}>
          <label>
            Usuário
            <input type="text" placeholder="Como devemos te chamar?" {...register('nome')} />
          </label>

          <label>
            E-mail
            <input type="email" placeholder="usuario@email.com" {...register('email')} />
          </label>

          <label className="auth-screen__password-field">
            Senha
            <input type={mostrarSenha ? 'text' : 'password'} placeholder="Crie uma senha" {...register('senha')} />
            <button
              type="button"
              className="auth-screen__password-toggle"
              onClick={() => setMostrarSenha((prev) => !prev)}
              aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </label>

          <label>
            Confirmar senha
            <input type={mostrarSenha ? 'text' : 'password'} placeholder="Repita a senha" {...register('confirmarSenha')} />
          </label>

          <label className="auth-screen__checkbox">
            <input type="checkbox" {...register('aceitarPoliticas')} />
            Eu concordo com as políticas de privacidade
          </label>

          <button type="submit" className="auth-screen__submit" disabled={isSubmitting}>
            Criar conta
          </button>
        </form>

        <p className="auth-screen__link">
          Já tem uma conta? <Link to="/entrar">Entre aqui</Link>
        </p>
      </div>
    </main>
  );
}
