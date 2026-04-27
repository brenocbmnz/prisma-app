import mongoose from 'mongoose';
import { MONGODB_URI, NODE_ENV } from '../config/env';

let connectionPromise: Promise<typeof mongoose> | null = null;

export function connectToDatabase() {
  if (!connectionPromise) {
    mongoose.set('strictQuery', true);

    connectionPromise = mongoose.connect(MONGODB_URI, {
      autoIndex: NODE_ENV !== 'production'
    });

    mongoose.connection.on('connected', () => {
      console.log('📦 Conectado ao MongoDB');
    });

    mongoose.connection.on('error', (err) => {
      console.error('Erro de conexão com o MongoDB:', err);
    });
  }

  return connectionPromise;
}

export async function disconnectFromDatabase() {
  if (connectionPromise) {
    await mongoose.disconnect();
    connectionPromise = null;
  }
}
