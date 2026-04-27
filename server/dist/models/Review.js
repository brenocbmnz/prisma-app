"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const reviewSchema = new mongoose_1.Schema({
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
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Place',
        required: true
    }
}, {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' }
});
reviewSchema.index({ lugar: 1, criadoEm: -1 });
exports.default = (0, mongoose_1.model)('Review', reviewSchema);
//# sourceMappingURL=Review.js.map