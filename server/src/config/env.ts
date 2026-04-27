import dotenv from 'dotenv';

dotenv.config();

export const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
export const NODE_ENV = process.env.NODE_ENV ?? 'development';
const rawMongoUri = process.env.MONGODB_URI?.trim();

export const MONGODB_URI =
  rawMongoUri && rawMongoUri.length > 0 ? rawMongoUri : 'mongodb://127.0.0.1:27017/prismadb';

export const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY?.trim();
