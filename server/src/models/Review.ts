import {
  Schema,
  model,
  type HydratedDocument,
  type InferSchemaType
} from 'mongoose';

const reviewSchema = new Schema(
  {
    nota: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comentario: {
      type: String,
      trim: true,
      maxlength: 500
    },
    marcadores: {
      type: [String],
      default: []
    },
    lugar: {
      type: Schema.Types.ObjectId,
      ref: 'Place',
      required: true
    }
  },
  {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' }
  }
);

reviewSchema.index({ lugar: 1, criadoEm: -1 });

export type Review = InferSchemaType<typeof reviewSchema>;
export type ReviewHydratedDocument = HydratedDocument<Review>;

export default model<Review>('Review', reviewSchema);
