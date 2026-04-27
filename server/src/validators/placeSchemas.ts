import { z } from 'zod';

export const amenidadesPermitidas = [
  'banheiro_genero_neutro',
  'treinamento_pronomes',
  'apoio_trans',
  'acessibilidade',
  'seguranca',
  'wifi_gratuito',
  'pet_friendly',
  'outros'
] as const;

export const amenidadeEnum = z.enum(amenidadesPermitidas);

export const criarLugarSchema = z.object({
  nome: z.string().min(3, 'Informe um nome com pelo menos 3 caracteres.'),
  descricao: z.string().max(500).optional(),
  categoria: z.enum(['cafe', 'bar', 'saude', 'educacao', 'cultura', 'servico', 'outro']),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  endereco: z.string().max(255).optional(),
  contato: z.string().max(255).optional(),
  amenidades: z.array(amenidadeEnum).max(10).optional().default([])
});

export const atualizarLugarSchema = criarLugarSchema.partial();

export const criarAvaliacaoSchema = z.object({
  nota: z.number().int().min(1).max(5),
  comentario: z.string().max(500).optional(),
  marcadores: z.array(amenidadeEnum).max(10).optional().default([])
});

export const filtroLugarSchema = z.object({
  categoria: z.string().optional(),
  notaMinima: z.coerce.number().min(1).max(5).optional(),
  amenidades: z
    .union([
      z.array(z.string()),
      z.string()
    ])
    .optional(),
  busca: z.string().trim().min(1).optional(),
  latitudeMin: z.coerce.number().min(-90).max(90).optional(),
  latitudeMax: z.coerce.number().min(-90).max(90).optional(),
  longitudeMin: z.coerce.number().min(-180).max(180).optional(),
  longitudeMax: z.coerce.number().min(-180).max(180).optional()
});

export const googlePlacesFiltroSchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  raio: z.coerce.number().min(50).max(50000).optional().default(1500),
  palavraChave: z.string().trim().min(1).optional(),
  tipo: z.string().trim().min(1).optional()
});

export type CriarLugarDTO = z.infer<typeof criarLugarSchema>;
export type AtualizarLugarDTO = z.infer<typeof atualizarLugarSchema>;
export type CriarAvaliacaoDTO = z.infer<typeof criarAvaliacaoSchema>;
export type GooglePlacesFiltroDTO = z.infer<typeof googlePlacesFiltroSchema>;
