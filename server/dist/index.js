"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
const mongo_1 = require("./lib/mongo");
async function bootstrap() {
    try {
        await (0, mongo_1.connectToDatabase)();
        app_1.default.listen(env_1.PORT, () => {
            console.log(`🚀 Servidor Prism rodando na porta ${env_1.PORT}`);
        });
    }
    catch (erro) {
        console.error('Não foi possível iniciar o servidor:', erro);
        process.exit(1);
    }
}
void bootstrap();
//# sourceMappingURL=index.js.map