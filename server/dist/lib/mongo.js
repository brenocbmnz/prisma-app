"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectToDatabase = connectToDatabase;
exports.disconnectFromDatabase = disconnectFromDatabase;
const mongoose_1 = __importDefault(require("mongoose"));
const env_1 = require("../config/env");
let connectionPromise = null;
function connectToDatabase() {
    if (!connectionPromise) {
        mongoose_1.default.set('strictQuery', true);
        connectionPromise = mongoose_1.default.connect(env_1.MONGODB_URI, {
            autoIndex: env_1.NODE_ENV !== 'production'
        });
        mongoose_1.default.connection.on('connected', () => {
            console.log('📦 Conectado ao MongoDB');
        });
        mongoose_1.default.connection.on('error', (err) => {
            console.error('Erro de conexão com o MongoDB:', err);
        });
    }
    return connectionPromise;
}
async function disconnectFromDatabase() {
    if (connectionPromise) {
        await mongoose_1.default.disconnect();
        connectionPromise = null;
    }
}
//# sourceMappingURL=mongo.js.map