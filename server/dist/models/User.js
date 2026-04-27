"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const userSchema = new mongoose_1.Schema({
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
}, {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' }
});
exports.default = (0, mongoose_1.model)('User', userSchema);
//# sourceMappingURL=User.js.map