import { useMemo, useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from './Modal';
import { criarUsuario } from '../services/userApi';
import type { User } from '../types/user';

const schema = z
  .object({
    nome: z
      .string()
      .min(2, 'Informe pelo menos 2 caracteres.')
      .max(120, 'Nome muito longo.'),
    email: z
      .string()
      .email('E-mail inválido.')
      .max(180, 'E-mail muito longo.'),
    senha: z
      .string()
      .min(8, 'Use pelo menos 8 caracteres.'),
    confirmarSenha: z
      .string()
      .min(8, 'Use pelo menos 8 caracteres.'),
    pronome: z
      .string()
      .max(60, 'Pronome muito longo.')
      .optional()
      .transform((value) => value?.trim() || undefined),
    avatarUrl: z
      .string()
      .url('Informe uma URL válida.')
      .max(255, 'URL muito longa.')
      .optional()
  })
  .refine((dados) => dados.senha === dados.confirmarSenha, {
    message: 'As senhas precisam ser iguais.',
    path: ['confirmarSenha']
  });

type FormValues = z.infer<typeof schema>;

interface UserSignupModalProps {
  aberto: boolean;
  onClose: () => void;
  onSucesso: (usuario: User) => void;
}

export function UserSignupModal({ aberto, onClose, onSucesso }: UserSignupModalProps) {
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);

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
      pronome: '',
      avatarUrl: ''
    }
  });

  const mensagensErro = useMemo(() => {
    return Object.values(errors)
      .map((erro) => erro?.message)
      .filter(Boolean)
      .join(' • ');
  }, [errors]);

  const submit = handleSubmit(async (values) => {
    try {
      setErroEnvio(null);
      const usuario = await criarUsuario({
        nome: values.nome,
        email: values.email,
        senha: values.senha,
        pronome: values.pronome,
        avatarUrl: values.avatarUrl
      });

      onSucesso(usuario);
      reset();
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Não foi possível criar sua conta agora.';
      setErroEnvio(mensagem);
      return;
    }

    onClose();
  });

  return (
    <Modal
      aberto={aberto}
      onClose={() => {
        if (!isSubmitting) {
          onClose();
        }
      }}
      titulo="Criar conta Prism"
      descricao="Cadastre-se para salvar lugares seguros e compartilhar suas experiências."
    >
      <form className="form" onSubmit={submit}>
        <label>
          <span>Seu nome</span>
          <input type="text" placeholder="Como devemos te chamar?" {...register('nome')} />
        </label>

        <label>
          <span>E-mail</span>
          <input type="email" placeholder="nome@email.com" {...register('email')} />
        </label>

        <label>
          <span>Senha</span>
          <input type="password" placeholder="Mínimo de 8 caracteres" {...register('senha')} />
        </label>

        <label>
          <span>Confirmar senha</span>
          <input type="password" placeholder="Repita a senha" {...register('confirmarSenha')} />
        </label>

        <label>
          <span>Pronome (opcional)</span>
          <input type="text" placeholder="Ela / Dele / Elu" {...register('pronome')} />
        </label>

        <label>
          <span>Foto de perfil (URL opcional)</span>
          <input type="url" placeholder="https://" {...register('avatarUrl')} />
        </label>

        {mensagensErro ? <p className="form__errors">{mensagensErro}</p> : null}
        {erroEnvio ? <p className="form__errors">{erroEnvio}</p> : null}

        <footer className="form__footer">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Enviando…' : 'Criar conta'}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
