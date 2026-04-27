import { z } from 'zod';

export const criarUsuarioSchema = z.object({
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
    .min(8, 'A senha precisa ter pelo menos 8 caracteres.')
    .max(128, 'Senha muito longa.'),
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
});

export type CriarUsuarioDTO = z.infer<typeof criarUsuarioSchema>;

export const loginUsuarioSchema = z.object({
  email: z.string().email('E-mail inválido.'),
  senha: z.string().min(1, 'Informe sua senha.')
});

export type LoginUsuarioDTO = z.infer<typeof loginUsuarioSchema>;
