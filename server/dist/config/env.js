"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GOOGLE_PLACES_API_KEY = exports.MONGODB_URI = exports.NODE_ENV = exports.PORT = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
exports.NODE_ENV = process.env.NODE_ENV ?? 'development';
const rawMongoUri = process.env.MONGODB_URI?.trim();
exports.MONGODB_URI = rawMongoUri && rawMongoUri.length > 0 ? rawMongoUri : 'mongodb://127.0.0.1:27017/prismadb';
exports.GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY?.trim();
//# sourceMappingURL=env.js.map