import {
  Schema,
  model,
  type HydratedDocument,
  type InferSchemaType
} from 'mongoose';

const AmenidadesPermitidas = [
  'banheiro_genero_neutro',
  'treinamento_pronomes',
  'apoio_trans',
  'acessibilidade',
  'seguranca',
  'wifi_gratuito',
  'pet_friendly',
  'outros'
] as const;

const placeSchema = new Schema(
  {
    nome: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120
    },
    descricao: {
      type: String,
      trim: true,
      maxlength: 500
    },
    categoria: {
      type: String,
      enum: ['cafe', 'bar', 'saude', 'educacao', 'cultura', 'servico', 'outro'],
      required: true
    },
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    },
    endereco: {
      type: String,
      trim: true,
      maxlength: 255
    },
    contato: {
      type: String,
      trim: true,
      maxlength: 255
    },
    amenidades: {
      type: [String],
      enum: AmenidadesPermitidas,
      default: []
    }
  },
  {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

placeSchema.index({ nome: 1, latitude: 1, longitude: 1 }, { unique: true });
placeSchema.index({ categoria: 1 });
placeSchema.index({ amenidades: 1 });

placeSchema.virtual('avaliacoes', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'lugar'
});

placeSchema.virtual('mediaNota').get(function (this: PlaceHydratedDocument) {
  const avaliacoes = this.avaliacoes ?? [];
  if (!avaliacoes.length) {
    return null;
  }

  const soma = avaliacoes.reduce((acc, avaliacao) => acc + avaliacao.nota, 0);
  return soma / avaliacoes.length;
});

export type Place = InferSchemaType<typeof placeSchema>;
export type PlaceHydratedDocument = HydratedDocument<Place> & {
  avaliacoes?: Array<{ nota: number }>;
  mediaNota?: number | null;
};

export default model<Place>('Place', placeSchema);
