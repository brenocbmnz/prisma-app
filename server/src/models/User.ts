import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

const userSchema = new Schema(
  {
    nome: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180
    },
    senhaHash: {
      type: String,
      required: true
    },
    pronome: {
      type: String,
      trim: true,
      maxlength: 60
    },
    avatarUrl: {
      type: String,
      trim: true,
      maxlength: 255
    }
  },
  {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' }
  }
);

export type User = InferSchemaType<typeof userSchema>;
export type UserHydratedDocument = HydratedDocument<User>;

export default model<User>('User', userSchema);
